# Quick Reference - Report Endpoints

## GET /api/reports - List Reports

```bash
curl -X GET "http://localhost:3001/api/reports?limit=10&offset=0" \
  -H "Authorization: Bearer $TOKEN"
```

**Response:** Paginated list with report summaries
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "title": "daily Report - Bob Instagram",
      "reportType": "daily",
      "startDate": "2025-11-26T18:23:25.809Z",
      "endDate": "2025-11-27T18:23:25.809Z",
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
    "limit": 10,
    "offset": 0,
    "hasMore": false
  }
}
```

**Query Parameters:**
- `limit=50` - Max results (1-100)
- `offset=0` - Pagination offset
- `accountId=xxx` - Filter by account
- `sortBy=createdAt` - Sort field
- `order=desc` - Sort direction

---

## GET /api/reports/[id] - Get Report

### As JSON
```bash
curl -X GET "http://localhost:3001/api/reports/cmihrhzeb000lqewo8w6f03k0" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json" | jq '.'
```

**Response:** Full report with metrics
```json
{
  "success": true,
  "report": {
    "id": "cmihrhzeb000lqewo8w6f03k0",
    "title": "daily Report - Bob Instagram",
    "reportType": "daily",
    "startDate": "2025-11-26T18:23:25.809Z",
    "endDate": "2025-11-27T18:23:25.809Z",
    "accountName": "Bob Instagram",
    "platform": "instagram",
    "metrics": {
      "summary": {
        "totalFollowers": 15234,
        "totalEngagement": 2156,
        "totalReach": 45678,
        "growthRate": 12.5
      },
      "top_posts": [
        {
          "platform": "instagram",
          "title": "Post title",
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
          "posts": 5
        }
      }
    }
  }
}
```

### As HTML
```bash
curl -X GET "http://localhost:3001/api/reports/cmihrhzeb000lqewo8w6f03k0" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: text/html" > report.html && open report.html
```

**Response:** Professional HTML report document
- Gradient header with account info
- KPI cards with metrics
- Top performing posts table
- Platform breakdown table
- Print-ready styling

---

## Test Data

```bash
# Bob's token
BOB_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWlocjl6NWEwMDBicWV3bzVoMDM2OGw1IiwidGVuYW50SWQiOiJjbWlocjl6M2QwMDA5cWV3b2tkd3ZyYXFyIiwiZW1haWwiOiJib2JAZXhhbXBsZS5jb20iLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3NjQyNjc0NjksImV4cCI6MTc2NDM1Mzg2OX0.SR1aVf6_0BEReoWGBWwZFWLOZREd1PYQrAa9xzRTSSQ"

# Bob's account
ACCOUNT_ID="cmihray58000fqewon57ici1a"

# Report IDs
REPORT_1="cmihrhzeb000lqewo8w6f03k0"
REPORT_2="cmihrhmtb000jqewomax0of4g"
```

---

## Common Tasks

### List all reports for Bob
```bash
curl -X GET "http://localhost:3001/api/reports" \
  -H "Authorization: Bearer $BOB_TOKEN" | jq '.data'
```

### List only Bob's Instagram reports
```bash
curl -X GET "http://localhost:3001/api/reports?accountId=$ACCOUNT_ID" \
  -H "Authorization: Bearer $BOB_TOKEN" | jq '.data'
```

### Get first page (10 results)
```bash
curl -X GET "http://localhost:3001/api/reports?limit=10&offset=0" \
  -H "Authorization: Bearer $BOB_TOKEN" | jq '.'
```

### Get second page
```bash
curl -X GET "http://localhost:3001/api/reports?limit=10&offset=10" \
  -H "Authorization: Bearer $BOB_TOKEN" | jq '.'
```

### Get total count
```bash
curl -X GET "http://localhost:3001/api/reports" \
  -H "Authorization: Bearer $BOB_TOKEN" | jq '.pagination.total'
```

### View report as HTML in browser
```bash
open "http://localhost:3001/api/reports/$REPORT_1?Authorization=Bearer%20$BOB_TOKEN"
```

### Extract just the metrics
```bash
curl -X GET "http://localhost:3001/api/reports/$REPORT_1" \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -H "Accept: application/json" | jq '.report.metrics.summary'
```

---

## Error Codes

| Code | Error | Solution |
|------|-------|----------|
| 401 | Unauthorized | Add valid token: `-H "Authorization: Bearer $TOKEN"` |
| 403 | Forbidden | Report doesn't belong to your tenant |
| 404 | Not Found | Report ID doesn't exist |
| 500 | Server Error | Check server logs |

---

## Files Modified/Created

```
frontend/app/api/reports/
├── route.ts              ← NEW: GET /api/reports
├── run/
│   └── route.ts          (existing: POST /api/reports/run)
└── [id]/
    └── route.ts          ← NEW: GET /api/reports/[id]
```

