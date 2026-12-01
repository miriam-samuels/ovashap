# Ovashap frontend

Five Next.js apps, each deployed on its own:

| App               | What it is                         | Dev URL               |
| ----------------- | ---------------------------------- | --------------------- |
| `customer-admin/` | Admin console for customers        | http://localhost:3000 |
| `merchant-admin/` | Admin console for merchants        | http://localhost:3001 |
| `merchant/`       | Merchant portal                    | http://localhost:3002 |
| `end-user/`       | End-user mobile app (installable PWA) | http://localhost:3003 |
| `website/`        | Public marketing site              | http://localhost:3004 |

Stack (same as `surd.frontend-main`): Next.js 16.3 · React 19.2 ·
TypeScript · Tailwind CSS 4 · Radix · Hugeicons · GraphQL via
`graphql-request` + TanStack Query. Light and dark themes in every app.

## Getting started

Each app is self-contained. Work inside its folder:

```bash
cd merchant
cp .env.example .env.local   # set NEXT_PUBLIC_GRAPHQL_ENDPOINT
npm install
npm run dev
npm run build                # run before opening a PR
npm run lint
```

Each app gets its own port, so all five can run at once.

## Deploying (Netlify)

One Netlify site per app, with **Base directory** set to the app folder
(`customer-admin`, `merchant-admin`, `merchant`, `end-user` or `website`). Each folder's
`netlify.toml` does the rest. The repo root has no app of its own.

## Layout of an app

```
app/            routes, layout, globals.css (design tokens), fonts
api/            GraphQL client, query/mutation factory, domain hooks
components/
  ui/           primitives (Button, Icon, ThemeToggle, …)
  layout/       Container and page scaffolding
  providers/    React Query and other client providers
constants/      routes
content/        names and copy
hooks/          client hooks (useTheme, …)
lib/            cn, theme
types/          shared types
```

## Design

Built from the Figma file through the Figma MCP server in Claude Code; see
`CLAUDE.md` for the rules. Design tokens live in each app's
`app/globals.css`; their names follow the designers' variables
(`bg-bg-surface`, `text-text-strong`, `primary-base`, …).
# ovashap
