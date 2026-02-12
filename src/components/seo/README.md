# SEO Component

Route-level `<title>` and `<meta name="description">` management using `react-helmet-async`.

## Architecture

- **`HelmetProvider`** wraps the app in `App.tsx`
- **`<Seo>`** is rendered once in `RootLayout.tsx` — reads route metadata via `useMatches()`
- **Route metadata** is defined in `src/routes/index.tsx` via the `handle` property

Pages do **not** import or render `<Seo>` themselves.

## Adding SEO to a new route

Add a `handle` object to the route definition in `src/routes/index.tsx`:

```tsx
import { PATHS } from '@/routes/paths'
import type { RouteHandle } from '@/routes'

{
    path: PATHS.NEW_PAGE,
    Component: NewPage,
    handle: {
        title: 'New Page',           // renders as "New Page | Mock Proj"
        description: 'Page description for meta tag',
    } satisfies RouteHandle,
}
```

- **`title`** — optional. Omit for the home page to show just "Mock Proj".
- **`description`** — optional. Sets `<meta name="description">`.

## How it works

1. `RootLayout` calls `useMatches()` to get the current route's `handle`
2. Passes `title` and `description` to the `<Seo>` component
3. `<Seo>` uses `react-helmet-async`'s `<Helmet>` to update the document head

## Seo component props

| Prop          | Type     | Description                                    |
| ------------- | -------- | ---------------------------------------------- |
| `title`       | `string` | Page title. Rendered as `"title \| Mock Proj"` |
| `description` | `string` | Sets `<meta name="description" content="...">` |

## Overriding per-page (escape hatch)

If a page needs dynamic SEO (e.g., product name in title), import and render `<Seo>` directly in that page component. The deepest `<Helmet>` wins.

```tsx
import { Seo } from '@/components/seo'

export default function ProductDetailPage({ product }) {
    return (
        <>
            <Seo title={product.name} description={product.summary} />
            {/* ... */}
        </>
    )
}
```
