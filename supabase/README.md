# Supabase en VOLTA

## Opción A — CLI (recomendado: el schema queda versionado)

```bash
npx supabase@latest link --project-ref <PROJECT_REF>
npx supabase@latest db push          # aplica supabase/migrations/*
npx supabase@latest gen types typescript --linked > /dev/null   # opcional
```

- `PROJECT_REF` es el subdominio de `https://<ref>.supabase.co`.
- CLI v3 es **local por defecto**: para el hosteado hay que pasar `--remote` y confirmar.
- `db push` pide la password de la base (la del proyecto, no la del usuario).
- El seed de stock no se aplica con `db push`: pegar `supabase/seed.sql` en el SQL Editor
  (o `npx supabase@latest db reset` en local).

## Opción B — SQL Editor (rápido, sin instalar nada)

Pegar en orden:
1. `supabase/migrations/20261208000000_init.sql`
2. `supabase/seed.sql`

## Opción C — MCP (el agente hace todo)

Requiere un Personal Access Token de Supabase con permiso sobre la organización.
Se guarda como variable de entorno, nunca en el repo:

```bash
export SUPABASE_ACCESS_TOKEN='sbp_...'
pi mcp add supabase --env SUPABASE_ACCESS_TOKEN='${SUPABASE_ACCESS_TOKEN}' \
  -- npx -y @supabase/mcp-server-supabase@latest
pi mcp list
```

Herramientas útiles que habilita: `list_projects`, `create_project`, `pause_project`,
`apply_migration`, `execute_sql`, `get_project_url`, `get_anon_key`, `get_advisors`.

## Pausa por inactividad

Los proyectos Free se pausan a los 7 días sin actividad. `.github/workflows/supabase-keepalive.yml`
hace un ping diario; cargar `SUPABASE_URL` y `SUPABASE_ANON_KEY` en Settings → Actions.
