# Daily Social Reports API

## Authentication
All endpoints require either:
- `Authorization: Bearer <JWT_TOKEN>` header, or
- `authToken` cookie

## Endpoints

### 1. User Management

#### POST /api/auth/signup
Register a new user and create a tenant

**Request:**
```bash
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secure_password",
    "name": "John Doe",
    "companyName": "Acme Corp"
  }'
```

**Response (201):**
```json
{
  "success": true,
  "user": {
    "id": "...",
    "email": "user@example.com",
    "name": "John Doe",
    "tenantId": "..."
  },
  "token": "eyJhbGci..."
}
```

#### POST /api/auth/login
Authenticate and get JWT token

**Request:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "secure_password"
  }'
```

**Response (200):**
```json
{
  "success": true,
  "user": { "id": "...", "email": "...", "name": "..." },
  "token": "eyJhbGci..."
}
```

#### GET /api/auth/me
Get authenticated user profile

**Request:**
```bash
curl -X GET http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

**Response (200):**
```json
{
  "user": { "id": "...", "email": "...", "name": "..." },
  "tenant": { "id": "...", "name": "...", "slug": "..." },
  "subscription": { "plan": "starter", "status": "active" }
}
```

---

### 2. Account Management

#### GET /api/accounts
List all social media accounts for tenant

**Request:**
```bash
curl -X GET http://localhost:3001/api/accounts \
  -H "Authorization: Bearer $TOKEN"
```

**Response (200):**
```json
{
  "success": true,
  "accounts": [
    {
      "id": "...",
      "platform": "instagram",
      "accountName": "my_account",
      "accountId": "123456789",
      "isConnected": true,
      "createdAt": "2025-11-27T18:00:00Z"
    }
  ]
}
```

#### POST /api/accounts
Create a new social media account connection

**Request:**
```bash
curl -X POST http://localhost:3001/api/accounts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "platform": "instagram",
    "accountName": "my_account",
    "accountId": "123456789",
    "accessToken": "token...",
    "refreshToken": "refresh_token..."
  }'
```

**Response (201):**
```json
{
  "success": true,
  "account": {
    "id": "...",
    "platform": "instagram",
    "accountName": "my_account",
    "accountId": "123456789",
    "isConnected": true
  }
}
```

**Supported Platforms:** twitter, instagram, facebook, linkedin, tiktok

#### DELETE /api/accounts/[id]
Delete a social media account

**Request:**
```bash
curl -X DELETE http://localhost:3001/api/accounts/cmihray58000fqewon57ici1a \
  -H "Authorization: Bearer $TOKEN"
```

**Response (200):**
```json
{
  "success": true,
  "message": "Account deleted"
}
```

---

### 3. Report Generation & Retrieval

#### POST /api/reports/run
Generate a new report

**Request:**
```bash
curl -X POST http://localhost:3001/api/reports/run \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "accountId": "cmihray58000fqewon57ici1a",
    "reportType": "daily",
    "output": "json",
    "startDate": "2025-11-26T00:00:00Z",
    "endDate": "2025-11-27T00:00:00Z",
    "title": "Daily Report"
  }'
```

**Response (201) - JSON output:**
```json
{
  "success": true,
  "reportId": "...",
  "output": "json",
  "data": {
    "summary": {
      "totalFollowers": 15234,
      "totalEngagement": 2156,
      "totalReach": 45678,
      "growthRate": 12.5
    },
    "top_posts": [
      {
        "id": "post_1",
        "platform": "instagram",
        "title": "Post title",
        "likes": 456,
        "comments": 89,
        "engagement": 579
      }
    ]
  }
}
```

**Response (201) - HTML output:**
Returns professional HTML report (content-type: application/json with html field)

**Parameters:**
- `accountId` (required): ID of the social account
- `reportType` (optional): "daily", "weekly", "monthly", "custom" (default: "daily")
- `output` (optional): "json" or "html" (default: "json")
- `startDate` (optional): ISO date string
- `endDate` (optional): ISO date string
- `title` (optional): Custom report title

---

#### GET /api/reports
List all reports for tenant

**Request:**
```bash
curl -X GET "http://localhost:3001/api/reports?limit=50&offset=0&accountId=cmihray58000fqewon57ici1a" \
  -H "Authorization: Bearer $TOKEN"
```

**Response (200):**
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

**Query Parameters:**
- `accountId` (optional): Filter by account ID
- `limit` (optional): Number of results (max 100, default 50)
- `offset` (optional): Pagination offset (default 0)
- `sortBy` (optional): Field to sort by (default "createdAt")
- `order` (optional): "asc" or "desc" (default "desc")

---

#### GET /api/reports/[id]
Get a single report (HTML or JSON based on Accept header)

**Request - JSON:**
```bash
curl -X GET http://localhost:3001/api/reports/cmihrhzeb000lqewo8w6f03k0 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json"
```

**Response (200):**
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
    "metrics": { ... }
  }
}
```

**Request - HTML:**
```bash
curl -X GET http://localhost:3001/api/reports/cmihrhzeb000lqewo8w6f03k0 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: text/html"
```

**Response (200):** Professional HTML report document

**Content Negotiation:**
- If `Accept: application/json` → Returns JSON with metrics
- If `Accept: text/html` → Returns HTML document
- Default (browser): Returns HTML document

---

## Error Responses

### 401 Unauthorized
```json
{
  "error": "Unauthorized: No token provided"
}
```

### 403 Forbidden
```json
{
  "error": "Forbidden: You do not have access to this resource"
}
```

### 404 Not Found
```json
{
  "error": "Report not found"
}
```

### 400 Bad Request
```json
{
  "error": "Invalid request",
  "details": "Error message"
}
```

### 500 Internal Server Error
```json
{
  "error": "Failed to process request",
  "details": "Error message"
}
```

---

## Test Data

**Test User (Bob):**
- Email: bob@example.com
- Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbWlocjl6NWEwMDBicWV3bzVoMDM2OGw1IiwidGVuYW50SWQiOiJjbWlocjl6M2QwMDA5cWV3b2tkd3ZyYXFyIiwiZW1haWwiOiJib2JAZXhhbXBsZS5jb20iLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3NjQyNjc0NjksImV4cCI6MTc2NDM1Mzg2OX0.SR1aVf6_0BEReoWGBWwZFWLOZREd1PYQrAa9xzRTSSQ

**Test Account (Instagram):**
- Account ID: cmihray58000fqewon57ici1a
- Account Name: Bob Instagram
- Platform: instagram

**Test Reports:**
- Report 1: cmihrhzeb000lqewo8w6f03k0
- Report 2: cmihrhmtb000jqewomax0of4g

