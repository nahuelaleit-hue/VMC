# ValuarMi — Valuación inteligente de propiedades

App web para valuar propiedades en Argentina usando inteligencia artificial (Claude de Anthropic).

---

## Stack

- **Frontend**: React + Vite + Tailwind CSS
- **IA**: Anthropic Claude (análisis de texto + imágenes)
- **Auth + DB**: Supabase
- **Pagos**: Stripe (a implementar)
- **Hosting**: Vercel

---

## Setup local

### 1. Instalar dependencias
```bash
npm install
```

### 2. Variables de entorno
```bash
cp .env.example .env.local
# Completá las variables en .env.local
```

### 3. Crear proyecto en Supabase

Ir a https://supabase.com y crear un proyecto nuevo.

Ejecutar este SQL en el editor de Supabase para crear la tabla:

```sql
create table valuaciones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  tipo text,
  barrio text,
  ciudad text,
  sup_cubierta numeric,
  precio_central numeric,
  precio_min numeric,
  precio_max numeric,
  confiabilidad numeric,
  resultado jsonb,
  created_at timestamptz default now()
);

-- Row Level Security
alter table valuaciones enable row level security;

create policy "Users see own valuaciones" on valuaciones
  for all using (auth.uid() = user_id);
```

### 4. Configurar Auth en Supabase

- En Supabase → Authentication → Providers → habilitar Google OAuth
- Agregar la URL del sitio en Authentication → URL Configuration

### 5. Levantar en desarrollo
```bash
npm run dev
```

---

## Deploy en Vercel

1. Subir el proyecto a GitHub
2. Conectar en https://vercel.com/new
3. En Settings → Environment Variables, agregar:
   - `VITE_ANTHROPIC_API_KEY`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

---

## Planes

| Feature | Free | Pro (USD 9/mes) | Agencia (USD 29/mes) |
|---------|------|-----------------|----------------------|
| Valuaciones/mes | 2 | 15 | Ilimitadas |
| Análisis de fotos | ✗ | ✓ | ✓ |
| Descarga PDF | ✗ | ✓ | ✓ |
| Historial | ✗ | ✓ | ✓ |
| Widget embebible | ✗ | ✗ | ✓ |

---

## Próximos pasos

- [ ] Integrar Stripe para cobros
- [ ] Agregar campo `plan` a la tabla de usuarios en Supabase
- [ ] Webhook de Stripe para actualizar plan al pagar
- [ ] Widget embebible para agencias
- [ ] SEO landing page

---

Contacto: nahuelaleit@gmail.com
