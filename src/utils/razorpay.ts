import { CurrencyCode } from '../types';
import { CURRENCIES } from '../data/catalog';

export interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

export interface RazorpayFailureResponse {
  error: {
    code: string;
    description: string;
    source: string;
    step: string;
    reason: string;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, callback: (resp: RazorpayFailureResponse) => void) => void;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  order_id?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
    backdrop_color?: string;
  };
  modal?: {
    ondismiss?: () => void;
    escape?: boolean;
    confirm_close?: boolean;
  };
  handler: (response: RazorpaySuccessResponse) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

let razorpayScriptPromise: Promise<boolean> | null = null;

/**
 * Lazily loads the official Razorpay Checkout SDK script once.
 */
export const loadRazorpayScript = (): Promise<boolean> => {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise(resolve => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => {
        razorpayScriptPromise = null;
        resolve(false);
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
};

export interface InitiateRazorpayParams {
  atelierOrderId: string;
  totalUSD: number;
  currency: CurrencyCode;
  customerName: string;
  email: string;
  phone: string;
  description: string;
  notes?: Record<string, string>;
  onModalOpened?: () => void;
  onVerifying?: () => void;
}

export interface RazorpayVerifiedResult {
  paymentId: string;
  razorpayOrderId: string;
  verified: boolean;
  currency: CurrencyCode;
  chargedSubunits: number;
}

/**
 * Full Razorpay payment lifecycle:
 * 1. Loads Razorpay Checkout SDK
 * 2. Creates an official order on `/api/razorpay/create-order`
 * 3. Opens Razorpay Checkout modal with customer prefill
 * 4. Verifies HMAC signature via `/api/razorpay/verify-payment`
 */
export const initiateRazorpayPayment = async (
  params: InitiateRazorpayParams
): Promise<RazorpayVerifiedResult> => {
  const sdkReady = await loadRazorpayScript();
  if (!sdkReady || !window.Razorpay) {
    throw new Error('Unable to load Razorpay Checkout. Please check your internet connection or disable ad-blockers.');
  }

  const currencyConf = CURRENCIES[params.currency] || CURRENCIES.INR;
  const displayUnits = Math.round(params.totalUSD * currencyConf.rate);
  const amountSubunits = Math.max(100, displayUnits * 100);

  let keyId: string | undefined;
  let rzpOrderId: string | undefined;
  let serverAmount = amountSubunits;
  let serverCurrency: string = params.currency;

  // Step 1: Attempt server-side Razorpay Order creation
  const createResp = await fetch('/api/razorpay/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: amountSubunits,
      currency: params.currency,
      receipt: params.atelierOrderId,
      notes: {
        atelierOrderId: params.atelierOrderId,
        customerName: params.customerName,
        email: params.email,
        ...params.notes
      }
    })
  });

  const contentType = createResp.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const createData = isJson ? await createResp.json() : null;

  if (createResp.ok && createData?.orderId && createData?.keyId) {
    keyId = createData.keyId;
    rzpOrderId = createData.orderId;
    serverAmount = createData.amount ?? amountSubunits;
    serverCurrency = createData.currency ?? params.currency;
  } else if (createResp.status === 404 && import.meta.env.VITE_RAZORPAY_KEY_ID) {
    // Fallback for local `vite` dev server where Vercel `/api/*` routes are not mounted
    keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
  } else if (createData?.code === 'RAZORPAY_NOT_CONFIGURED') {
    if (import.meta.env.VITE_RAZORPAY_KEY_ID) {
      keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
    } else {
      const err = new Error(
        'Razorpay gateway keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel Environment Variables, or select Pay on Delivery.'
      );
      (err as Error & { code?: string }).code = 'RAZORPAY_NOT_CONFIGURED';
      throw err;
    }
  } else {
    throw new Error(createData?.error || 'Could not initialize Razorpay checkout session.');
  }

  if (!keyId) {
    throw new Error('Missing Razorpay Key ID.');
  }

  // Step 2: Open Razorpay Checkout Modal and await completion
  return new Promise<RazorpayVerifiedResult>((resolve, reject) => {
    const cleanPhone = (params.phone || '').replace(/[^\d+]/g, '');

    const options: RazorpayOptions = {
      key: keyId!,
      amount: serverAmount,
      currency: serverCurrency,
      name: 'Knots & Facets',
      description: params.description.slice(0, 255),
      image: `${window.location.origin}/images/logo-mark.png`,
      ...(rzpOrderId ? { order_id: rzpOrderId } : {}),
      prefill: {
        name: params.customerName,
        email: params.email,
        contact: cleanPhone
      },
      notes: {
        atelier_order_id: params.atelierOrderId,
        ...(params.notes || {})
      },
      theme: {
        color: '#9B7765',
        backdrop_color: '#29231F'
      },
      modal: {
        escape: true,
        confirm_close: true,
        ondismiss: () => {
          const cancelErr = new Error('PAYMENT_CANCELLED');
          (cancelErr as Error & { code?: string }).code = 'PAYMENT_CANCELLED';
          reject(cancelErr);
        }
      },
      handler: async (response: RazorpaySuccessResponse) => {
        try {
          params.onVerifying?.();

          // Step 3: Verify HMAC-SHA256 signature on backend when order_id was issued
          if (response.razorpay_order_id && response.razorpay_signature) {
            const verifyResp = await fetch('/api/razorpay/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            });

            const verifyData = await verifyResp.json().catch(() => ({}));
            if (!verifyResp.ok || !verifyData?.verified) {
              reject(new Error(verifyData?.error || 'Payment signature verification failed.'));
              return;
            }
          }

          resolve({
            paymentId: response.razorpay_payment_id,
            razorpayOrderId: response.razorpay_order_id || rzpOrderId || 'STANDARD_CHECKOUT',
            verified: true,
            currency: params.currency,
            chargedSubunits: serverAmount
          });
        } catch (verifyErr) {
          reject(
            verifyErr instanceof Error
              ? verifyErr
              : new Error('Payment verification failed. Please contact the studio.')
          );
        }
      }
    };

    const rzp = new window.Razorpay!(options);

    rzp.on('payment.failed', (failureResp: RazorpayFailureResponse) => {
      const desc =
        failureResp?.error?.description ||
        'Payment could not be completed. Please try another method or retry.';
      const failErr = new Error(desc);
      (failErr as Error & { code?: string }).code = 'PAYMENT_FAILED';
      reject(failErr);
    });

    params.onModalOpened?.();
    rzp.open();
  });
};
