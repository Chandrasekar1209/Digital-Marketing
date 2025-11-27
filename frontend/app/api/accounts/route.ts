'use server';

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/jwt';

interface CreateAccountRequest {
  provider: string;
  providerId: string;
  accountName: string;
  accessToken: string;
  refreshToken?: string;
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

    // Fetch all accounts for this tenant
    const accounts = await prisma.account.findMany({
      where: {
        tenantId: payload.tenantId,
      },
      select: {
        id: true,
        platform: true,
        accountName: true,
        accountId: true,
        isConnected: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(
      {
        success: true,
        accounts,
        total: accounts.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/accounts error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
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
    const body: CreateAccountRequest = await request.json();

    // Validate input
    if (!body.provider || !body.providerId || !body.accessToken || !body.accountName) {
      return NextResponse.json(
        {
          error: 'Missing required fields: provider, providerId, accountName, accessToken',
        },
        { status: 400 }
      );
    }

    // Validate provider
    const validProviders = [
      'twitter',
      'instagram',
      'facebook',
      'linkedin',
      'tiktok',
    ];
    if (!validProviders.includes(body.provider.toLowerCase())) {
      return NextResponse.json(
        {
          error: `Invalid provider. Supported providers: ${validProviders.join(', ')}`,
        },
        { status: 400 }
      );
    }

    // Check if account already exists for this tenant/platform/providerId
    const existingAccount = await prisma.account.findUnique({
      where: {
        tenantId_platform_accountId: {
          tenantId: payload.tenantId,
          platform: body.provider.toLowerCase(),
          accountId: body.providerId,
        },
      },
    });

    if (existingAccount) {
      return NextResponse.json(
        { error: 'This social media account is already connected' },
        { status: 409 }
      );
    }

    // TODO: Encrypt accessToken and refreshToken before saving to database
    // Consider using a library like tweetnacl or libsodium for encryption
    // Store encrypted tokens with IV/nonce for decryption

    // Create account record
    const account = await prisma.account.create({
      data: {
        platform: body.provider.toLowerCase(),
        accountName: body.accountName,
        accountId: body.providerId,
        accessToken: body.accessToken, // TODO: Encrypt before saving
        refreshToken: body.refreshToken || null, // TODO: Encrypt before saving
        tenantId: payload.tenantId,
        isConnected: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        account: {
          id: account.id,
          platform: account.platform,
          accountName: account.accountName,
          isConnected: account.isConnected,
          createdAt: account.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/accounts error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
