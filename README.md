# CardSwapNG 🇳🇬

**Nigeria's fastest gift card to USDT conversion platform.**

Built for the Nigerian diaspora — convert Amazon, iTunes, Steam, Google Play and more to USDT instantly.

---

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: JWT via HTTP-only cookies
- **Styling**: Tailwind CSS
- **Email**: Nodemailer (SMTP)
- **Deploy**: Vercel + Neon/Supabase (PostgreSQL)

---

## Project Structure

```
cardswapng/
├── app/
│   ├── api/
│   │   ├── auth/          # login, register, logout, me, forgot/reset password
│   │   ├── orders/        # CRUD orders
│   │   └── admin/         # stats, rates, users (admin only)
│   ├── admin/             # Admin panel pages
│   ├── dashboard/         # User pages
│   ├── login/
│   ├── register/
│   ├── forgot-password/
│   └── reset-password/
├── lib/
│   ├── auth.ts            # JWT + cookie utilities
│   ├── prisma.ts          # Prisma client singleton
│   ├── email.ts           # Nodemailer email helpers
│   ├── constants.ts       # Card types, rates, networks
│   └── api.ts             # Response helpers
├── middleware.ts           # Auth guards + rate limiting + security headers
└── prisma/
    ├── schema.prisma
    └── seed.ts
```

---

## Quick Start (Local)

### 1. Clone & install

```bash
git clone https://github.com/yourusername/cardswapng.git
cd cardswapng
npm install
```

### 2. Set up environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
DATABASE_URL="postgresql://..."
JWT_SECRET="generate-with: openssl rand -base64 64"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
ADMIN_EMAIL="admin@cardswapng.com"
ADMIN_PASSWORD="Admin@123456"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your@gmail.com"
SMTP_PASS="your-app-password"
```

### 3. Set up database

```bash
npm run db:push    # Push schema to database
npm run db:seed    # Create admin user + default rates
```

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Default admin login:**
- Email: `admin@cardswapng.com`
- Password: `Admin@123456`

---

## Deploy to Vercel

### 1. Database (pick one — free tier available)

- **[Neon](https://neon.tech)** ← Recommended (free, serverless PostgreSQL)
- **[Supabase](https://supabase.com)** (free tier)
- **[Railway](https://railway.app)** (free tier)

Copy the `DATABASE_URL` connection string.

### 2. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/cardswapng.git
git push -u origin main
```

### 3. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Add all environment variables from `.env.example`
4. Deploy

### 4. Seed production database

After first deploy, run seed against your production DB:

```bash
DATABASE_URL="your-production-url" npm run db:seed
```

---

## Security Features

- ✅ HTTP-only JWT cookies (XSS-safe)
- ✅ bcrypt password hashing (rounds: 12)
- ✅ Rate limiting on auth + order endpoints
- ✅ Security headers (CSP, X-Frame-Options, etc.)
- ✅ Route protection middleware (user + admin)
- ✅ Zod input validation on all API routes
- ✅ Email enumeration prevention on forgot-password
- ✅ Admin-only routes enforced server-side
- ✅ CSRF protection via SameSite cookie

---

## Admin Panel

Access at `/admin/dashboard` after logging in with an admin account.

**Features:**
- View all orders with full details
- Update order status: Pending → Reviewing → Approved → Paid / Rejected
- Add admin notes (emailed to user on status change)
- Record transaction hash when paying out
- Manage exchange rates per card type
- View all registered users

---

## Order Flow

```
User submits card → PENDING
Admin reviews card → REVIEWING
Admin verifies card → APPROVED
Admin sends USDT + records txHash → PAID
```

---

## Email Notifications

Users receive emails on status changes. Configure SMTP in `.env`.

For production, use:
- **[Resend](https://resend.com)** (recommended, free tier)
- **[SendGrid](https://sendgrid.com)**
- Gmail App Password (dev only)

To use Resend, replace the SMTP config in `lib/email.ts` with Resend's API client.

---

## License

MIT — build on top of this freely.
