/**
 * Vercel Serverless Function: POST /api/razorpay/create-order
 * Creates an official Razorpay Order using server-side credentials.
 *
 * Required Vercel Environment Variables:
 * - RAZORPAY_KEY_ID      (e.g. rzp_test_... or rzp_live_...)
 * - RAZORPAY_KEY_SECRET  (Keep strictly on server / Vercel Env Vars)
 */

const ALLOWED_CURRENCIES = new Set(['INR', 'USD', 'EUR', 'GBP']);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(503).json({
      code: 'RAZORPAY_NOT_CONFIGURED',
      error: 'Razorpay API keys (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured in environment variables.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const amount = Math.round(Number(body.amount));
    const currency = String(body.currency || 'INR').toUpperCase().trim();
    const receipt = String(body.receipt || `KF_${Date.now()}`).slice(0, 40);
    const notes = body.notes && typeof body.notes === 'object' ? body.notes : {};

    if (!Number.isFinite(amount) || amount < 100) {
      return res.status(400).json({
        code: 'INVALID_AMOUNT',
        error: 'Order amount must be at least 100 subunits (₹1.00 / $1.00).'
      });
    }

    if (!ALLOWED_CURRENCIES.has(currency)) {
      return res.status(400).json({
        code: 'UNSUPPORTED_CURRENCY',
        error: `Unsupported currency: ${currency}`
      });
    }

    const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');

    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount,
        currency,
        receipt,
        payment_capture: 1,
        notes: {
          atelier: 'Knots & Facets',
          ...notes
        }
      })
    });

    const data = await rzpResponse.json();

    if (!rzpResponse.ok) {
      return res.status(rzpResponse.status).json({
        code: 'RAZORPAY_ORDER_FAILED',
        error: data?.error?.description || 'Failed to create Razorpay order.'
      });
    }

    return res.status(200).json({
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      keyId
    });
  } catch (err) {
    console.error('[Razorpay create-order error]', err);
    return res.status(500).json({
      code: 'INTERNAL_ERROR',
      error: 'Unable to initialize Razorpay payment session.'
    });
  }
}
