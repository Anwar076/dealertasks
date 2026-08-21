# DealerTasks

Van binnenkomst naar verkoopklaar.

DealerTasks is een multi-tenant SaaS voor autobedrijven om voertuigvoorbereiding te beheren tussen binnenkomst en verkoopklaar.

## Requirements

- Node.js 20+
- npm 10+
- PostgreSQL 15+

## Installation

```bash
npm install
cp .env.example .env
```

## Environment variables

- `DATABASE_URL`: PostgreSQL connectiestring
- `AUTH_SECRET`: sterke geheime sleutel voor Auth.js sessies
- `APP_URL`: publieke app-url (lokaal `http://localhost:3000`)
- `STORAGE_PROVIDER`: nu `local` (S3-ready architectuur via storage abstraction)
- `PRIVATE_STORAGE_DIR`: lokale private uploadmap

## Database setup

```bash
npm run db:generate
npm run db:migrate
```

## Development

```bash
npm run dev
```

App routes:

- Marketing: `/`, `/product`, `/werkwijze`, `/prijzen`, `/contact`
- Auth: `/inloggen`, `/registreren`, `/wachtwoord-vergeten`
- Onboarding: `/onboarding`
- Applicatie: `/app`, `/app/voertuigen`, `/app/voertuigen/nieuw`, `/app/taken`, `/app/team`, `/app/instellingen`

## Seed demo data

```bash
npm run db:seed
```

Demo organisatie: **Van den Berg Auto's**

Owner login:

- email: `daan@vandenbergautos.nl`
- wachtwoord: `Demo12345!`

## Tests

```bash
npm test
```

Gedekt:

- tenant isolation guard
- workflow volgorde
- task completion timestamps
- ready-for-sale logic
- delay boundaries
- centralized plan limits

## Production build

```bash
npm run build
npm run start
```

## Architecture

- Next.js App Router + TypeScript
- Auth.js credentials login met bcrypt hashes
- Prisma ORM op PostgreSQL
- Multi-tenant autorisatie met organisatie-lidmaatschap per request
- Server actions voor voertuig-, taak- en workflowmutaties
- Private file abstraction (`lib/storage.ts`) voor lokale opslag en later S3-compatibel

## Multi-tenancy

Alle kernentiteiten zijn tenant-scoped via `organizationId` en server-side filtering:

- vehicles
- tasks
- workflow stages
- photos
- notes
- activity logs
- team memberships

## Storage

Uploads gaan via `POST /api/uploads/vehicle-photo`:

- MIME-validatie (jpeg/png/webp)
- size limit (8 MB)
- veilige opslagkey
- private retrieval via `GET /api/files/[photoId]` met tenant-autorisatie

## Future integrations

- RDW koppeling via `VehicleDataProvider` abstraction (`lib/vehicle-data-provider.ts`)
- S3-compatible object storage via storage adapter uitbreiding
- E-mailuitnodigingen voor team-invites
- AI uitbreidingen op intake/notities/doorlooptijd
