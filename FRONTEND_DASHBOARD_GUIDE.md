# Frontend Dashboard Setup Guide

## Overview

This guide documents the protected React/Next.js frontend pages that have been created for the Daily Social Reports SaaS platform.

## Pages Created

### 1. **Home Page** (`/app/page.tsx`)
- Landing page with hero section, features, and pricing
- Updated CTA buttons to link to `/signup` and `/login`
- Marketing content about the platform

### 2. **Signup Page** (`/app/signup/page.tsx`)
- New user registration form
- Fields: Full Name, Company Name, Email, Password, Confirm Password
- Calls `POST /api/auth/signup`
- Redirects to `/dashboard` on success
- Link to login page for existing users

### 3. **Login Page** (`/app/login/page.tsx`)
- User authentication form
- Fields: Email, Password
- Calls `POST /api/auth/login`
- Redirects to `/dashboard` on success
- Link to signup page for new users

### 4. **Dashboard Page** (`/app/dashboard/page.tsx`) - **PROTECTED**
- Main application interface after authentication
- Requires valid JWT token (from cookie or Authorization header)
- Redirects unauthenticated users to home page

#### Dashboard Features:

**A. Header Section**
- Organization name display
- User profile information
- Logout button

**B. Connected Accounts Section**
- List of connected social media accounts (Twitter, Instagram, Facebook, LinkedIn, TikTok)
- Display platform, account name, and connection status
- Click account to select for report generation
- "Connect Account" button (UI only, backend needed)

**C. Generate Report Section**
- Account dropdown selector
- "Run Report Now" button
- Calls `POST /api/reports/run` with selected account ID
- Expects HTML response displayed in modal
- Auto-refreshes report list after generation

**D. Recent Reports Section**
- Shows last 5 reports from `GET /api/reports?limit=5`
- Displays: Title, Report Type, Platform, Account Name, Date Range
- Status indicators (completed/pending)
- View and Download buttons (UI placeholders)

**E. Report Modal**
- Displays generated HTML report in iframe
- Download report as HTML file
- Close button to dismiss modal

## API Integration

### Endpoints Used:

| Endpoint | Method | Purpose | Auth Required |
|----------|--------|---------|----------------|
| `/api/auth/signup` | POST | User registration | No |
| `/api/auth/login` | POST | User authentication | No |
| `/api/auth/me` | GET | Fetch user profile | Yes |
| `/api/accounts` | GET | List connected accounts | Yes |
| `/api/reports` | GET | List reports (paginated) | Yes |
| `/api/reports/run` | POST | Generate new report | Yes |

### Authentication Flow:

1. User signs up/logs in
2. API returns JWT token (stored in `authToken` cookie)
3. Token automatically sent with credentials: 'include'
4. Protected pages check token validity
5. Redirect to home if unauthorized (401 response)

### Request Example:

```typescript
const response = await fetch('/api/auth/me', {
  credentials: 'include',  // Sends cookie automatically
});
```

Or with Bearer token:

```typescript
const response = await fetch('/api/auth/me', {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
```

## Styling

All pages use:
- **Tailwind CSS** for styling
- **Dark theme** with slate/blue color scheme
- **Responsive design** for mobile/tablet/desktop
- **Lucide React icons** for UI elements
- **Smooth transitions** and hover effects

Color Palette:
- Background: `slate-900`, `slate-800`
- Primary: `blue-600`, `blue-700`
- Success: `green-600`, `green-700`
- Error: `red-600`, `red-700`
- Text: `white`, `slate-300`, `slate-400`

## State Management

Dashboard uses React `useState` and `useEffect`:

```typescript
const [user, setUser] = useState<User | null>(null);
const [accounts, setAccounts] = useState<Account[]>([]);
const [reports, setReports] = useState<Report[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
const [isGeneratingReport, setIsGeneratingReport] = useState(false);
const [showReportModal, setShowReportModal] = useState(false);
const [reportHtml, setReportHtml] = useState<string | null>(null);
const [selectedAccountId, setSelectedAccountId] = useState<string>('');
```

## Error Handling

- Network errors caught and displayed to user
- 401 responses trigger redirect to home
- Form validation before submission
- Loading states during async operations
- Error messages in red alert boxes

## Type Definitions

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  tenantId: string;
  tenant: { id: string; name: string };
}

interface Account {
  id: string;
  platform: string;
  accountName: string;
  accountId: string;
  isConnected: boolean;
}

interface Report {
  id: string;
  title: string;
  reportType: string;
  startDate: string;
  endDate: string;
  accountName: string;
  platform: string;
  status: string;
  htmlUrl?: string;
  pdfUrl?: string;
}
```

## Navigation Flow

```
Home Page (/)
├── "Get Started" → Signup (/signup)
└── "Sign In" → Login (/login)

Signup (/signup)
├── Create account → Dashboard (/dashboard)
└── "Sign in" → Login (/login)

Login (/login)
├── Sign in → Dashboard (/dashboard)
└── "Sign up" → Signup (/signup)

Dashboard (/dashboard) [Protected]
├── Logout → Home (/)
└── Generate Report → Modal Display
```

## Pending/Future Enhancements

1. **Account Connection UI**
   - OAuth flow for connecting social accounts
   - API endpoint to initiate connection

2. **Report Viewer**
   - Click "View" button to display report details
   - Export to PDF functionality

3. **Settings Page**
   - User profile management
   - Billing and subscription management
   - Report delivery preferences

4. **Email Integration**
   - Scheduled email reports
   - Report notifications

5. **Advanced Filtering**
   - Filter reports by date range
   - Filter by account
   - Search functionality

## Running the Frontend

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

Development server runs at `http://localhost:3000`

## Environment Variables

Required `.env.local`:

```bash
# Backend API (if running on different domain)
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Testing the Dashboard

### Test User Creation:

1. Navigate to `http://localhost:3000/signup`
2. Fill form:
   - Name: "Test User"
   - Company: "Test Corp"
   - Email: "test@example.com"
   - Password: "password123"
3. Click "Create Account"
4. Should redirect to dashboard

### Test Account Connection:

Before dashboard works properly, create test accounts via API:

```bash
curl -X POST http://localhost:3000/api/accounts \
  -H "Content-Type: application/json" \
  -H "Cookie: authToken=YOUR_TOKEN" \
  -d '{
    "platform": "twitter",
    "accountName": "@testaccount",
    "accountId": "123456789",
    "accessToken": "test_token"
  }'
```

### Test Report Generation:

```bash
curl -X POST http://localhost:3000/api/reports/run \
  -H "Content-Type: application/json" \
  -H "Cookie: authToken=YOUR_TOKEN" \
  -d '{
    "accountId": "account_id_here",
    "format": "html"
  }'
```

## File Structure

```
app/
├── api/                    # API routes (already created)
├── dashboard/
│   └── page.tsx           # Protected dashboard page
├── login/
│   └── page.tsx           # Login form
├── signup/
│   └── page.tsx           # Registration form
├── layout.tsx             # Root layout
├── page.tsx               # Home page (updated)
└── globals.css            # Global styles

components/
├── Hero.tsx               # Hero section (updated)
└── ...                    # Other components
```

## Security Considerations

1. ✅ **Token Security**: HttpOnly cookies prevent XSS attacks
2. ✅ **CORS**: Credentials sent only to same domain
3. ✅ **Protected Routes**: Client-side redirect on 401
4. ✅ **Form Validation**: Client and server-side validation
5. ⚠️ **TODO**: Content Security Policy headers
6. ⚠️ **TODO**: CSRF token for state-changing requests
7. ⚠️ **TODO**: Rate limiting on auth endpoints

## Troubleshooting

### "Unauthorized" on dashboard load
- Check `authToken` cookie is set after login
- Verify token hasn't expired (24-hour TTL)
- Check `/api/auth/me` endpoint returns 200

### Report not generating
- Verify account is selected
- Check `/api/reports/run` returns 200 with HTML
- Check browser console for network errors

### Styling issues
- Clear `.next` build cache: `rm -rf .next`
- Rebuild: `pnpm dev`
- Check Tailwind CSS is configured correctly

### Form submission fails
- Check all required fields are filled
- Verify backend API is running
- Check network tab in DevTools for error responses
