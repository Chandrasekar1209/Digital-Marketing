'use server';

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

export async function DELETE(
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

    const accountId = params.id;

    // Validate account ID format
    if (!accountId || typeof accountId !== 'string' || accountId.trim() === '') {
      return NextResponse.json(
        { error: 'Invalid account ID' },
        { status: 400 }
      );
    }

    // Find the account
    const account = await prisma.account.findUnique({
      where: { id: accountId },
    });

    // Check if account exists
    if (!account) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      );
    }

    // Verify that the authenticated user's tenant owns this account
    if (account.tenantId !== payload.tenantId) {
      return NextResponse.json(
        { error: 'Forbidden: You do not have permission to delete this account' },
        { status: 403 }
      );
    }

    // Delete the account (cascades to reports)
    await prisma.account.delete({
      where: { id: accountId },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Account deleted successfully',
        accountId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('DELETE /api/accounts/[id] error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
