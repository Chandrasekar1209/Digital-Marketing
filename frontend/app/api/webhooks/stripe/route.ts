import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '@/lib/prisma';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-11-17.clover',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('stripe-signature') || '';

    if (!webhookSecret) {
      console.error('STRIPE_WEBHOOK_SECRET not configured');
      return NextResponse.json(
        { error: 'Webhook not configured' },
        { status: 500 }
      );
    }

    // Verify webhook signature
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionEvent(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      {
        error: 'Webhook processing failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  console.log('Checkout session completed:', session.id);

  const tenantId = session.metadata?.tenantId;
  if (!tenantId) {
    console.error('No tenantId in session metadata');
    return;
  }

  // Session completed, can fulfill order or update subscription status
  console.log(`Fulfilling order for tenant: ${tenantId}`);
}

async function handleSubscriptionEvent(subscription: Stripe.Subscription) {
  console.log('Subscription event:', subscription.id);

  const tenantId = subscription.metadata?.tenantId;
  if (!tenantId) {
    console.error('No tenantId in subscription metadata');
    return;
  }

  // Extract subscription details
  const plan = subscription.items.data[0]?.price.nickname || 'unknown';
  const status = subscription.status;
  const sub = subscription as any;
  const currentPeriodStart = new Date((sub.current_period_start ?? 0) * 1000);
  const currentPeriodEnd = new Date((sub.current_period_end ?? 0) * 1000);

  // Update subscription in database
  await prisma.subscription.upsert({
    where: { tenantId },
    update: {
      plan,
      status,
      currentPeriodStart,
      currentPeriodEnd,
    },
    create: {
      tenantId,
      plan,
      status,
      amount: subscription.items.data[0]?.price.unit_amount || 0,
      currency: subscription.currency,
      billingCycle: subscription.items.data[0]?.price.recurring?.interval || 'month',
      currentPeriodStart,
      currentPeriodEnd,
    },
  });

  console.log(`Updated subscription for tenant ${tenantId}:`, { plan, status });
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  console.log('Subscription deleted:', subscription.id);

  const tenantId = subscription.metadata?.tenantId;
  if (!tenantId) {
    console.error('No tenantId in subscription metadata');
    return;
  }

  // Mark subscription as cancelled
  await prisma.subscription.update({
    where: { tenantId },
    data: {
      status: 'cancelled',
      cancelledAt: new Date(),
    },
  });

  console.log(`Cancelled subscription for tenant ${tenantId}`);
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  console.log('Invoice payment succeeded:', invoice.id);

  const tenantId = invoice.metadata?.tenantId;
  if (!tenantId) {
    console.log('No tenantId in invoice metadata, skipping');
    return;
  }

  // Mark subscription as active
  await prisma.subscription.update({
    where: { tenantId },
    data: { status: 'active' },
  });

  console.log(`Payment succeeded for tenant ${tenantId}`);
}

async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  console.log('Invoice payment failed:', invoice.id);

  const tenantId = invoice.metadata?.tenantId;
  if (!tenantId) {
    console.log('No tenantId in invoice metadata, skipping');
    return;
  }

  // Mark subscription as past_due
  await prisma.subscription.update({
    where: { tenantId },
    data: { status: 'past_due' },
  });

  console.log(`Payment failed for tenant ${tenantId}`);
}
