export type BusErrorCode = 'forbidden' | 'unavailable' | 'invalid' | 'limit';

export class BusSubscriptionError extends Error {
    readonly code: BusErrorCode;
    readonly channel: string;

    constructor(channel: string, code: BusErrorCode, message: string) {
        super(message || `${code}: ${channel}`);
        this.name = 'BusSubscriptionError';
        this.code = code;
        this.channel = channel;
    }
}

export type BusHandler<T = unknown> = (data: T) => void;

export type BusSubscribeOptions = {
    /** Called on every error of the subscription; `forbidden` and `invalid` end it (no retry). */
    onError?: (error: BusSubscriptionError) => void;
    /** Called after every ack: the subscription is active, resync what depends on it here. */
    onSubscribed?: (info: { first: boolean }) => void;
};

export type BusSubscription = {
    unsubscribe: () => void;
};

export type GreyBusOptions = {
    minReconnectDelay?: number;
    maxReconnectDelay?: number;
    idleCloseDelay?: number;
};

export const BUS_CHANNEL_RE = /^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/;
export const BUS_CHANNEL_MAX_BYTES = 200;

export const BUS_CLOSE_SLOW_CLIENT = 4000;
export const BUS_CLOSE_ROUTE_CHANGED = 4001;
export const BUS_CLOSE_PROTOCOL = 4002;

const STABLE_CONNECTION_MS = 10_000;

export function isValidBusChannel(channel: string): boolean {
    return BUS_CHANNEL_RE.test(channel) && new TextEncoder().encode(channel).length <= BUS_CHANNEL_MAX_BYTES;
}

type Listener = {
    handler: BusHandler;
    options: BusSubscribeOptions;
    acked: boolean;
};

type ChannelState = {
    listeners: Set<Listener>;
    pendingId: number | null;
    active: boolean;
    failure: BusSubscriptionError | null;
    retryAttempt: number;
    retryTimer: ReturnType<typeof setTimeout> | null;
};

type ServerFrame =
    | { type: 'ack'; id: number }
    | { type: 'error'; id?: number; channel?: string; code: BusErrorCode; error?: string }
    | { type: 'message'; channel: string; data: unknown };

function backoff(attempt: number, min: number, max: number): number {
    const delay = Math.min(max, min * 2 ** attempt);
    return Math.round(delay * (0.75 + Math.random() * 0.5));
}

/**
 * Browser client of the balancer's message bus (deploy's proxy, `/_bus`): JSON frames over one
 * WebSocket, subscriptions shared per channel, reconnects with backoff and subscribes again.
 * Delivery is at most once: resync over HTTP in `onSubscribed` / `onConnect`.
 */
export class GreyBus {
    private readonly endpoint: string;
    private readonly minDelay: number;
    private readonly maxDelay: number;
    private readonly idleCloseDelay: number;
    private socket: WebSocket | null = null;
    private connected = false;
    private openedAt = 0;
    private attempt = 0;
    private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    private idleTimer: ReturnType<typeof setTimeout> | null = null;
    private nextId = 1;
    private readonly channels = new Map<string, ChannelState>();
    private readonly pending = new Map<number, string>();
    private connectWaiting: Set<number> | null = null;
    private readonly connectCallbacks = new Set<() => void>();
    private readonly stateCallbacks = new Set<(connected: boolean) => void>();
    private onlineListener: (() => void) | null = null;

    /** `endpoint`: a path on the page's origin (`/_bus`) or a full `ws(s)://` URL. */
    constructor(endpoint: string = '/_bus', options: GreyBusOptions = {}) {
        this.endpoint = endpoint;
        this.minDelay = options.minReconnectDelay ?? 1000;
        this.maxDelay = options.maxReconnectDelay ?? 30_000;
        this.idleCloseDelay = options.idleCloseDelay ?? 10_000;
    }

    get isConnected(): boolean {
        return this.connected;
    }

    subscribe<T = unknown>(channel: string, handler: BusHandler<T>, options: BusSubscribeOptions = {}): BusSubscription {
        if (!isValidBusChannel(channel)) {
            const error = new BusSubscriptionError(channel, 'invalid', `invalid channel name: ${channel}`);
            queueMicrotask(() => this.reportError(options, error));
            return { unsubscribe: () => {} };
        }
        const listener: Listener = { handler: handler as BusHandler, options, acked: false };
        let state = this.channels.get(channel);
        if (!state) {
            state = { listeners: new Set(), pendingId: null, active: false, failure: null, retryAttempt: 0, retryTimer: null };
            this.channels.set(channel, state);
        }
        state.listeners.add(listener);
        this.cancelIdleClose();
        const failure = state.failure;
        if (failure) {
            queueMicrotask(() => {
                if (state.listeners.has(listener)) {
                    this.reportError(options, failure);
                }
            });
        } else if (state.active) {
            queueMicrotask(() => {
                if (state.listeners.has(listener) && state.active) {
                    this.notifySubscribed(listener);
                }
            });
        } else if (state.pendingId === null && !state.retryTimer) {
            this.sendSubscribe(channel, state);
        }
        this.ensureConnected();
        let done = false;
        return {
            unsubscribe: () => {
                if (done) {
                    return;
                }
                done = true;
                this.removeListener(channel, listener);
            },
        };
    }

    /** `callback` runs after every (re)connect once the subscriptions sent then are answered. */
    onConnect(callback: () => void): () => void {
        this.connectCallbacks.add(callback);
        return () => {
            this.connectCallbacks.delete(callback);
        };
    }

    onStateChange(callback: (connected: boolean) => void): () => void {
        this.stateCallbacks.add(callback);
        return () => {
            this.stateCallbacks.delete(callback);
        };
    }

    /**
     * Opens a new connection now and subscribes every channel again, the refused ones (`forbidden`)
     * too. The balancer checks private channels with the cookies of the connection's handshake: call
     * it when the session changed without a page load (an anonymous session created by a request,
     * a sign-in in another tab), so the channels are checked with the new cookies.
     */
    reconnect(): void {
        for (const state of this.channels.values()) {
            if (state.failure?.code === 'forbidden') {
                state.failure = null;
            }
        }
        this.disconnect();
        this.attempt = 0;
        this.connect();
    }

    /** Drops the connection and every subscription; a later `subscribe` connects again. */
    close(): void {
        for (const state of this.channels.values()) {
            if (state.retryTimer) {
                clearTimeout(state.retryTimer);
            }
        }
        this.channels.clear();
        this.pending.clear();
        this.cancelIdleClose();
        this.disconnect();
    }

    private url(): string {
        if (/^wss?:\/\//.test(this.endpoint)) {
            return this.endpoint;
        }
        const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws';
        return `${scheme}://${window.location.host}${this.endpoint}`;
    }

    private ensureConnected(): void {
        if (this.socket || this.reconnectTimer || typeof window === 'undefined') {
            return;
        }
        this.connect();
    }

    private connect(): void {
        this.reconnectTimer = null;
        if (this.channels.size === 0) {
            return;
        }
        let socket: WebSocket;
        try {
            socket = new WebSocket(this.url());
        } catch (e) {
            console.error('Bus: cannot connect', e);
            this.scheduleReconnect();
            return;
        }
        this.socket = socket;
        this.addOnlineListener();
        socket.onopen = () => this.handleOpen(socket);
        socket.onmessage = (event) => this.handleFrame(socket, event.data);
        socket.onclose = (event) => this.handleClose(socket, event);
        socket.onerror = () => {};
    }

    private disconnect(): void {
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        this.removeOnlineListener();
        const socket = this.socket;
        this.socket = null;
        this.connectWaiting = null;
        if (socket) {
            socket.onopen = null;
            socket.onmessage = null;
            socket.onclose = null;
            socket.close(1000);
        }
        this.setConnected(false);
    }

    private handleOpen(socket: WebSocket): void {
        if (socket !== this.socket) {
            return;
        }
        this.openedAt = Date.now();
        this.setConnected(true);
        this.connectWaiting = new Set();
        for (const [channel, state] of this.channels) {
            if (state.failure || state.retryTimer) {
                continue;
            }
            const id = this.sendSubscribe(channel, state);
            if (id !== null) {
                this.connectWaiting.add(id);
            }
        }
        this.checkConnectDone();
    }

    private handleClose(socket: WebSocket, event: CloseEvent): void {
        if (socket !== this.socket) {
            return;
        }
        this.socket = null;
        this.connectWaiting = null;
        this.pending.clear();
        for (const state of this.channels.values()) {
            state.pendingId = null;
            state.active = false;
        }
        if (this.connected && Date.now() - this.openedAt >= STABLE_CONNECTION_MS) {
            this.attempt = 0;
        }
        this.setConnected(false);
        if (event.code === BUS_CLOSE_PROTOCOL) {
            console.error('Bus: closed for a protocol violation', event.reason);
        } else if (event.code === BUS_CLOSE_SLOW_CLIENT) {
            console.warn('Bus: closed, the client did not keep up');
        } else if (event.code === BUS_CLOSE_ROUTE_CHANGED) {
            console.warn('Bus: closed, the route changed');
        }
        if (this.channels.size > 0) {
            this.scheduleReconnect();
        } else {
            this.removeOnlineListener();
        }
    }

    private scheduleReconnect(): void {
        if (this.reconnectTimer) {
            return;
        }
        const delay = backoff(this.attempt, this.minDelay, this.maxDelay);
        this.attempt += 1;
        this.reconnectTimer = setTimeout(() => this.connect(), delay);
    }

    private addOnlineListener(): void {
        if (this.onlineListener || typeof window === 'undefined') {
            return;
        }
        this.onlineListener = () => {
            if (this.reconnectTimer) {
                clearTimeout(this.reconnectTimer);
                this.connect();
            }
        };
        window.addEventListener('online', this.onlineListener);
    }

    private removeOnlineListener(): void {
        if (this.onlineListener) {
            window.removeEventListener('online', this.onlineListener);
            this.onlineListener = null;
        }
    }

    private send(frame: object): boolean {
        if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
            return false;
        }
        this.socket.send(JSON.stringify(frame));
        return true;
    }

    private sendSubscribe(channel: string, state: ChannelState): number | null {
        if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
            return null;
        }
        const id = this.nextId++;
        this.send({ type: 'subscribe', channel, id });
        state.pendingId = id;
        this.pending.set(id, channel);
        return id;
    }

    private handleFrame(socket: WebSocket, raw: unknown): void {
        if (socket !== this.socket || typeof raw !== 'string') {
            return;
        }
        let frame: ServerFrame;
        try {
            frame = JSON.parse(raw) as ServerFrame;
        } catch {
            console.error('Bus: a frame that is not JSON');
            return;
        }
        if (frame.type === 'message') {
            this.dispatch(frame.channel, frame.data);
        } else if (frame.type === 'ack') {
            this.handleAck(frame.id);
        } else if (frame.type === 'error') {
            this.handleError(frame);
        }
    }

    private dispatch(channel: string, data: unknown): void {
        const state = this.channels.get(channel);
        if (!state) {
            return;
        }
        for (const listener of [...state.listeners]) {
            try {
                listener.handler(data);
            } catch (e) {
                console.error(`Bus: handler of ${channel} failed`, e);
            }
        }
    }

    private handleAck(id: number): void {
        const channel = this.pending.get(id);
        this.pending.delete(id);
        this.connectWaiting?.delete(id);
        if (channel !== undefined) {
            const state = this.channels.get(channel);
            if (state && state.pendingId === id) {
                state.pendingId = null;
                state.active = true;
                state.retryAttempt = 0;
                for (const listener of [...state.listeners]) {
                    this.notifySubscribed(listener);
                }
            }
        }
        this.checkConnectDone();
    }

    private handleError(frame: { id?: number; channel?: string; code: BusErrorCode; error?: string }): void {
        const id = frame.id;
        const channel = id !== undefined ? this.pending.get(id) : frame.channel;
        if (id !== undefined) {
            this.pending.delete(id);
            this.connectWaiting?.delete(id);
        }
        const state = channel !== undefined ? this.channels.get(channel) : undefined;
        if (channel === undefined || !state || (id !== undefined && state.pendingId !== id)) {
            if (!channel) {
                console.error('Bus:', frame.code, frame.error);
            }
            this.checkConnectDone();
            return;
        }
        state.pendingId = null;
        state.active = false;
        const error = new BusSubscriptionError(channel, frame.code, frame.error ?? '');
        if (frame.code === 'unavailable') {
            const delay = backoff(state.retryAttempt, this.minDelay, this.maxDelay);
            state.retryAttempt += 1;
            state.retryTimer = setTimeout(() => {
                state.retryTimer = null;
                if (this.channels.get(channel) === state && state.listeners.size > 0) {
                    this.sendSubscribe(channel, state);
                }
            }, delay);
        } else if (frame.code === 'forbidden' || frame.code === 'invalid') {
            state.failure = error;
        }
        for (const listener of [...state.listeners]) {
            this.reportError(listener.options, error);
        }
        this.checkConnectDone();
    }

    private reportError(options: BusSubscribeOptions, error: BusSubscriptionError): void {
        if (options.onError) {
            try {
                options.onError(error);
            } catch (e) {
                console.error('Bus: onError failed', e);
            }
        } else {
            console.error(`Bus: subscription to ${error.channel} failed (${error.code})`, error.message);
        }
    }

    private notifySubscribed(listener: Listener): void {
        const first = !listener.acked;
        listener.acked = true;
        try {
            listener.options.onSubscribed?.({ first });
        } catch (e) {
            console.error('Bus: onSubscribed failed', e);
        }
    }

    private checkConnectDone(): void {
        if (!this.connectWaiting || this.connectWaiting.size > 0) {
            return;
        }
        this.connectWaiting = null;
        for (const callback of [...this.connectCallbacks]) {
            try {
                callback();
            } catch (e) {
                console.error('Bus: onConnect failed', e);
            }
        }
    }

    private removeListener(channel: string, listener: Listener): void {
        const state = this.channels.get(channel);
        if (!state || !state.listeners.delete(listener) || state.listeners.size > 0) {
            return;
        }
        this.channels.delete(channel);
        if (state.retryTimer) {
            clearTimeout(state.retryTimer);
        }
        if (state.pendingId !== null) {
            this.pending.delete(state.pendingId);
            this.connectWaiting?.delete(state.pendingId);
            this.checkConnectDone();
        }
        if (state.active || state.pendingId !== null) {
            this.send({ type: 'unsubscribe', channel });
        }
        if (this.channels.size === 0) {
            this.scheduleIdleClose();
        }
    }

    private scheduleIdleClose(): void {
        this.cancelIdleClose();
        this.idleTimer = setTimeout(() => {
            this.idleTimer = null;
            if (this.channels.size === 0) {
                this.disconnect();
            }
        }, this.idleCloseDelay);
    }

    private cancelIdleClose(): void {
        if (this.idleTimer) {
            clearTimeout(this.idleTimer);
            this.idleTimer = null;
        }
    }

    private setConnected(connected: boolean): void {
        if (this.connected === connected) {
            return;
        }
        this.connected = connected;
        for (const callback of [...this.stateCallbacks]) {
            callback(connected);
        }
    }
}
