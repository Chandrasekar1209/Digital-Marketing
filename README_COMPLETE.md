# Daily Social Reports SaaS - Complete Platform

A production-ready multi-tenant SaaS platform for social media reporting with Stripe billing integration.

## 🎯 Project Overview

Daily Social Reports is a comprehensive SaaS application that enables teams to generate, manage, and view professional social media performance reports across multiple platforms.

**Tech Stack:**
- Next.js 14 with TypeScript
- Prisma ORM with SQLite
- JWT Authentication with bcrypt
- Stripe for subscription billing
- React for UI components
- Tailwind CSS 3 for styling

## 📊 What's Included

### 🔐 Authentication System (3 Endpoints)
- `POST /api/auth/signup` - User registration with tenant creation
- `POST /api/auth/login` - User authentication with JWT
- `GET /api/auth/me` - Retrieve authenticated user profile

**Features:**
- Secure password hashing with bcrypt
- JWT tokens with 24-hour expiration
- HttpOnly cookie support
- Multi-tenant user isolation

### 📱 Account Management (3 Endpoints)
- `GET /api/accounts` - List connected social accounts
- `POST /api/accounts` - Connect new social media account
- `DELETE /api/accounts/[id]` - Remove social account

**Supported Platforms:**
- Instagram
- Facebook
- Twitter
- LinkedIn
- TikTok

**Features:**
- Multi-account support per tenant
- Platform-specific authentication
- Duplicate account prevention
- Secure token storage

### 📈 Report Management (3 Endpoints)
- `GET /api/reports` - List reports with pagination
- `POST /api/reports/run` - Generate new report
- `GET /api/reports/[id]` - Retrieve report (HTML or JSON)

**Report Features:**
- Daily, weekly, monthly, custom periods
- Realistic mock metrics
- Professional HTML rendering
- JSON export format
- Content negotiation (Accept header)

**Report Metrics Include:**
- Follower counts
- Engagement metrics
- Reach and impressions
- Top performing posts
- Platform breakdown

### 💳 Billing System (2 Endpoints)
- `POST /api/checkout` - Create Stripe checkout session
- `POST /api/webhooks/stripe` - Handle Stripe events

**Billing Features:**
- Subscription checkout
- Automatic subscription management
- Webhook event handling
- Multi-tenant billing
- Plan status tracking

## 🗄️ Database Schema

### Tenant
Organization/company account
```
- id, name, slug, logo
- Relationships: users, accounts, reports, subscriptions
```

### User
Team member/account user
```
- id, email, password, name, role
- Relationships: tenant
- Roles: admin, member, viewer
```

### Account
Connected social media account
```
- id, platform, accountName, accountId
- accessToken, refreshToken, tokenExpiresAt
- Relationships: tenant, reports
```

### Report
Generated social media performance report
```
- id, title, description, reportType
- startDate, endDate, metrics (JSON)
- Relationships: tenant, account
```

### Subscription
Billing subscription plan
```
- id, plan, status, amount, currency, billingCycle
- currentPeriodStart, currentPeriodEnd, cancelledAt
- Relationships: tenant
```

## 📚 Documentation

### Quick Start
- **QUICK_REFERENCE.md** - Quick setup and common tasks

### API Documentation
- **API_SUMMARY.md** - Complete API reference for all endpoints
- **REPORT_ENDPOINTS_GUIDE.md** - Detailed guide for report endpoints
- **ENDPOINTS_STATUS.md** - Feature checklist and status

### Billing Integration
- **STRIPE_INTEGRATION.md** - Complete Stripe setup and integration guide
- **STRIPE_QUICK_REFERENCE.md** - Stripe quick reference

### This Document
- **README_COMPLETE.md** - This file, project overview

## 🚀 Getting Started

### Prerequisites
- Node.js 18.17.0 or higher
- pnpm 10.24.0 or higher

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local

# Configure environment
# Add your Stripe keys to .env.local

# Run database migrations
npx prisma migrate dev

# Start development server
pnpm dev
```

### Environment Variables

Create `.env.local`:

```env
# Database
DATABASE_URL="file:./prisma/dev.db"

# JWT
JWT_SECRET="your-secret-key-here"

# Stripe
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
```

## 🧪 Testing

### Test User
```
Email: bob@example.com
Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Example Requests

**Generate Report:**
```bash
curl -X POST http://localhost:3001/api/reports/run \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"accountId":"xxx","output":"json"}'
```

**List Reports:**
```bash
curl -X GET "http://localhost:3001/api/reports?limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

**Create Checkout:**
```bash
curl -X POST http://localhost:3001/api/checkout \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"priceId":"price_xxxxx"}'
```

## 🔒 Security Features

✅ **Authentication**
- JWT token-based authentication
- Secure password hashing with bcrypt
- HttpOnly cookies
- Bearer token support

✅ **Authorization**
- Multi-tenant data isolation
- Tenant-scoped database queries
- Account ownership validation
- Role-based access control ready

✅ **Stripe Integration**
- Webhook signature verification
- No payment data on server (PCI compliant)
- Secure API key management
- Error handling and logging

✅ **API Security**
- Proper HTTP status codes
- Input validation
- Error messages without sensitive data
- Rate limiting ready

## 📦 Dependencies

### Core
- next: 14.2.33
- react: 18.3.1
- typescript: 5.9.3

### Database & ORM
- prisma: 5.22.0

### Authentication
- jsonwebtoken: 9.0.2
- bcrypt: 6.0.0

### Payments
- stripe: 20.0.0

### Styling
- tailwind: 3.4.18
- postcss: 8.5.6

### Icons
- lucide-react: 0.555.0

## 🎨 Architecture

```
Daily Social Reports
├── Frontend (Next.js)
│   ├── API Routes
│   │   ├── Authentication
│   │   ├── Account Management
│   │   ├── Report Generation & Retrieval
│   │   ├── Billing & Stripe
│   │   └── Webhooks
│   ├── Components
│   │   ├── Marketing Pages
│   │   └── Report Templates
│   └── Utilities
│       ├── JWT Token Management
│       ├── Password Hashing
│       └── Database Client
│
├── Database (SQLite)
│   ├── Tenants
│   ├── Users
│   ├── Accounts
│   ├── Reports
│   └── Subscriptions
│
└── External Services
    └── Stripe (Payment Processing)
```

## 🛣️ API Routes Map

```
/api/auth/
  ├── POST /signup         - Register new user
  ├── POST /login          - Authenticate user
  └── GET  /me             - Get user profile

/api/accounts/
  ├── GET  /               - List accounts
  ├── POST /               - Create account
  └── DELETE /[id]         - Delete account

/api/reports/
  ├── GET  /               - List reports
  ├── GET  /[id]           - Get report (JSON/HTML)
  ├── POST /run            - Generate report
  └── ...

/api/checkout/
  └── POST /               - Create Stripe session

/api/webhooks/stripe/
  └── POST /               - Handle Stripe events
```

## 📈 Metrics & Monitoring

### Available Metrics
- Total followers across platforms
- Total engagement rate
- Total reach and impressions
- Growth rate
- Top performing posts
- Platform-specific breakdown

### Database Queries
```bash
# Check subscriptions
sqlite3 prisma/dev.db "SELECT * FROM subscriptions;"

# Check reports
sqlite3 prisma/dev.db "SELECT COUNT(*) FROM reports;"

# Check user activity
sqlite3 prisma/dev.db "SELECT email, COUNT(*) FROM users GROUP BY email;"
```

## 🚢 Deployment

### Production Checklist
- [ ] Update Stripe keys to production
- [ ] Configure HTTPS for webhook endpoint
- [ ] Update database URL to production database
- [ ] Set secure JWT_SECRET
- [ ] Enable CORS for production domain
- [ ] Set up monitoring and logging
- [ ] Configure backups
- [ ] Test full payment flow

### Environment Variables (Production)
```env
NODE_ENV=production
DATABASE_URL=postgresql://...
JWT_SECRET=<strong-random-secret>
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_live_xxxxx
```

## 🐛 Troubleshooting

### Common Issues

**Stripe webhook not received:**
- Verify webhook endpoint URL is publicly accessible
- Check STRIPE_WEBHOOK_SECRET matches exactly
- View events in Stripe Dashboard → Logs

**Authentication failing:**
- Ensure JWT_SECRET is set in environment
- Check token hasn't expired (24-hour expiration)
- Verify Authorization header format

**Report generation returning empty:**
- Check account exists and belongs to tenant
- Verify accountId in request body
- Check database connection

**TypeScript errors:**
- Run `pnpm typecheck`
- Delete node_modules and reinstall
- Regenerate Prisma types: `npx prisma generate`

## 📝 Future Enhancements

### Planned Features
- [ ] PDF report generation and download
- [ ] Email delivery of reports
- [ ] Advanced filtering and search
- [ ] Report scheduling and automation
- [ ] Stripe customer portal
- [ ] Usage-based billing
- [ ] Invoice history and receipts
- [ ] Team collaboration features
- [ ] Report templates
- [ ] Data export (CSV, Excel)

### Nice-to-Have
- [ ] Real social media API integration
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Custom branding
- [ ] Multi-language support
- [ ] Dark mode

## 📞 Support

### Documentation Resources
- **API_SUMMARY.md** - API reference
- **STRIPE_INTEGRATION.md** - Stripe setup
- **REPORT_ENDPOINTS_GUIDE.md** - Report features
- **ENDPOINTS_STATUS.md** - Status and features

### Getting Help
1. Check the relevant documentation file
2. Review QUICK_REFERENCE.md for quick answers
3. Check error messages and logs
4. Verify environment variables are set

## 📄 License

This project is a demonstration of a production-ready SaaS platform.

---

**Last Updated:** November 28, 2025

**Total Endpoints:** 10 (all production-ready)

**Status:** ✅ Ready for development and testing
