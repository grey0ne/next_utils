# next_utils

Shared Next.js (App Router) components and helpers for personal projects. Used as a git submodule at `<project>/nextjs_frontend/next_utils` in several projects — keep it project-agnostic.

@instructions.md

`instructions.md` above is the coding guide shared by host projects. Clarifications: "dataorm" means the `django_utils` backend submodule; localization uses **next-intl** (`useTranslations`), not react-intl.

## Coupling with the host project

Imports use the `@/` alias rooted at the host frontend directory (`nextjs_frontend/`). The library expects these host files to exist:
- `@/api/apiTypes` — OpenAPI types generated from the backend (`paths`, `components`)
- `nextjs_frontend/constants.ts` — `ENABLED_LOCALES`
- `nextjs_frontend/messages/<locale>.json` — project translations, merged with `next_utils/messages/<locale>.json` in `i18n/request.ts`

Server-side requests go to `BACKEND_INTERNAL_URL` (required; set by the deployment — deploy (github.com/grey0ne/deploy) provides it for every stack). The library is backend-agnostic: it depends only on the backend's HTTP API contract (OpenAPI types, `csrftoken` cookie + `X-CSRFToken` header, `access_token` / `user_data` cookies, auth endpoints such as `/api/auth/telegram`, `/api/auth/csrf` + POST to `/login/<backend>/` for social auth), never on which framework implements it.

## Contents

- `apiHelpers.ts` — type machinery over `paths` (`Path`, `RequestParams`, `ResponseType`, `generateUrl`)
- `apiClient.ts` — client-side typed API (`useApi` via SWR, infinite lists, requests with CSRF cookie)
- `apiErrors.ts` — `useFormatApiError()`: translated message for an API error. Errors with a `code` (django_utils `ApiError`, body `{code, detail, params}`) are translated from the project's `ApiErrors.<code>` messages with `params`; otherwise a common message by status from `ApiErrorsCommon` (library messages), otherwise the backend `detail`. `formatApiError` in `apiClient.ts` is the untranslated variant for code outside components
- `apiServer.ts` — server-side typed API (`apiGet`, `apiRequest`; forwards cookies)
  - `anonymousApiGet` / `anonymousApiRequest` — no cookies, with a cache tag; use for statically generated / cached pages
- `userDataClient.ts` / `userDataServer.ts` — current-user data from cookie
- `i18n/` — next-intl routing (`localePrefix: 'as-needed'`, default `en`), request config, navigation
- `components/Link.tsx`, `components/LineClamp.tsx` — UI-kit-independent components
- `forms/types.ts` — field schema of generic forms (`FormSchema`, `FormFieldType`, `Option`, `ModalFormButtonProps`), independent of the UI kit
- `login/` — auth helpers without UI kit (`socialAuthLogin(backend)` — POST login for social auth, `TelegramLogin`, `YandexLogin` widgets, provider types); `notifications/NotificationsContext.tsx` — notification context
- `ui/` — the UI kit for new code: Tailwind CSS 4 + Base UI (`@base-ui/react`) + `lucide-react` icons, no MUI/Emotion. Host needs `tailwindcss`, `@tailwindcss/postcss`, `@base-ui/react`, `lucide-react`, `clsx`, `tailwind-merge` and a `globals.css` with `@import "tailwindcss"; @import "../next_utils/ui/styles.css"; @source "../next_utils/ui";` (with MUI still present, declare `@layer theme, base, mui, components, utilities;` first)
  - `ui/styles.css` — design tokens (`@theme`: colors `background`, `card`, `muted`, `primary`, `danger`, … with `-soft` variants, radii, shadows), dark tokens under `.dark`; override tokens in a later `@theme` block of the host
  - `ui/cn.ts` — `cn()` (clsx + tailwind-merge)
  - `ui/components/` — `Button` / `IconButton` / `buttonClasses()` (variants `primary`, `secondary`, `outline`, `ghost`, `danger`, `danger-soft`, `link`; `legacyButtonProps` maps MUI color/variant/size of form schemas), `Card` (+ `CardHeader`, `CardContent`, `CardFooter`), `Badge` / `CountBadge`, `Alert`, `Spinner` / `Skeleton`, `Loader`, `Modal` / `ModalForm` (Base UI Dialog; a bottom sheet below `sheetBreakpoint`; `onClose` asks to close, `onClosed` fires after the exit animation — unmount there), `ConfirmDialog`, `ConfirmButton`, `ServerActionButton`, `InfiniteList`, `EmptyState`, `PageHeader` / `Container` / `Separator` / `SectionHeader`, `Table` (+ `THead`, `TBody`, `Tr` — clickable / selected, `Th`, `Td`, `EmptyRow`), `header/AppHeader` (sticky header of a site: links with `needAuth` / `needAdmin` / `external` / `count`, user from the `user_data` cookie, `LoginModalButton`, logout, locale; side `Sheet` below `md`) and `header/LocaleSelector` (`LocaleSelector`, `LocaleList`), `Overlays.tsx` (`Sheet` side panel, `DropdownMenu*`, `Tooltip`, `Tabs` segmented control)
  - `ui/fields/` — `Input`, `Textarea`, `FieldShell` (label / hint / error), `Select`, `ComboboxField`, `MultiComboboxField`, `Checkbox` (with `indeterminate`), `Switch`; react-hook-form fields read the form context (no `control` prop) and show their errors (`useFieldError`): `Controlled.tsx` (`ControlledTextField`, `ControlledDateField` — native date input, `ControlledCheckBox`, `ControlledSelectField` — searchable above 8 options, `ControlledMultipleSelectField`, `ControlledDynamicSelectField`), `ControlledLists.tsx`, `ControlledBase64FileField`, `ControlledLocalizedTextField`
  - `ui/forms/` — `GenericForm`, `GenericModalForm`, `GenericModalFormButton` (also takes kit `variant` / `size` / `icon`) for a `forms/types.ts` schema
  - `ui/login/LoginModal.tsx` — `LoginModal`, `LoginModalButton`, `LoginProviderButtons` for `AuthProviderParams`
  - `ui/ColorSchemeScript.tsx` — `SystemColorSchemeScript` for `<head>`: the `.dark` class follows the system color scheme
  - `ui/notifications/NotificationsContainer.tsx` — toasts of `NotificationsContext`
  - `ui/UiKitShowcase.tsx` / `ui/UiKitPage.tsx` — showcase of the kit (header, tiles, lists, cards, buttons, badges, alerts, fields, dialog form, empty states, dark mode toggle); a host mounts it with `app/[locale]/ui-kit/page.tsx`: `import { UiKitPage } from '@/next_utils/ui/UiKitPage'; export default UiKitPage;` — 404 in production. Add new kit components to the showcase
- `mui/` — Material UI components (legacy kit, for projects not migrated yet). Same layout as before the split:
  - `mui/components/` — layout (`BaseLayout`), header, `InfiniteList`, `Loader`, buttons; `ConfirmButton` — button that confirms before an arbitrary action; `ServerActionButton` takes `confirmText` / `confirmTitle` to confirm before the request
  - `mui/modal/` — `StyledModal`, `ConfirmDialog` (use instead of `window.confirm`)
  - `mui/fields/` — react-hook-form `Controlled*` field components
  - `mui/forms/` — `GenericForm` / `GenericModalForm` / `GenericModalFormButton` rendering a `forms/types.ts` schema
  - `mui/login/LoginModal.tsx`, `mui/notifications/NotificationsContainer.tsx`
- `bus/` — browser client of the balancer's message bus (deploy's proxy; deploy.json `bus.browser`), replacing centrifugo; no dependency
  - `bus/GreyBus.ts` — `GreyBus(endpoint = '/_bus')`: one WebSocket to the page's origin (`wss://<host>/_bus`), opened lazily by the first `subscribe` and closed 10 s after the last unsubscribe; JSON frames `subscribe` / `unsubscribe` with ids, answered by `ack` / `error`, `message` frames dispatched to the channel's handlers (one server subscription per channel, shared by its handlers). `subscribe(channel, handler, { onError, onSubscribed })` → `{ unsubscribe }`; `onSubscribed({ first })` after every ack (initial and after each reconnect) — resync over HTTP there: delivery is at most once and nothing is stored; `onConnect(cb)` after every (re)connect once the subscriptions sent are answered; `onStateChange`, `isConnected`, `close()`; `reconnect()` — a new connection now, the `forbidden` channels subscribed again: the balancer checks private channels with the cookies of the handshake, so call it when the session changed without a page load (an anonymous session created by a request). Reconnects with backoff 1 s → 30 s (±25 % jitter; reset after a connection stayed up 10 s; at once on `online`), subscribes again; close codes 4000 (slow client), 4001 (route changed), 4002 (protocol violation) reconnect too. Subscription errors: `forbidden` / `invalid` end the channel (no retry, `onError` also for later handlers), `unavailable` retried with the same backoff, `limit` (100 per connection) on the next reconnect. Channel names (`isValidBusChannel`): ≤ 200 bytes, `^[a-z0-9_-]+(\.[a-z0-9_-]+)*$`, the project's namespace first (`drawr.game.<key>`)
  - `bus/BusContext.tsx` — `BusProvider` (`endpoint`, default `/_bus`; in the root layout), `useBus()`, `useBusConnected()`, `useBusSubscription(channel, handler, { onError, onSubscribed })` — no subscription while `channel` is empty; the latest `handler` is called (no resubscribe on a new closure)
- `messages/` — library translations (en, es, kk, pt, ru); the `ui` namespace belongs to the `ui/` kit. The project's own messages must not reuse a library namespace: the files are merged at the top level, so the library namespace would replace the project one

## Notes

- Built against MUI 9 (`Grid` with `size` prop). MUI 9 removed system props (`p`, `alignItems`, `textAlign`, … directly on components) and `Grid` `direction='column'` — put them into `sx`.
- A host on MUI only still type-checks `ui/` (`tsconfig` includes `**/*.tsx`, `next build` type-checks): install the `ui/` dependencies there or add `"next_utils/ui"` to its `tsconfig.json` `exclude` when updating the submodule.
- Type-check and build through a host project (inside its nextjs container), not standalone.
