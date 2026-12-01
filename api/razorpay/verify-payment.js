/**
 * Vercel Serverless Function: POST /api/razorpay/verify-payment
 * Cryptographically verifies Razorpay Checkout payment signature via HMAC-SHA256.
 *
 * Required Vercel Environment Variables:
 * - RAZORPAY_KEY_SECRET
 */

import crypto from 'node:crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(503).json({
      verified: false,
      code: 'RAZORPAY_NOT_CONFIGURED',
      error: 'Server payment secret is not configured.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        verified: false,
        error: 'Missing Razorpay verification parameters.'
      });
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const receivedBuf = Buffer.from(String(razorpay_signature), 'utf8');

    const isValid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!isValid) {
      return res.status(400).json({
        verified: false,
        error: 'Payment signature verification failed.'
      });
    }

    return res.status(200).json({
      verified: true,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id
    });
  } catch (err) {
    console.error('[Razorpay verify-payment error]', err);
    return res.status(500).json({
      verified: false,
      error: 'Internal verification error.'
    });
  }
}
