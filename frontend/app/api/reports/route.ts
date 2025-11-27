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

export async function GET(request: NextRequest) {
  try {
    // Get and verify JWT token
    const payload = await getAuthenticatedPayload(request);

    if (!payload) {
      return NextResponse.json(
        { error: 'Unauthorized: No token provided' },
        { status: 401 }
      );
    }

    // Get query parameters for filtering and pagination
    const searchParams = request.nextUrl.searchParams;
    const accountId = searchParams.get('accountId');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('order') || 'desc';

    // Build where clause
    const where: any = {
      tenantId: payload.tenantId,
    };

    if (accountId) {
      where.accountId = accountId;
    }

    // Validate sort order
    const order: 'asc' | 'desc' = sortOrder === 'asc' ? 'asc' : 'desc';

    // Fetch reports with pagination
    const reports = await prisma.report.findMany({
      where,
      select: {
        id: true,
        title: true,
        reportType: true,
        startDate: true,
        endDate: true,
        generatedAt: true,
        createdAt: true,
        accountId: true,
        account: {
          select: {
            accountName: true,
            platform: true,
          },
        },
      },
      orderBy: {
        [sortBy]: order,
      },
      take: limit,
      skip: offset,
    });

    // Get total count for pagination metadata
    const total = await prisma.report.count({
      where,
    });

    // Format response
    const formattedReports = reports.map((report) => ({
      id: report.id,
      title: report.title,
      reportType: report.reportType,
      startDate: report.startDate.toISOString(),
      endDate: report.endDate.toISOString(),
      generatedAt: report.generatedAt.toISOString(),
      createdAt: report.createdAt.toISOString(),
      accountId: report.accountId,
      accountName: report.account?.accountName || 'Unknown',
      platform: report.account?.platform || 'unknown',
      status: 'completed',
      htmlUrl: `/api/reports/${report.id}`,
      pdfUrl: null, // TODO: Add PDF generation and storage
    }));

    return NextResponse.json(
      {
        success: true,
        data: formattedReports,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to fetch reports:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch reports',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
