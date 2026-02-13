## Packages
(none needed)

## Notes
Uses existing shadcn/ui components already present in client/src/components/ui
Auth is Replit OIDC via /api/login and /api/logout; client uses existing hook at client/src/hooks/use-auth.ts
All API calls validated with Zod schemas from @shared/routes (safeParse + logging)
Currency values returned as numeric strings; format with Intl.NumberFormat
