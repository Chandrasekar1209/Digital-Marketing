# Stripe Integration Guide

## Overview

Complete Stripe integration for subscription-based billing in the Daily Social Reports SaaS platform.

## Setup

### 1. Environment Variables

Add to `.env.local`:

```env
# Stripe Keys
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
```

Get these from [Stripe Dashboard](https://dashboard.stripe.com):
- **Publishable Key**: Settings → API Keys → Publishable key
- **Secret Key**: Settings → API Keys → Secret key
- **Webhook Secret**: Webhooks → Signing secret (after creating webhook endpoint)

### 2. Create Stripe Price IDs

You need to create price IDs for each plan in Stripe Dashboard:

**Monthly Plans:**
- Starter: `price_xxxxx_monthly`
- Professional: `price_xxxxx_monthly`
- Enterprise: `price_xxxxx_monthly`

**Yearly Plans:**
- Starter: `price_xxxxx_yearly`
- Professional: `price_xxxxx_yearly`
- Enterprise: `price_xxxxx_yearly`

### 3. Configure Webhook Endpoint

In Stripe Dashboard:
1. Go to Developers → Webhooks
2. Click "Add endpoint"
3. Endpoint URL: `https://your-domain.com/api/webhooks/stripe`
4. Select events to listen to:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy the "Signing secret" to `STRIPE_WEBHOOK_SECRET`

---

## Endpoints

### POST /api/checkout

Create a Stripe Checkout Session for subscription purchase.

**Request:**

```bash
curl -X POST http://localhost:3001/api/checkout \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "priceId": "price_xxxxx_monthly",
    "billingCycle": "monthly",
    "successUrl": "https://example.com/billing/success",
    "cancelUrl": "https://example.com/billing"
  }'
```

**Parameters:**

| Parameter | Required | Type | Description |
|-----------|----------|------|-------------|
| `priceId` | Yes | string | Stripe Price ID |
| `billingCycle` | No | string | "monthly" or "yearly" (default: "monthly") |
| `successUrl` | No | string | Redirect after successful payment |
| `cancelUrl` | No | string | Redirect if user cancels payment |

**Response (200 OK):**

```json
{
  "success": true,
  "sessionId": "cs_test_xxxxx",
  "url": "https://checkout.stripe.com/pay/cs_test_xxxxx",
  "metadata": {
    "tenantId": "cmihrz3d00...",
    "tenantName": "Acme Corp",
    "billingCycle": "monthly"
  }
}
```

**Usage Example:**

```javascript
// Frontend React component
const response = await fetch('/api/checkout', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    priceId: 'price_xxxxx_monthly',
    billingCycle: 'monthly'
  })
});

const { url } = await response.json();
// Redirect to Stripe Checkout
window.location.href = url;
```

**Error Responses:**

| Status | Error | Solution |
|--------|-------|----------|
| 400 | priceId is required | Include priceId in request |
| 401 | Unauthorized | Provide valid JWT token |
| 404 | Tenant not found | Tenant doesn't exist in database |
| 500 | Stripe error | Check Stripe API keys and configuration |

---

## Webhooks

### POST /api/webhooks/stripe

Handles Stripe events automatically. No authentication required (uses Stripe signature).

**Supported Events:**

#### 1. checkout.session.completed
Triggered when customer completes checkout.

```
Action: Log fulfillment (order ready to process)
```

#### 2. customer.subscription.created / updated
Triggered when subscription is created or updated.

```
Action: Update Subscription in database
Fields:
  - plan: Extracted from price nickname
  - status: active / past_due / canceled / etc.
  - currentPeriodStart: When current billing period started
  - currentPeriodEnd: When current billing period ends
```

#### 3. customer.subscription.deleted
Triggered when subscription is canceled.

```
Action: Mark subscription as cancelled
Fields:
  - status: "cancelled"
  - cancelledAt: Current timestamp
```

#### 4. invoice.payment_succeeded
Triggered when payment is successfully collected.

```
Action: Update subscription status to active
```

#### 5. invoice.payment_failed
Triggered when payment fails.

```
Action: Update subscription status to past_due
```

---

## Database Schema Updates

The Subscription model tracks:

```prisma
model Subscription {
  id              String   @id @default(cuid())
  plan            String   // starter, professional, enterprise
  status          String   @default("active") // active, cancelled, suspended, past_due
  amount          Int      // in cents (e.g., 2999 = $29.99)
  currency        String   @default("usd")
  billingCycle    String   // monthly, yearly
  currentPeriodStart DateTime
  currentPeriodEnd DateTime
  cancelledAt     DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  tenantId String @unique
  tenant   Tenant @relation(fields: [tenantId], references: [id], onDelete: Cascade)

  @@map("subscriptions")
}
```

---

## Frontend Integration

### Example: Billing Page Component

```tsx
'use client';

import { useState } from 'react';

export default function BillingPage() {
  const [loading, setLoading] = useState(false);
  const [subscription, setSubscription] = useState(null);

  const handleUpgrade = async (priceId: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          priceId,
          billingCycle: 'monthly'
        })
      });

      const { url } = await response.json();
      window.location.href = url;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="billing-page">
      <h1>Choose Your Plan</h1>
      
      {/* Pricing cards */}
      <div className="pricing-cards">
        <button 
          onClick={() => handleUpgrade('price_starter_monthly')}
          disabled={loading}
        >
          Upgrade to Starter
        </button>
        
        <button 
          onClick={() => handleUpgrade('price_professional_monthly')}
          disabled={loading}
        >
          Upgrade to Professional
        </button>
        
        <button 
          onClick={() => handleUpgrade('price_enterprise_monthly')}
          disabled={loading}
        >
          Upgrade to Enterprise
        </button>
      </div>

      {subscription && (
        <div className="current-subscription">
          <h2>Current Plan: {subscription.plan}</h2>
          <p>Next billing: {new Date(subscription.currentPeriodEnd).toDateString()}</p>
        </div>
      )}
    </div>
  );
}
```

---

## Security Considerations

✅ **Webhook Signature Verification**
- All webhooks are verified using Stripe's signing secret
- Invalid signatures are rejected with 400 error

✅ **Tenant Isolation**
- Checkout sessions include tenantId in metadata
- Webhooks use tenantId to update correct tenant's subscription
- Users can only create checkouts for their own tenant

✅ **API Key Management**
- Secret key stored only in environment variables
- Never exposed to client-side code
- Publishable key used only on frontend

✅ **Error Handling**
- Stripe errors logged on server
- Client receives generic error messages
- No sensitive data leaked

---

## Testing Workflow

### 1. Local Testing

Use Stripe test keys (starting with `pk_test_` and `sk_test_`):

```bash
# Set environment variables
export STRIPE_SECRET_KEY="sk_test_xxxxx"
export STRIPE_PUBLISHABLE_KEY="pk_test_xxxxx"
export STRIPE_WEBHOOK_SECRET="whsec_xxxxx"

# Start development server
pnpm dev
```

### 2. Test Cards

Stripe provides test card numbers:

| Card | Use Case |
|------|----------|
| 4242 4242 4242 4242 | Successful payment |
| 4000 0025 0000 3155 | 3D Secure required |
| 5555 5555 5555 4444 | Mastercard |
| 3782 822463 10005 | American Express |

### 3. Test Webhook Events

Use Stripe CLI to forward events to local webhook:

```bash
# Install Stripe CLI: https://stripe.com/docs/stripe-cli
stripe listen --forward-to localhost:3001/api/webhooks/stripe

# In another terminal, trigger test event
stripe trigger payment_intent.succeeded
```

### 4. Full Checkout Flow

```
1. User clicks "Upgrade Plan"
2. POST /api/checkout creates Stripe Checkout Session
3. User redirected to Stripe Checkout URL
4. User enters payment details and completes
5. Stripe processes payment
6. Webhook received: checkout.session.completed
7. Webhook received: customer.subscription.created
8. Subscription updated in database
9. User redirected to successUrl
10. Subscription now active in app
```

---

## Monitoring

### View Events in Dashboard

1. Go to Stripe Dashboard → Developers → Logs
2. Check for webhook delivery status
3. View event details and responses

### Database Queries

```bash
# Check subscription status
sqlite3 prisma/dev.db "SELECT tenantId, plan, status, currentPeriodEnd FROM subscriptions LIMIT 5;"

# Check payment history (via Stripe CLI or Dashboard)
stripe charges list --limit=10
```

---

## Troubleshooting

### Webhook Not Received

1. **Check webhook endpoint URL**: Must be publicly accessible (HTTPS in production)
2. **Verify signing secret**: Must match STRIPE_WEBHOOK_SECRET exactly
3. **Check logs**: View Stripe Dashboard → Developers → Webhooks → Events
4. **Use Stripe CLI**: `stripe listen` to test locally

### Payment Fails

1. **Invalid price ID**: Verify price ID exists in Stripe Dashboard
2. **Wrong API key**: Check STRIPE_SECRET_KEY matches account
3. **Webhook processing**: Check server logs for errors

### Subscription Not Updated

1. **Check webhook events**: Ensure subscription.created event was received
2. **Verify tenantId**: Metadata must include correct tenantId
3. **Database connection**: Ensure Prisma client can connect to database

---

## Next Steps

- [ ] Create Stripe customer portal for self-service billing
- [ ] Implement usage-based billing (metered)
- [ ] Add invoice history and receipts
- [ ] Implement proration for plan changes
- [ ] Add dunning management for failed payments
- [ ] Create plan limits enforcement based on subscription

