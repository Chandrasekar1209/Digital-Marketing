import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { verifyToken } from '@/lib/jwt';
import { prisma } from '@/lib/prisma';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-11-17.clover',
});

interface CheckoutRequest {
  priceId: string;
  billingCycle?: 'monthly' | 'yearly';
  successUrl?: string;
  cancelUrl?: string;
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
    const body: CheckoutRequest = await request.json();

    if (!body.priceId) {
      return NextResponse.json(
        { error: 'priceId is required' },
        { status: 400 }
      );
    }

    // Get tenant from database
    const tenant = await prisma.tenant.findUnique({
      where: { id: payload.tenantId },
      include: {
        subscriptions: true,
      },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Tenant not found' },
        { status: 404 }
      );
    }

    // Get the origin for success/cancel URLs
    const origin = request.headers.get('origin') || 'http://localhost:3001';
    const successUrl = body.successUrl || `${origin}/billing/success`;
    const cancelUrl = body.cancelUrl || `${origin}/billing`;

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: body.priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: payload.email,
      metadata: {
        tenantId: payload.tenantId,
        tenantName: tenant.name,
        billingCycle: body.billingCycle || 'monthly',
      },
      // Allow promotion codes
      allow_promotion_codes: true,
    });

    // Return session URL
    return NextResponse.json(
      {
        success: true,
        sessionId: session.id,
        url: session.url,
        metadata: {
          tenantId: payload.tenantId,
          tenantName: tenant.name,
          billingCycle: body.billingCycle || 'monthly',
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to create checkout session:', error);

    // Handle Stripe-specific errors
    if (error instanceof Stripe.errors.StripeError) {
      return NextResponse.json(
        {
          error: 'Stripe error',
          details: error.message,
          code: error.code,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: 'Failed to create checkout session',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
