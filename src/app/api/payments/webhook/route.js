import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { verifyWebhookSignature } from '@/lib/razorpay';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const signature = request.headers.get('x-razorpay-signature');
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  let rawBody;
  try {
    rawBody = await request.text();
  } catch (err) {
    return NextResponse.json({ error: 'Could not read request body.' }, { status: 400 });
  }

  // 1. Verify webhook signature if secret is configured
  if (webhookSecret) {
    if (!signature) {
      return NextResponse.json({ error: 'Missing x-razorpay-signature header.' }, { status: 400 });
    }

    const isValid = verifyWebhookSignature(rawBody, signature, webhookSecret);
    if (!isValid) {
      console.error('[payments/webhook] Invalid webhook signature from Razorpay.');
      return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
    }
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const eventType = event.event;
  const payload = event.payload;
  const supabase = getSupabaseServerClient();

  console.log(`[payments/webhook] Received event: ${eventType}`);

  if (!supabase) {
    return NextResponse.json({ received: true, note: 'Supabase not configured' });
  }

  try {
    switch (eventType) {
      case 'payment.captured': {
        const paymentEntity = payload?.payment?.entity;
        if (paymentEntity) {
          const orderId = paymentEntity.order_id;
          const paymentId = paymentEntity.id;
          const amount = paymentEntity.amount / 100;

          await supabase
            .from('payments')
            .update({
              razorpay_payment_id: paymentId,
              status: 'paid',
              updated_at: new Date().toISOString(),
            })
            .eq('razorpay_order_id', orderId);

          await supabase
            .from('event_reservations')
            .update({
              payment_status: 'paid',
              amount_paid: amount,
            })
            .eq('order_id', orderId);
        }
        break;
      }

      case 'payment.failed': {
        const paymentEntity = payload?.payment?.entity;
        if (paymentEntity) {
          const orderId = paymentEntity.order_id;
          const paymentId = paymentEntity.id;

          await supabase
            .from('payments')
            .update({
              razorpay_payment_id: paymentId,
              status: 'failed',
              updated_at: new Date().toISOString(),
            })
            .eq('razorpay_order_id', orderId);

          await supabase
            .from('event_reservations')
            .update({
              payment_status: 'failed',
            })
            .eq('order_id', orderId);
        }
        break;
      }

      case 'refund.processed': {
        const refundEntity = payload?.refund?.entity;
        const paymentId = refundEntity?.payment_id;

        if (paymentId) {
          await supabase
            .from('payments')
            .update({
              status: 'refunded',
              updated_at: new Date().toISOString(),
            })
            .eq('razorpay_payment_id', paymentId);

          await supabase
            .from('event_reservations')
            .update({
              payment_status: 'refunded',
              status: 'cancelled',
            })
            .eq('payment_id', paymentId);
        }
        break;
      }

      default:
        // Other events ignored but acknowledged
        break;
    }
  } catch (err) {
    console.error('[payments/webhook] Error processing webhook event:', err);
  }

  return NextResponse.json({ received: true });
}
