# LIBERTIN — Projektová dokumentace pro Claude Code

## Co je Libertin

Sociální síť pro dospělé zaměřená na komunity naturismu, swingers, shibari a BDSM. Cílová skupina: česká a slovenská populace, střední věk, střední až vysokoškolské vzdělání. Referenční web: swingerslife.cz.

## Technologický stack — TypeScript (full-stack)

### Monorepo: Turborepo
```
libertin/
├── apps/
│   ├── web/          # Next.js 15 (frontend + API routes pro BFF)
│   └── api/          # NestJS (hlavní backend, business logika)
├── packages/
│   ├── ui/           # sdílené React komponenty (shadcn/ui base)
│   ├── db/           # Drizzle schema + migrace + seed
│   ├── types/        # sdílené TypeScript typy a Zod schémata
│   └── config/       # sdílená konfigurace (ESLint, TS, Tailwind)
├── docker/
├── docker-compose.yml
└── turbo.json
```

### Frontend — `apps/web`
- **Next.js 15** (App Router, Server Components)
- **React 19**
- **Tailwind CSS v4** + custom design tokeny dle Figmy
- **shadcn/ui** jako základ komponent
- **Zustand** pro client-side state
- **TanStack Query v5** pro server state a cache
- **Socket.io client** pro real-time (zprávy, notifikace)
- **React Hook Form + Zod** pro formuláře a validaci

### Backend — `apps/api`
- **NestJS 11** (modulární architektura, TypeScript nativně)
- **Fastify** adapter (výkon)
- **Drizzle ORM** pro PostgreSQL (`drizzle-orm` + `drizzle-kit`)
- **Mongoose** pro MongoDB
- **Passport.js** + **JWT** + **TOTP** pro auth
- **Socket.io** server pro real-time
- **BullMQ** (Redis) pro fronty (emaily, video transcoding, notifikace)
- **Sharp** pro zpracování obrázků
- **FFmpeg** (vlastní kontejner) pro video transcoding

### Databáze a infrastruktura
- **PostgreSQL 16** — hlavní relační DB (uživatelé, profily, relace, akce)
- **MongoDB 7** — posty, komentáře, feed, auditní log, aktivita
- **Redis 7** — sessions, BullMQ fronty, cache, pub/sub pro real-time
- **MinIO** — S3-kompatibilní úložiště pro fotky, videa
- **Nginx** — reverse proxy, SSL termination
- **Cloudflare** — CDN, WAF, DNS
- **Docker Compose** — orchestrace všech služeb

### Nástroje a kvalita kódu
- **TypeScript strict mode** všude
- **ESLint** + **Prettier**
- **Vitest** pro unit/integration testy
- **Playwright** pro E2E testy
- **Zod** pro runtime validaci (sdílené schémata v `packages/types`)
- **tRPC** pro type-safe komunikaci web ↔ api (alternativa: OpenAPI + orval)
- **Drizzle Kit** pro generování a spouštění migrací (`drizzle-kit generate`, `drizzle-kit migrate`)

## Struktura NestJS API (`apps/api/src`)

```
src/
├── modules/
│   ├── auth/           # registrace, login, 2FA, JWT, sessions
│   ├── users/          # profily, nastavení, blokování
│   ├── feed/           # příspěvky, like, komentáře
│   ├── events/         # akce, RSVP, kategorie
│   ├── messaging/      # DM, E2E šifrování, inbox
│   ├── media/          # upload, transcoding, watermark
│   ├── search/         # full-text search, geolokace, filtry
│   ├── notifications/  # push, email, SMS notifikace
│   └── admin/          # dashboard, moderace, auditní log
├── common/
│   ├── guards/         # AuthGuard, RolesGuard, AgeGuard
│   ├── decorators/     # @CurrentUser, @Roles, @Public
│   ├── filters/        # GlobalExceptionFilter
│   ├── interceptors/   # LoggingInterceptor, TransformInterceptor
│   └── pipes/          # ZodValidationPipe
├── config/             # konfigurace přes @nestjs/config
├── database/           # Drizzle client, MongoDB connection
└── main.ts
```

## MVP — Fáze 1

### Modul: Auth
- Registrace (email + heslo + věková verifikace 18+)
- Přihlášení s 2FA (TOTP — Google Authenticator; SMS jako záloha)
- Email verifikace
- Refresh token rotace (httpOnly cookie)
- Password reset
- Logout ze všech zařízení

### Modul: Users / Profile
- Uživatelský profil (nick, bio, věk, orientace, zájmy)
- Avatar + cover foto upload → MinIO → CDN
- Galerie fotek a videí (ochrana 18+ contentu)
- Nastavení soukromí (veřejný / přátelé / privátní)
- Blokování uživatelů
- Ověřený profil (badge)

### Modul: Feed
- Příspěvky (text, foto, video) — uložené v MongoDB
- Like, komentáře, sdílení
- Filtrování feedu (vše / přátelé / komunita / kategorie)
- Hlášení nevhodného obsahu → moderační fronta

### Modul: Events
- Přehled akcí (kartičkový layout dle Figmy)
- Doporučené akce / Nadcházející akce
- Filtry: kategorie, datum, lokalita
- Detail akce + RSVP
- Organizátor vytváří akci (s moderací)
- Mapa (Leaflet + OpenStreetMap, bez Google závislosti v MVP)

### Modul: Messaging
- Přímé zprávy (text) — real-time přes Socket.io
- E2E šifrování (libsodium / TweetNaCl.js)
- Inbox + notifikace
- *Audio/video hovory: POST-MVP*

### Modul: Search & Discovery
- Vyhledávání uživatelů (nick, zájmy, lokalita)
- Filtry: věk, pohlaví, vzdálenost
- Geolokace uživatele (opt-in, PostGIS)
- "Kdo byl online" / "Kdo navštívil profil"

### Modul: Media
- Upload fotek (Sharp: resize, WebP konverze, watermark)
- Upload videí → BullMQ fronta → FFmpeg transcoding → HLS
- Ukládání MinIO, URL přes Cloudflare CDN
- Moderační fronta pro 18+ obsah

### Modul: Admin
- Dashboard (statistiky uživatelů, aktivita, obsah)
- Správa uživatelů (ban, verify, role)
- Moderace obsahu (fronta reportů)
- Auditní log (MongoDB — všechny akce user/admin/system)
- Správa akcí

## POST-MVP — Fáze 2

- Audio/video hovory (WebRTC, mediasoup nebo Livekit)
- Předplatné (Stripe, GoPay pro CZ/SK)
- Push notifikace (PWA Service Worker + Web Push API)
- SMS brána (Twilio nebo SMSbrana.cz) pro 2FA a notifikace
- Migrace dat ze swingerslife.cz
- Migrace statistik z Matomo
- Plná vícejazyčnost (next-intl, CZ/SK/EN)
- Geofencing (omezení modulů dle IP/GeoIP)
- Marketing integrace (Google Analytics 4, Meta Pixel, Seznam Sklik)
- SEO: XML sitemap, strukturovaná data (JSON-LD), meta tagy

## POST-MVP — Fáze 3

- PWA (manifest, service worker, offline podpora)
- React Native mobilní app (sdílí `packages/types` a API)
- Vlastní ad server nebo Google Ad Manager
- A/B testování (Growthbook)
- Affiliate program
- Pokročilá analytika (Matomo on-premise)

## Bezpečnost (povinné i v MVP)

- HTTPS everywhere (Let's Encrypt via Nginx + certbot)
- Helmet.js (CSP, HSTS, X-Frame-Options) v NestJS
- CSRF ochrana (Double Submit Cookie pro formuláře)
- Rate limiting (Throttler v NestJS, Redis-backed)
- 2FA povinné pro adminy
- JWT v httpOnly cookie (ne localStorage)
- Auditní log každé akce do MongoDB
- GDPR: souhlas při registraci, export dat, smazání účtu
- Age verification (checkbox + datum narození) při registraci
- Obsah 18+ skryt za přihlášením

## Konvence kódu

- TypeScript strict mode, `noUncheckedIndexedAccess: true`
- Žádný `any` — vždy explicitní typy nebo `unknown`
- Sdílené typy v `packages/types`, validace přes Zod (jeden zdroj pravdy)
- NestJS: DTO = Zod schema, validace přes ZodValidationPipe
- Services obsahují business logiku — Controllers jsou jen thin wrappers
- Schema v `packages/db/src/schema/` — jeden soubor na tabulku (users.ts, events.ts, ...)
- Drizzle queries přímo v NestJS service vrstvě — žádný repository pattern navíc
- Migrace generovat přes `drizzle-kit generate`, nikdy ručně psát SQL
- Conventional commits: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`
- Větve: `main` (prod), `develop`, `feature/*`, `fix/*`

## Design systém

- Barvy: tmavé pozadí (`#1a1a1a`), červená akcent (`#e63946`), bílá text
- Dark mode výchozí, light mode přepínatelný (CSS variables + Tailwind)
- Figma: https://www.figma.com/file/BF3X0FKBKEbt5uTcrO4jkk/Libertin (node-id: 3786:159470)
- Komponenty z Figmy implementovat jako shadcn/ui varianty

## Prostředí

- **Dev**: `docker-compose.yml` lokálně, Mailhog, MinIO UI na :9001
- **Staging**: VPS + Docker Compose, staging.libertin.cz
- **Prod**: Docker Compose (Kubernetes-ready), Cloudflare před Nginx
- Env proměnné nikdy do gitu — `.env.example` jako šablona
- Secrets v produkci přes Docker secrets nebo Vault

## Referenční materiály

- Figma design: viz odkaz výše
- Referenční web: swingerslife.cz (login: samaresa / 123456789)
- Zadávací dokumentace: `ZADÁNÍ - LIBERTIN 1.pdf`
