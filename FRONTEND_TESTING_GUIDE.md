# Frontend Testing Guide

## Quick Start - Complete User Journey

### Step 1: Start the Development Server

```bash
cd /Users/bhakyachandra/Documents/Digital\ Marketing/daily-social-reports/frontend
pnpm dev
```

Server will run at `http://localhost:3000`

### Step 2: Navigate Through the App

#### Home Page
- URL: `http://localhost:3000/`
- View landing page with hero section and features
- Click "Get Started" button → goes to signup
- Click "Sign In" button → goes to login

#### Create New Account (Signup)
- URL: `http://localhost:3000/signup`
- Fill form:
  - Full Name: `John Doe`
  - Company Name: `Acme Inc`
  - Email: `john@example.com`
  - Password: `password123`
  - Confirm Password: `password123`
- Click "Create Account"
- Should see success and redirect to dashboard

#### Login with Existing Account
- URL: `http://localhost:3000/login`
- Fill form:
  - Email: `john@example.com`
  - Password: `password123`
- Click "Sign In"
- Should redirect to dashboard

#### Dashboard (Protected Page)
- URL: `http://localhost:3000/dashboard`
- Displays:
  - User profile (name and company)
  - Connected Accounts section (empty initially)
  - Recent Reports section (empty initially)
  - Logout button in header

## API Testing

### 1. Signup User

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "password": "password123",
    "tenantName": "Jane Corp"
  }'
```

Expected Response:
```json
{
  "id": "user_id",
  "email": "jane@example.com",
  "name": "Jane Smith",
  "tenantId": "tenant_id",
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### 2. Login User

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jane@example.com",
    "password": "password123"
  }' \
  -v
```

Look for `Set-Cookie: authToken=...` in response headers

Expected Response:
```json
{
  "id": "user_id",
  "email": "jane@example.com",
  "name": "Jane Smith",
  "tenantId": "tenant_id"
}
```

### 3. Get User Profile (Authenticated)

```bash
# Get authToken from login response or browser cookies
TOKEN="eyJhbGciOiJIUzI1NiIs..."

curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

Expected Response:
```json
{
  "id": "user_id",
  "email": "jane@example.com",
  "name": "Jane Smith",
  "tenantId": "tenant_id",
  "tenant": {
    "id": "tenant_id",
    "name": "Jane Corp"
  }
}
```

### 4. Create Connected Account

```bash
TOKEN="eyJhbGciOiJIUzI1NiIs..."

curl -X POST http://localhost:3000/api/accounts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "platform": "twitter",
    "accountName": "@janesmith",
    "accountId": "123456789",
    "accessToken": "test_access_token_12345"
  }'
```

Expected Response:
```json
{
  "id": "account_id",
  "platform": "twitter",
  "accountName": "@janesmith",
  "accountId": "123456789",
  "isConnected": true,
  "createdAt": "2025-11-28T..."
}
```

### 5. List Accounts

```bash
TOKEN="eyJhbGciOiJIUzI1NiIs..."

curl -X GET http://localhost:3000/api/accounts \
  -H "Authorization: Bearer $TOKEN"
```

Expected Response:
```json
[
  {
    "id": "account_id_1",
    "platform": "twitter",
    "accountName": "@janesmith",
    "accountId": "123456789",
    "isConnected": true
  },
  {
    "id": "account_id_2",
    "platform": "instagram",
    "accountName": "janesmith",
    "accountId": "987654321",
    "isConnected": true
  }
]
```

### 6. Generate Report

```bash
TOKEN="eyJhbGciOiJIUzI1NiIs..."
ACCOUNT_ID="account_id_1"

curl -X POST http://localhost:3000/api/reports/run \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: text/html" \
  -d '{
    "accountId": "'$ACCOUNT_ID'",
    "format": "html"
  }'
```

Expected Response: (HTML)
```html
<!DOCTYPE html>
<html>
<head>
  <title>Daily Report</title>
  ...
</head>
<body>
  <h1>Social Media Performance Report</h1>
  ...
</body>
</html>
```

Or with Accept: application/json:

```bash
curl -X POST http://localhost:3000/api/reports/run \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "accountId": "'$ACCOUNT_ID'",
    "format": "json"
  }'
```

Expected Response:
```json
{
  "id": "report_id",
  "title": "Daily Report - @janesmith - 2025-11-28",
  "reportType": "daily",
  "summary": {
    "totalImpressions": 15234,
    "totalEngagement": 342,
    "engagementRate": 2.24
  },
  "top_posts": [
    {
      "id": "post_1",
      "content": "Check out this amazing feature!",
      "likes": 234,
      "comments": 45,
      "shares": 12
    }
  ]
}
```

### 7. List Reports

```bash
TOKEN="eyJhbGciOiJIUzI1NiIs..."

curl -X GET "http://localhost:3000/api/reports?limit=5&offset=0" \
  -H "Authorization: Bearer $TOKEN"
```

Expected Response:
```json
{
  "data": [
    {
      "id": "report_id_1",
      "title": "Daily Report - @janesmith - 2025-11-28",
      "reportType": "daily",
      "accountName": "@janesmith",
      "platform": "twitter",
      "status": "completed",
      "startDate": "2025-11-28T00:00:00Z",
      "endDate": "2025-11-28T23:59:59Z"
    }
  ],
  "total": 1,
  "limit": 5,
  "offset": 0,
  "hasMore": false
}
```

### 8. Get Specific Report

```bash
TOKEN="eyJhbGciOiJIUzI1NiIs..."
REPORT_ID="report_id_1"

# Get as HTML
curl -X GET http://localhost:3000/api/reports/$REPORT_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: text/html"
```

Expected Response: (HTML page)

Or get as JSON:

```bash
curl -X GET http://localhost:3000/api/reports/$REPORT_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json"
```

Expected Response:
```json
{
  "id": "report_id_1",
  "title": "Daily Report - @janesmith - 2025-11-28",
  "metrics": {
    "summary": {...},
    "top_posts": [...]
  }
}
```

## Frontend Browser Testing

### Test Authentication Flow

1. **Open DevTools** (F12)
2. **Go to Application tab** → Cookies → localhost:3000
3. **Sign up** at `/signup`
4. **Verify** `authToken` cookie appears
5. **Go to `/dashboard`** (should work)
6. **Clear cookies** in DevTools
7. **Refresh dashboard** (should redirect to home)

### Test Error Handling

1. **Try login with wrong password**
   - Should show: "Invalid email or password"
   
2. **Try signup with existing email**
   - Should show: "Email already exists"

3. **Try accessing `/dashboard` without auth**
   - Should redirect to home page

4. **Try with expired token**
   - Clear cookie and refresh
   - Should redirect to home

### Test Report Generation

1. **Create account** (signup)
2. **Add connected account** via API (curl command above)
3. **Go to dashboard**
4. **Verify account appears** in "Connected Accounts" section
5. **Select account** (click card or dropdown)
6. **Click "Run Report Now"** button
7. **Wait for generation** (loading state shows spinner)
8. **Modal appears** with HTML report
9. **Click "Download HTML"** link (should download HTML file)
10. **Click "Close"** (modal dismisses)
11. **Verify report appears** in "Recent Reports" section

## Database Verification

Check if data was created properly:

```bash
# Open SQLite database
sqlite3 /Users/bhakyachandra/Documents/Digital\ Marketing/daily-social-reports/frontend/prisma/dev.db

# View users
SELECT id, email, name FROM users;

# View accounts
SELECT id, platform, accountName FROM accounts;

# View reports
SELECT id, title, reportType FROM reports;

# View subscriptions
SELECT id, plan, status FROM subscriptions;

# Exit
.quit
```

## Performance Testing

### Load Dashboard

1. Open DevTools → Network tab
2. Go to `/dashboard`
3. Check requests:
   - `/api/auth/me` - should be ~50ms
   - `/api/accounts` - should be ~50ms
   - `/api/reports?limit=5` - should be ~100ms
4. Total page load should be <500ms

### Generate Report

1. Open DevTools → Network tab
2. Click "Run Report Now"
3. `POST /api/reports/run` should complete in <1 second
4. HTML should render in iframe immediately

## Common Issues & Solutions

### Issue: "Unauthorized" on dashboard
**Solution:**
- Check browser cookies for `authToken`
- Verify token isn't expired
- Try logging in again
- Clear cookies and reload

### Issue: "Failed to load accounts"
**Solution:**
- Verify `/api/accounts` endpoint is working
- Check authentication token is valid
- Look at browser console for error details
- Check backend server is running

### Issue: Report modal doesn't show
**Solution:**
- Check `/api/reports/run` returns valid HTML
- Try Accept header: `text/html`
- Check browser console for errors
- Verify iframe sandbox settings

### Issue: Form submission freezes
**Solution:**
- Check backend API is running
- Verify network connectivity
- Check for CORS issues in console
- Try refreshing the page

## Browser Compatibility

Tested on:
- ✅ Chrome 120+
- ✅ Firefox 121+
- ✅ Safari 17+
- ✅ Edge 120+

## Next Steps After Testing

1. **Connect to Real Social APIs**
   - Implement OAuth for Twitter, Instagram, etc.
   - Store real access tokens securely

2. **Add Account Connection UI**
   - "Connect Account" button implementation
   - OAuth redirect flow

3. **Implement PDF Export**
   - Add PDF generation to backend
   - Download PDF from report view

4. **Add Report Scheduling**
   - Schedule daily/weekly/monthly reports
   - Email delivery integration

5. **Create Billing Page**
   - Show subscription status
   - Plan upgrade/downgrade
   - Stripe payment integration (already built)

## Support & Documentation

- **Backend API Docs**: See `API_SUMMARY.md`, `ENDPOINTS_STATUS.md`
- **Stripe Integration**: See `STRIPE_INTEGRATION.md`, `STRIPE_QUICK_REFERENCE.md`
- **Database Schema**: See `prisma/schema.prisma`
- **Frontend Setup**: See `FRONTEND_DASHBOARD_GUIDE.md`
