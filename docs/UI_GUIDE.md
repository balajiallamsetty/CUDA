# UI guide

Kit: [`client/src/components/ui/`](../client/src/components/ui/) — Button, Field, DataTable, Modal, Toast, Card. No extra component library.

Tokens: [`client/src/styles/tokens.css`](../client/src/styles/tokens.css) + Tailwind in [`client/tailwind.config.js`](../client/tailwind.config.js).

## Breakpoints

| Token | Width |
|-------|-------|
| `xs` (Tailwind extra) | 480 |
| `sm` | 640 |
| `md` | 768 |
| `lg` | 1024 |
| `xl` | 1280 |
| container | 1440 |

Mobile-first. Do not hide sections to “fit” a phone. Desktop (`lg` / 1280+) keeps horizontal nav and sidebars.

## Height and type

- Shells: `min-height: 100vh` then `100dvh`.
- Hero: `.hero-min` (`min(100vh,880px)` / `min(92dvh,880px)`).
- Headings already use `clamp()` in tokens (`--text-4xl`, `--text-5xl`).
- Form controls: `text-base` (≥16px) and `min-h-11` (44px).
- Images: `max-width: 100%`.

## Navigation

- Public Navbar: hamburger below `lg`, Escape, focus trap, close on route change, 44px control. Desktop nav links are `min-h-11` (44px) from `lg` up.
- Meta text (`--text-xs` and Tailwind `text-xs`) is 0.875rem (14px).
- Dashboard: off-canvas drawer below `lg`; `lg:grid-cols-[220px_1fr]` unchanged.
- Admin: existing off-canvas; `aria-expanded`, overlay, Escape, scroll lock, `dvh`.

## Tables

`DataTable` keeps `overflow-x: auto` on desktop. Below **768px** rows stack using `td[data-label]`.

## Motion and a11y

- Skip link in `PublicLayout` (`#main-content`).
- `:focus-visible` rings in `global.css`.
- `prefers-reduced-motion` short-circuits animations in `tokens.css`.
- CSP unchanged: Google Fonts + `'unsafe-inline'` styles as today; no new hosts; no inline scripts.

## Adding a page

1. Route in the client router (public / protected / admin).
2. Reuse Field/Button/DataTable; do not drop below 16px inputs.
3. Landmarks: one `main`, labelled `nav`.
4. Do not add API routes from the UI kit.
