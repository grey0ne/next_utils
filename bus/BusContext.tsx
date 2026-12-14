'use client';

import { createContext, ReactNode, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { BusHandler, BusSubscriptionError, GreyBus } from './GreyBus';

const BusContext = createContext<GreyBus | null>(null);

type BusProviderProps = {
    endpoint?: string;
    children: ReactNode;
};

export function BusProvider({ endpoint = '/_bus', children }: BusProviderProps) {
    const [bus] = useState(() => new GreyBus(endpoint));
    useEffect(() => () => bus.close(), [bus]);
    return <BusContext.Provider value={bus}>{children}</BusContext.Provider>;
}

export function useBus(): GreyBus {
    const bus = useContext(BusContext);
    if (!bus) {
        throw new Error('useBus must be used within a BusProvider');
    }
    return bus;
}

export function useBusConnected(): boolean {
    const bus = useBus();
    return useSyncExternalStore(
        (onChange) => bus.onStateChange(onChange),
        () => bus.isConnected,
        () => false,
    );
}

type UseBusSubscriptionOptions = {
    onError?: (error: BusSubscriptionError) => void;
    onSubscribed?: (info: { first: boolean }) => void;
};

export function useBusSubscription<T = unknown>(
    channel: string | null | undefined,
    handler: BusHandler<T>,
    options: UseBusSubscriptionOptions = {},
): void {
    const bus = useBus();
    const handlerRef = useRef(handler);
    const optionsRef = useRef(options);
    useEffect(() => {
        handlerRef.current = handler;
        optionsRef.current = options;
    });
    useEffect(() => {
        if (!channel) {
            return;
        }
        const subscription = bus.subscribe<T>(channel, (data) => handlerRef.current(data), {
            onError: (error) => {
                if (optionsRef.current.onError) {
                    optionsRef.current.onError(error);
                } else {
                    console.error(`Bus: subscription to ${error.channel} failed (${error.code})`, error.message);
                }
            },
            onSubscribed: (info) => optionsRef.current.onSubscribed?.(info),
        });
        return () => subscription.unsubscribe();
    }, [bus, channel]);
}
