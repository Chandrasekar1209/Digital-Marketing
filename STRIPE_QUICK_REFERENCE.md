# Stripe Quick Reference

## Environment Setup

Add to `.env.local`:

```env
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
```

## Quick Test

### 1. Create Checkout Session

```bash
BOB_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X POST http://localhost:3001/api/checkout \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "priceId": "price_1234567890_monthly",
    "billingCycle": "monthly"
  }' | jq '.'
```

Expected Response:
```json
{
  "success": true,
  "sessionId": "cs_test_xxxxx",
  "url": "https://checkout.stripe.com/pay/cs_test_xxxxx",
  "metadata": {
    "tenantId": "cmihrz3d00...",
    "tenantName": "Bob's Company",
    "billingCycle": "monthly"
  }
}
```

### 2. Test Webhook Locally

```bash
# Terminal 1: Start webhook listener
stripe listen --forward-to localhost:3001/api/webhooks/stripe

# Terminal 2: Trigger test event
stripe trigger customer.subscription.created
```

### 3. Complete Payment Flow

1. User clicks "Upgrade to Professional"
2. Frontend calls POST /api/checkout with price ID
3. Get session.url from response
4. Redirect user to Stripe Checkout
5. User completes payment with test card: 4242 4242 4242 4242
6. Stripe sends webhook events
7. Server updates subscription in database
8. User redirected to success URL

## Files Created

```
frontend/
├── app/api/checkout/
│   └── route.ts                    (87 lines)
│       Create Stripe Checkout Session
│
└── app/api/webhooks/stripe/
    └── route.ts                    (171 lines)
        Handle Stripe events

Root:
├── STRIPE_INTEGRATION.md           (500+ lines)
│   Complete guide with setup
│
└── STRIPE_QUICK_REFERENCE.md      (This file)
    Quick reference
```

## Common Issues

### "Invalid signature"
- Check STRIPE_WEBHOOK_SECRET matches exactly
- Use `stripe listen` to test locally

### "priceId is required"
- Include priceId in request body
- Get price IDs from Stripe Dashboard

### "Unauthorized"
- Include valid JWT token in Authorization header
- Token must have userId and tenantId

### Subscription not updating
- Check webhook events in Stripe Dashboard
- Verify tenantId is in metadata
- Check server logs for errors

## Test Cards

| Card | Status | Notes |
|------|--------|-------|
| 4242 4242 4242 4242 | Success | Default test card |
| 4000 0000 0000 0002 | Declined | Test decline |
| 4000 0025 0000 3155 | 3D Secure | Requires verification |

Use any future expiry date and CVC.

## Endpoints

**POST /api/checkout**
- Create subscription checkout
- Requires: JWT token
- Parameters: priceId (required), billingCycle, successUrl, cancelUrl

**POST /api/webhooks/stripe**
- Stripe webhook handler
- No authentication (uses signature)
- Handles: subscription and payment events

## Next Steps

1. Set up Stripe account
2. Create products and prices
3. Configure webhook endpoint
4. Add environment variables
5. Test with local Stripe CLI
6. Deploy to production
7. Switch to live keys

See STRIPE_INTEGRATION.md for detailed setup instructions.
