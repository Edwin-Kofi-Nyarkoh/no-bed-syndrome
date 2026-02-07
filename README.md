## Kwanpa Beds

Real-time hospital bed availability with admin management.

### Requirements

- Node.js 18+
- pnpm 10+
- PostgreSQL database

### Environment

Add these to `.env`:

```
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=your-secret
ADMIN_EMAIL=admin@kwanpabeds.com
ADMIN_NAME=Admin
ADMIN_PASSWORD=Admin123!
ADMIN_HOSPITAL_ID=ALL
```

### Development (local)

```
pnpm install
pnpm prisma generate
pnpm prisma migrate dev
pnpm run seed
pnpm dev
```

Open `http://localhost:3000`.

The seed creates the initial admin user and sample hospitals with bed units.

### Production

```
pnpm install
pnpm prisma generate
pnpm prisma migrate deploy
pnpm run seed
pnpm build
pnpm start
```
# no-bed-syndrome
