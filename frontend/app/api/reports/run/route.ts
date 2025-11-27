import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';

interface GenerateReportRequest {
  accountId: string;
  reportType?: string; // daily, weekly, monthly, custom
  output?: string; // json, html
  startDate?: string;
  endDate?: string;
  title?: string;
}

// Helper function to extract and verify token
async function getAuthenticatedPayload(request: NextRequest) {
  let token = null;

  const cookieToken = request.cookies.get('authToken')?.value;
  if (cookieToken) {
    token = cookieToken;
  }

  const authHeader = request.headers.get('Authorization');
  if (!token && authHeader?.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  }

  if (!token) {
    return null;
  }

  return verifyToken(token);
}

// Generate realistic mock report data
function generateMockReportData() {
  return {
    summary: {
      totalFollowers: 15234,
      totalEngagement: 2156,
      totalReach: 45678,
      totalImpressions: 89234,
      topPlatform: 'instagram',
      growthRate: 12.5,
    },
    metrics: {
      instagram: {
        followers: 8234,
        engagement: 1234,
        reach: 28567,
        impressions: 52340,
        posts: 5,
        likes: 856,
        comments: 234,
        shares: 145,
      },
      facebook: {
        followers: 5123,
        engagement: 645,
        reach: 15234,
        impressions: 32145,
        posts: 3,
        likes: 423,
        comments: 89,
        shares: 65,
      },
      youtube: {
        followers: 1877,
        engagement: 277,
        reach: 1877,
        impressions: 4749,
        posts: 2,
        likes: 145,
        comments: 45,
        shares: 10,
      },
    },
    top_posts: [
      {
        id: 'post_1',
        platform: 'instagram',
        title: 'Exclusive behind-the-scenes content from our latest project',
        likes: 456,
        comments: 89,
        shares: 34,
        engagement: 579,
      },
      {
        id: 'post_2',
        platform: 'facebook',
        title: 'Join us for a live Q&A session next Tuesday at 3 PM',
        likes: 234,
        comments: 67,
        shares: 45,
        engagement: 346,
      },
      {
        id: 'post_3',
        platform: 'instagram',
        title: 'New product launch announcement with special early-bird pricing',
        likes: 367,
        comments: 56,
        shares: 23,
        engagement: 446,
      },
      {
        id: 'post_4',
        platform: 'youtube',
        title: 'How to Maximize Your Social Media Presence - Full Tutorial',
        likes: 145,
        comments: 45,
        shares: 10,
        engagement: 200,
      },
    ],
    raw: {
      timestamp: new Date().toISOString(),
      version: '1.0',
      dataSource: 'social_analytics_api',
    },
  };
}

// Generate HTML report from data
interface HtmlReportData {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  accountName: string;
  generatedAt: string;
  metrics: Record<string, any>;
  topPosts: Array<any>;
  summary: Record<string, any>;
}

function generateHtmlReport(data: HtmlReportData): string {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.title}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
      line-height: 1.6;
      color: #333;
      background: #f5f5f5;
    }
    .container {
      max-width: 900px;
      margin: 0 auto;
      background: white;
      padding: 40px;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px;
      border-radius: 8px;
      margin-bottom: 40px;
      text-align: center;
    }
    .header h1 {
      font-size: 32px;
      margin-bottom: 10px;
    }
    .header p {
      font-size: 16px;
      opacity: 0.95;
    }
    .date-range {
      margin: 10px 0;
      font-size: 14px;
      opacity: 0.9;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }
    .metric-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 8px;
      text-align: center;
    }
    .metric-card h3 {
      font-size: 14px;
      opacity: 0.9;
      margin-bottom: 10px;
      text-transform: uppercase;
    }
    .metric-card .value {
      font-size: 28px;
      font-weight: bold;
    }
    .section {
      margin-bottom: 40px;
    }
    .section h2 {
      font-size: 24px;
      margin-bottom: 20px;
      border-bottom: 2px solid #667eea;
      padding-bottom: 10px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th {
      background: #f0f0f0;
      padding: 12px;
      text-align: left;
      font-weight: 600;
      border-bottom: 2px solid #ddd;
    }
    td {
      padding: 12px;
      border-bottom: 1px solid #eee;
    }
    tr:hover {
      background: #f9f9f9;
    }
    .footer {
      text-align: center;
      color: #999;
      font-size: 12px;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #eee;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${data.title}</h1>
      <p>Account: <strong>${data.accountName}</strong></p>
      <div class="date-range">
        ${formatDate(data.startDate)} - ${formatDate(data.endDate)}
      </div>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <h3>Total Followers</h3>
        <div class="value">${formatNumber(data.summary.totalFollowers)}</div>
      </div>
      <div class="metric-card">
        <h3>Total Engagement</h3>
        <div class="value">${formatNumber(data.summary.totalEngagement)}</div>
      </div>
      <div class="metric-card">
        <h3>Total Reach</h3>
        <div class="value">${formatNumber(data.summary.totalReach)}</div>
      </div>
      <div class="metric-card">
        <h3>Growth Rate</h3>
        <div class="value">+${data.summary.growthRate}%</div>
      </div>
    </div>

    <div class="section">
      <h2>Top Performing Posts</h2>
      <table>
        <thead>
          <tr>
            <th>Platform</th>
            <th>Title</th>
            <th>Likes</th>
            <th>Comments</th>
            <th>Shares</th>
            <th>Total Engagement</th>
          </tr>
        </thead>
        <tbody>
          ${data.topPosts
            .map(
              (post) => `
          <tr>
            <td><strong>${post.platform}</strong></td>
            <td>${post.title}</td>
            <td>${formatNumber(post.likes)}</td>
            <td>${formatNumber(post.comments)}</td>
            <td>${formatNumber(post.shares)}</td>
            <td>${formatNumber(post.engagement)}</td>
          </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <div class="section">
      <h2>Platform Breakdown</h2>
      <table>
        <thead>
          <tr>
            <th>Platform</th>
            <th>Followers</th>
            <th>Engagement</th>
            <th>Reach</th>
            <th>Impressions</th>
            <th>Posts</th>
          </tr>
        </thead>
        <tbody>
          ${Object.entries(data.metrics)
            .map(
              ([platform, stats]: [string, any]) => `
          <tr>
            <td><strong>${platform.charAt(0).toUpperCase() + platform.slice(1)}</strong></td>
            <td>${formatNumber(stats.followers)}</td>
            <td>${formatNumber(stats.engagement)}</td>
            <td>${formatNumber(stats.reach)}</td>
            <td>${formatNumber(stats.impressions)}</td>
            <td>${stats.posts}</td>
          </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <div class="footer">
      <p>Report generated on ${formatDate(data.generatedAt)}</p>
      <p>Report ID: ${data.id}</p>
    </div>
  </div>
</body>
</html>`;
}

export async function POST(request: NextRequest) {
  try {
    // Get and verify JWT token
    const payload = await getAuthenticatedPayload(request);

    if (!payload) {
      return NextResponse.json(
        { error: 'Unauthorized: No token provided' },
        { status: 401 }
      );
    }

    // Parse request body
    const body: GenerateReportRequest = await request.json();

    // Validate input
    if (!body.accountId) {
      return NextResponse.json(
        { error: 'Missing required field: accountId' },
        { status: 400 }
      );
    }

    const reportType = body.reportType || 'daily';
    const output = body.output || 'json';
    const now = new Date();
    const startDate = body.startDate
      ? new Date(body.startDate)
      : new Date(now.getTime() - 24 * 60 * 60 * 1000); // Default: last 24 hours
    const endDate = body.endDate ? new Date(body.endDate) : now;

    // Find the account
    const account = await prisma.account.findUnique({
      where: { id: body.accountId },
      include: {
        tenant: true,
      },
    });

    // Check if account exists and belongs to user's tenant
    if (!account) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      );
    }

    if (account.tenantId !== payload.tenantId) {
      return NextResponse.json(
        {
          error: 'Forbidden: You do not have permission to generate reports for this account',
        },
        { status: 403 }
      );
    }

    // Generate mock report data
    const reportData = generateMockReportData();
    const metricsString = JSON.stringify(reportData.metrics);

    // Create report record in database
    const report = await prisma.report.create({
      data: {
        title: body.title || `${reportType} Report - ${account.accountName}`,
        description: `Generated report for ${account.accountName} (${account.platform})`,
        reportType,
        startDate,
        endDate,
        metrics: metricsString,
        tenantId: payload.tenantId,
        accountId: body.accountId,
        generatedAt: now,
      },
    });

    // Prepare response based on output format
    if (output === 'html') {
      // Generate HTML report directly
      const htmlString = generateHtmlReport({
        id: report.id,
        title: report.title,
        startDate: report.startDate.toISOString(),
        endDate: report.endDate.toISOString(),
        accountName: account.accountName,
        generatedAt: report.generatedAt.toISOString(),
        metrics: reportData.metrics,
        topPosts: reportData.top_posts,
        summary: reportData.summary,
      });

      return NextResponse.json(
        {
          success: true,
          reportId: report.id,
          output: 'html',
          html: htmlString,
        },
        { status: 201 }
      );
    }

    // Default: return JSON
    return NextResponse.json(
      {
        success: true,
        reportId: report.id,
        output: 'json',
        data: {
          summary: reportData.summary,
          top_posts: reportData.top_posts,
          raw: reportData.raw,
          metadata: {
            accountId: account.id,
            accountName: account.accountName,
            platform: account.platform,
            reportType,
            period: {
              start: startDate.toISOString(),
              end: endDate.toISOString(),
            },
          },
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/reports/run error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
