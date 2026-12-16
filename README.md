# GharSeva Monorepo

Unified workspace for all three GharSeva apps and their shared code:

- `packages/shared` (`@gharseva/shared`): Shared API/env config, theme tokens, `LogoLoader`, `Skeleton`, cross-platform `showAlert`, `WebSocketService`, and `AppContext`.
- `apps/customer` (`@gharseva/customer`): Customer mobile & web app (`com.gharseva.user`).
- `apps/provider` (`@gharseva/provider`): Service Provider mobile & web app (`com.gharseva.pro`).
- `apps/admin` (`@gharseva/admin`): Admin dashboard (`com.gharseva.admin`).

## Development

```bash
npm install
npm run web:customer
npm run web:provider
npm run web:admin
```

## Web Production Builds

```bash
npm run build:all
```

## Deployment

### Render (Docker via `render.yaml`)
`render.yaml` defines all three Docker web services (`gharseva-customer`, `gharseva-provider`, `gharseva-admin`) building from the monorepo root context. Connect this repository in Render as a Blueprint.

### Vercel (3 projects from 1 repo)
Create 3 Vercel projects connected to the same GitHub repository, setting **Root Directory** to:
- `apps/customer`
- `apps/provider`
- `apps/admin`

Each app includes its own `vercel.json` configured to install from the monorepo root (`cd ../.. && npm install`) and build `dist`.
