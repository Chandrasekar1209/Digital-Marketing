# Report Management Endpoints Guide

## Overview

Three REST API endpoints for managing social media reports:
1. **POST /api/reports/run** - Generate new reports
2. **GET /api/reports** - List reports with pagination
3. **GET /api/reports/[id]** - Retrieve individual reports

## File Structure

```
frontend/app/api/reports/
├── route.ts              # GET /api/reports (list)
├── run/
│   └── route.ts          # POST /api/reports/run (generate)
└── [id]/
    └── route.ts          # GET /api/reports/[id] (retrieve)
```

---

## 1. POST /api/reports/run

### Purpose
Generate a new daily/weekly/monthly report with realistic mock data.

### Authentication
- Bearer token in `Authorization` header, OR
- `authToken` cookie

### Request Body

```json
{
  "accountId": "cmihray58000fqewon57ici1a",
  "reportType": "daily",
  "output": "json",
  "startDate": "2025-11-26T00:00:00Z",
  "endDate": "2025-11-27T00:00:00Z",
  "title": "Daily Report"
}
```

### Parameters

| Parameter | Required | Type | Description |
|-----------|----------|------|-------------|
| `accountId` | Yes | string | ID of the social media account |
| `reportType` | No | string | "daily" \| "weekly" \| "monthly" \| "custom" (default: "daily") |
| `output` | No | string | "json" \| "html" (default: "json") |
| `startDate` | No | ISO date | Report period start |
| `endDate` | No | ISO date | Report period end |
| `title` | No | string | Custom report title |

### Response (201 Created)

#### JSON Output:
```json
{
  "success": true,
  "reportId": "cmihrhmtb000jqewomax0of4g",
  "output": "json",
  "data": {
    "summary": {
      "totalFollowers": 15234,
      "totalEngagement": 2156,
      "totalReach": 45678,
      "totalImpressions": 89234,
      "topPlatform": "instagram",
      "growthRate": 12.5
    },
    "top_posts": [
      {
        "id": "post_1",
        "platform": "instagram",
        "title": "Exclusive behind-the-scenes content from our latest project",
        "likes": 456,
        "comments": 89,
        "shares": 34,
        "engagement": 579
      }
    ],
    "metrics": {
      "instagram": {
        "followers": 8234,
        "engagement": 1234,
        "reach": 28567,
        "impressions": 52340,
        "posts": 5,
        "likes": 856,
        "comments": 234,
        "shares": 145
      }
    }
  }
}
```

#### HTML Output:
```json
{
  "success": true,
  "reportId": "cmihrhmtb000jqewomax0of4g",
  "output": "html",
  "html": "<!DOCTYPE html>...[professional HTML report]..."
}
```

### Error Responses

| Status | Error | Reason |
|--------|-------|--------|
| 400 | Invalid request | Missing required parameters |
| 401 | Unauthorized | No valid token provided |
| 403 | Forbidden | Account doesn't belong to tenant |
| 404 | Not Found | Account doesn't exist |
| 500 | Failed to generate report | Server error |

### Example

```bash
BOB_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWlocjl6NWEwMDBicWV3bzVoMDM2OGw1IiwidGVuYW50SWQiOiJjbWlocjl6M2QwMDA5cWV3b2tkd3ZyYXFyIiwiZW1haWwiOiJib2JAZXhhbXBsZS5jb20iLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3NjQyNjc0NjksImV4cCI6MTc2NDM1Mzg2OX0.SR1aVf6_0BEReoWGBWwZFWLOZREd1PYQrAa9xzRTSSQ"

# Generate JSON report
curl -X POST http://localhost:3001/api/reports/run \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -d '{
    "accountId": "cmihray58000fqewon57ici1a",
    "reportType": "daily",
    "output": "json"
  }' | jq '.'

# Generate HTML report
curl -X POST http://localhost:3001/api/reports/run \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -d '{
    "accountId": "cmihray58000fqewon57ici1a",
    "reportType": "daily",
    "output": "html"
  }' | jq '.html' | head -50
```

---

## 2. GET /api/reports

### Purpose
List all reports for the authenticated tenant with pagination and filtering.

### Authentication
- Bearer token in `Authorization` header, OR
- `authToken` cookie

### Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limit` | integer | 50 | Number of results (1-100) |
| `offset` | integer | 0 | Pagination offset |
| `accountId` | string | - | Filter by specific account |
| `sortBy` | string | createdAt | Field to sort by |
| `order` | string | desc | Sort order: "asc" or "desc" |

### Response (200 OK)

```json
{
  "success": true,
  "data": [
    {
      "id": "cmihrhzeb000lqewo8w6f03k0",
      "title": "daily Report - Bob Instagram",
      "reportType": "daily",
      "startDate": "2025-11-26T18:23:25.809Z",
      "endDate": "2025-11-27T18:23:25.809Z",
      "generatedAt": "2025-11-27T18:23:25.809Z",
      "createdAt": "2025-11-27T18:23:25.811Z",
      "accountId": "cmihray58000fqewon57ici1a",
      "accountName": "Bob Instagram",
      "platform": "instagram",
      "status": "completed",
      "htmlUrl": "/api/reports/cmihrhzeb000lqewo8w6f03k0",
      "pdfUrl": null
    }
  ],
  "pagination": {
    "total": 2,
    "limit": 50,
    "offset": 0,
    "hasMore": false
  }
}
```

### Error Responses

| Status | Error | Reason |
|--------|-------|--------|
| 401 | Unauthorized | No valid token provided |
| 500 | Failed to fetch reports | Server error |

### Examples

```bash
# List all reports
curl -X GET "http://localhost:3001/api/reports" \
  -H "Authorization: Bearer $BOB_TOKEN" | jq '.'

# Pagination: Get first 10 reports
curl -X GET "http://localhost:3001/api/reports?limit=10&offset=0" \
  -H "Authorization: Bearer $BOB_TOKEN" | jq '.data | length'

# Filter by account
curl -X GET "http://localhost:3001/api/reports?accountId=cmihray58000fqewon57ici1a" \
  -H "Authorization: Bearer $BOB_TOKEN" | jq '.'

# Sort by oldest first
curl -X GET "http://localhost:3001/api/reports?sortBy=createdAt&order=asc" \
  -H "Authorization: Bearer $BOB_TOKEN" | jq '.'
```

---

## 3. GET /api/reports/[id]

### Purpose
Retrieve a single report by ID in either HTML or JSON format based on Accept header.

### Authentication
- Bearer token in `Authorization` header, OR
- `authToken` cookie

### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | Report ID (CUID) |

### Content Negotiation

| Accept Header | Response | Content-Type |
|---------------|----------|--------------|
| `application/json` | JSON data | application/json |
| `text/html` | HTML document | text/html |
| (not set) | HTML document | text/html |

### Response - JSON (200 OK)

```json
{
  "success": true,
  "report": {
    "id": "cmihrhzeb000lqewo8w6f03k0",
    "title": "daily Report - Bob Instagram",
    "description": null,
    "reportType": "daily",
    "startDate": "2025-11-26T18:23:25.809Z",
    "endDate": "2025-11-27T18:23:25.809Z",
    "generatedAt": "2025-11-27T18:23:25.809Z",
    "createdAt": "2025-11-27T18:23:25.811Z",
    "accountId": "cmihray58000fqewon57ici1a",
    "accountName": "Bob Instagram",
    "platform": "instagram",
    "metrics": {
      "summary": {
        "totalFollowers": 15234,
        "totalEngagement": 2156,
        "totalReach": 45678,
        "growthRate": 12.5
      },
      "top_posts": [...],
      "metrics": {...}
    }
  }
}
```

### Response - HTML (200 OK)

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>daily Report - Bob Instagram</title>
  <style>
    /* Professional styling with gradients, responsive layout */
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>daily Report - Bob Instagram</h1>
      <p>Account: <strong>Bob Instagram</strong></p>
      <div class="date-range">November 26, 2025 - November 27, 2025</div>
    </div>
    
    <div class="metrics-grid">
      <!-- KPI Cards with metrics -->
    </div>
    
    <div class="section">
      <h2>Top Performing Posts</h2>
      <!-- Posts table -->
    </div>
    
    <div class="section">
      <h2>Platform Breakdown</h2>
      <!-- Platform metrics table -->
    </div>
  </div>
</body>
</html>
```

### Error Responses

| Status | Error | Reason |
|--------|-------|--------|
| 401 | Unauthorized | No valid token provided |
| 403 | Forbidden | Report belongs to different tenant |
| 404 | Not Found | Report ID doesn't exist |
| 500 | Failed to fetch report | Server error |

### Examples

```bash
# Get report as JSON
curl -X GET "http://localhost:3001/api/reports/cmihrhzeb000lqewo8w6f03k0" \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -H "Accept: application/json" | jq '.report'

# Get report as HTML
curl -X GET "http://localhost:3001/api/reports/cmihrhzeb000lqewo8w6f03k0" \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -H "Accept: text/html" > report.html

# Open in browser (if served via HTTP)
open "http://localhost:3001/api/reports/cmihrhzeb000lqewo8w6f03k0"

# Save to file
curl -X GET "http://localhost:3001/api/reports/cmihrhzeb000lqewo8w6f03k0" \
  -H "Authorization: Bearer $BOB_TOKEN" \
  > report.html
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Report Generation Flow                   │
└─────────────────────────────────────────────────────────────┘

1. Generate Report
   POST /api/reports/run
   ↓
   ├─ Verify JWT Token
   ├─ Validate Account Ownership
   ├─ Generate Mock Metrics
   ├─ Save to Database
   └─ Return JSON or HTML

2. List Reports
   GET /api/reports
   ↓
   ├─ Verify JWT Token
   ├─ Query Database (Tenant-scoped)
   ├─ Apply Filters (accountId)
   ├─ Apply Sorting & Pagination
   └─ Return List with Metadata

3. Retrieve Report
   GET /api/reports/[id]
   ↓
   ├─ Verify JWT Token
   ├─ Query Database
   ├─ Verify Tenant Ownership
   ├─ Parse Metrics JSON
   ├─ Render HTML (if requested)
   └─ Return Content
```

---

## Security Features

✅ **JWT Authentication**
- All endpoints require valid JWT token
- Token must contain userId, tenantId, email, role

✅ **Multi-Tenant Isolation**
- Users only see reports from their own tenant
- Account ownership validated on each request
- Queries filtered by tenantId

✅ **Error Handling**
- Proper HTTP status codes (401, 403, 404, 500)
- No sensitive data leaked in error messages
- Full server-side error logging

✅ **Authorization**
- Account must belong to tenant
- Report must belong to tenant
- Role-based access control ready

---

## Database Integration

### Reports Table Schema

```sql
CREATE TABLE reports (
  id              TEXT PRIMARY KEY,
  title           TEXT NOT NULL,
  description     TEXT,
  reportType      TEXT NOT NULL,
  startDate       DATETIME NOT NULL,
  endDate         DATETIME NOT NULL,
  metrics         TEXT NOT NULL,  -- JSON string
  generatedAt     DATETIME NOT NULL,
  createdAt       DATETIME NOT NULL,
  updatedAt       DATETIME NOT NULL,
  tenantId        TEXT NOT NULL,
  accountId       TEXT NOT NULL,
  
  FOREIGN KEY (tenantId) REFERENCES tenants(id) ON DELETE CASCADE,
  FOREIGN KEY (accountId) REFERENCES accounts(id) ON DELETE CASCADE
);
```

### Indexes for Performance

- `tenantId` - Fast tenant-scoped queries
- `accountId` - Fast account filtering
- `createdAt` - Fast sorting and pagination
- Composite index on `(tenantId, createdAt)` for common queries

---

## Performance Optimization

✅ **Pagination**
- Default limit: 50 results
- Maximum limit: 100 results
- Prevents large dataset transfers

✅ **Caching**
- HTML responses include cache headers
- `Cache-Control: public, max-age=3600`
- Valid for 1 hour after generation

✅ **Database Queries**
- Lazy-loaded relationships
- Selective field selection
- Indexed queries for fast lookups

---

## Integration Examples

### Frontend React Component

```javascript
// Fetch reports
const response = await fetch('/api/reports', {
  headers: { 'Authorization': `Bearer ${token}` }
});
const { data, pagination } = await response.json();

// Fetch single report as HTML
const html = await fetch(`/api/reports/${reportId}`, {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Accept': 'text/html'
  }
}).then(r => r.text());

document.getElementById('report').innerHTML = html;
```

### Backend Scheduling (Example)

```typescript
// Generate daily reports via cron job
import cron from 'node-cron';

cron.schedule('0 0 * * *', async () => {
  const accounts = await prisma.account.findMany();
  for (const account of accounts) {
    await fetch('http://localhost:3001/api/reports/run', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${systemToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        accountId: account.id,
        reportType: 'daily',
        output: 'json'
      })
    });
  }
});
```

---

## Next Steps

- [ ] Implement PDF generation (POST /api/reports/pdf)
- [ ] Add email delivery (POST /api/reports/[id]/email)
- [ ] Create report deletion (DELETE /api/reports/[id])
- [ ] Build report scheduling system
- [ ] Implement report templates
- [ ] Add advanced filtering and search

