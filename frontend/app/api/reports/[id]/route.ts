import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';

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

// Parse metrics JSON string safely
function parseMetrics(metricsString: string): any {
  try {
    return JSON.parse(metricsString);
  } catch {
    return {};
  }
}

// Generate HTML report from stored metrics
function generateHtmlFromMetrics(
  report: any,
  metrics: any,
  accountName: string
): string {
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

  const topPosts = metrics.top_posts || [];
  const summary = metrics.summary || {};
  const platformMetrics = metrics.metrics || {};

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${report.title}</title>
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
      <h1>${report.title}</h1>
      <p>Account: <strong>${accountName}</strong></p>
      <div class="date-range">
        ${formatDate(report.startDate)} - ${formatDate(report.endDate)}
      </div>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <h3>Total Followers</h3>
        <div class="value">${formatNumber(summary.totalFollowers || 0)}</div>
      </div>
      <div class="metric-card">
        <h3>Total Engagement</h3>
        <div class="value">${formatNumber(summary.totalEngagement || 0)}</div>
      </div>
      <div class="metric-card">
        <h3>Total Reach</h3>
        <div class="value">${formatNumber(summary.totalReach || 0)}</div>
      </div>
      <div class="metric-card">
        <h3>Growth Rate</h3>
        <div class="value">+${summary.growthRate || 0}%</div>
      </div>
    </div>

    ${
      topPosts.length > 0
        ? `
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
          ${topPosts
            .map(
              (post: any) => `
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
    `
        : ''
    }

    ${
      Object.keys(platformMetrics).length > 0
        ? `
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
          ${Object.entries(platformMetrics)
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
    `
        : ''
    }

    <div class="footer">
      <p>Report generated on ${formatDate(report.generatedAt)}</p>
      <p>Report ID: ${report.id}</p>
    </div>
  </div>
</body>
</html>`;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get and verify JWT token
    const payload = await getAuthenticatedPayload(request);

    if (!payload) {
      return NextResponse.json(
        { error: 'Unauthorized: No token provided' },
        { status: 401 }
      );
    }

    const reportId = params.id;

    // Fetch report
    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: {
        account: true,
        tenant: true,
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: 'Report not found' },
        { status: 404 }
      );
    }

    // Verify tenant ownership
    if (report.tenantId !== payload.tenantId) {
      return NextResponse.json(
        { error: 'Forbidden: You do not have access to this report' },
        { status: 403 }
      );
    }

    // Check if Accept header specifies HTML
    const acceptHeader = request.headers.get('Accept') || '';
    const wantsJson = acceptHeader.includes('application/json');
    const wantsHtml = acceptHeader.includes('text/html');

    // Parse stored metrics
    const metrics = parseMetrics(report.metrics);

    // If requesting HTML or browser default, return HTML
    if (wantsHtml || (!wantsJson && !acceptHeader.includes('application/json'))) {
      const html = generateHtmlFromMetrics(report, metrics, report.account?.accountName || 'Unknown');

      return new NextResponse(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    // Return JSON response
    return NextResponse.json(
      {
        success: true,
        report: {
          id: report.id,
          title: report.title,
          description: report.description,
          reportType: report.reportType,
          startDate: report.startDate.toISOString(),
          endDate: report.endDate.toISOString(),
          generatedAt: report.generatedAt.toISOString(),
          createdAt: report.createdAt.toISOString(),
          accountId: report.accountId,
          accountName: report.account?.accountName,
          platform: report.account?.platform,
          metrics: metrics,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to fetch report:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch report',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
