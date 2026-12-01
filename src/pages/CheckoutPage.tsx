import React, { useState, useMemo } from 'react';
import { PageId, CartItem } from '../types';
import { useCart } from '../context/CartContext';
import { CATALOG } from '../data/catalog';
import { OrderDirectLinkCard } from '../components/OrderDirectLinkCard';
import { DeliveryDateChecker } from '../components/DeliveryDateChecker';
import { calculateDeliveryEstimate } from '../utils/deliveryEstimator';
import { syncOrderToGoogleSheet } from '../utils/googleSheetsSync';
import { initiateRazorpayPayment } from '../utils/razorpay';
import {
  ShieldCheck,
  Lock,
  CreditCard,
  Smartphone,
  Landmark,
  Wallet,
  Truck,
  Gift,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Sparkles,
  Tag,
  Printer,
  Copy,
  Check,
  Trash2,
  Plus,
  Minus,
  Package
} from 'lucide-react';

interface CheckoutPageProps {
  setActivePage: (page: PageId) => void;
}

type PaymentMethodId = 'razorpay' | 'cod';
type ShippingMethodId = 'standard' | 'express';

interface ConfirmedOrder {
  orderId: string;
  txnId: string;
  date: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  paymentMethodLabel: string;
  shippingMethodLabel: string;
  items: CartItem[];
  subtotalUSD: number;
  discountUSD: number;
  shippingUSD: number;
  giftWrapUSD: number;
  totalUSD: number;
  giftNote?: string;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ setActivePage }) => {
  const {
    cart,
    subtotalUSD,
    activeCurrency,
    formatPrice,
    updateQty,
    removeFromCart,
    addToCart,
    clearCart,
    saveOrder,
    openOrders,
    showToast
  } = useCart();

  // Shipping & Contact State
  const [contact, setContact] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India'
  });

  // Delivery & Packaging Options
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>('standard');
  const [heirloomBox, setHeirloomBox] = useState(false);
  const [giftNote, setGiftNote] = useState('');

  // Promo Code Engine
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; pct: number; freeShip?: boolean } | null>(null);

  // Payment Gateway State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('razorpay');
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Gateway Processing & Order Confirmation State
  const [gatewayStage, setGatewayStage] = useState<0 | 1 | 2 | 3>(0);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);
  const [copiedOrder, setCopiedOrder] = useState(false);

  // Promo Code Application
  const applyPromoCode = (codeRaw?: string) => {
    const code = (codeRaw ?? promoInput).trim().toUpperCase();
    if (!code) return;
    if (code === 'KNOTS10') {
      setAppliedPromo({ code: 'KNOTS10', pct: 10 });
      setPromoInput('KNOTS10');
      showToast('🎉 Promo KNOTS10 applied — 10% OFF your order!', '🏷️');
    } else if (code === 'ATELIER15') {
      setAppliedPromo({ code: 'ATELIER15', pct: 15 });
      setPromoInput('ATELIER15');
      showToast('✨ Promo ATELIER15 applied — 15% VIP Collector Discount!', '💎');
    } else if (code === 'FREESHIP') {
      setAppliedPromo({ code: 'FREESHIP', pct: 0, freeShip: true });
      setPromoInput('FREESHIP');
      showToast('🚚 Promo FREESHIP applied — Complimentary Express Courier!', '📦');
    } else {
      showToast('Invalid promo code. Try KNOTS10 or ATELIER15.', '⚠️');
    }
  };

  // Financial Calculations
  const isFreeThresholdMet = subtotalUSD >= 80;
  const discountUSD = appliedPromo ? Math.round((subtotalUSD * appliedPromo.pct) / 100) : 0;
  const shippingUSD = useMemo(() => {
    if (appliedPromo?.freeShip) return 0;
    if (shippingMethod === 'standard') return isFreeThresholdMet ? 0 : 8;
    return 18;
  }, [shippingMethod, isFreeThresholdMet, appliedPromo]);

  const giftWrapUSD = heirloomBox ? (isFreeThresholdMet ? 0 : 6) : 0;
  const codFeeUSD = paymentMethod === 'cod' ? 3 : 0;
  const totalUSD = Math.max(0, subtotalUSD - discountUSD + shippingUSD + giftWrapUSD + codFeeUSD);

  // Persist confirmed order & sync to Google Sheets
  const finalizeOrder = (orderId: string, txnId: string, paymentMethodLabel: string) => {
    const orderSnapshot: ConfirmedOrder = {
      orderId,
      txnId,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      customerName: contact.fullName || 'Valued Collector',
      email: contact.email || 'collector@knotsandfacets.com',
      phone: contact.phone || '+91 98765 43210',
      address: `${contact.address}${contact.apartment ? ', ' + contact.apartment : ''}`,
      city: contact.city,
      state: contact.state,
      postalCode: contact.postalCode,
      country: contact.country,
      paymentMethodLabel,
      shippingMethodLabel:
        shippingMethod === 'express'
          ? 'Priority Express Air Courier (2–3 Business Days)'
          : 'Standard Tracked Atelier Post (5–7 Business Days)',
      items: [...cart],
      subtotalUSD,
      discountUSD,
      shippingUSD,
      giftWrapUSD: giftWrapUSD + codFeeUSD,
      totalUSD,
      giftNote: giftNote.trim() || undefined
    };

    setConfirmedOrder(orderSnapshot);
    saveOrder(orderSnapshot);
    // Asynchronously sync the order details to Google Sheets (Admin View)
    syncOrderToGoogleSheet(orderSnapshot);
    setGatewayStage(0);
    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`🎉 Order #${orderSnapshot.orderId} confirmed!`, '✨');
  };

  // Handle Payment Gateway Submission (Razorpay or COD)
  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError(null);

    if (cart.length === 0) {
      showToast('Your bag is empty. Add a handcrafted piece first!', '🛍️');
      return;
    }

    const randomOrderNum = Math.floor(100000 + Math.random() * 900000);
    const atelierOrderId = `KF-2026-${randomOrderNum}`;

    if (paymentMethod === 'cod') {
      setGatewayStage(1);
      setTimeout(() => setGatewayStage(2), 550);
      setTimeout(() => setGatewayStage(3), 1100);
      setTimeout(() => {
        finalizeOrder(atelierOrderId, `COD_${randomOrderNum}`, 'Pay on Delivery (Verified Studio Dispatch)');
      }, 1550);
      return;
    }

    // Razorpay Online Checkout Flow
    try {
      setGatewayStage(1);
      const itemsSummary = cart.map(i => `${i.title} (x${i.qty})`).join(', ');

      const result = await initiateRazorpayPayment({
        atelierOrderId,
        totalUSD,
        currency: activeCurrency,
        customerName: contact.fullName,
        email: contact.email,
        phone: contact.phone,
        description: `Knots & Facets — ${itemsSummary}`,
        notes: {
          city: contact.city,
          country: contact.country,
          shippingMethod
        },
        onModalOpened: () => {
          // Hide our backdrop while Razorpay's official Checkout modal is active
          setGatewayStage(0);
        },
        onVerifying: () => {
          setGatewayStage(2);
        }
      });

      setGatewayStage(3);
      setTimeout(() => {
        finalizeOrder(
          atelierOrderId,
          result.paymentId,
          `Razorpay Verified • ${result.paymentId}`
        );
      }, 450);
    } catch (err) {
      setGatewayStage(0);
      const typedErr = err as Error & { code?: string };
      if (typedErr?.code === 'PAYMENT_CANCELLED') {
        showToast('Payment cancelled. Your bag items are safely saved.', '🛍️');
        return;
      }
      const message =
        typedErr?.message || 'Unable to complete Razorpay payment. Please try again.';
      setPaymentError(message);
      showToast(message, '⚠️');
    }
  };

  const copyOrderId = () => {
    if (!confirmedOrder) return;
    navigator.clipboard?.writeText(confirmedOrder.orderId);
    setCopiedOrder(true);
    setTimeout(() => setCopiedOrder(false), 2000);
  };

  // ==================== CONFIRMED PROFESSIONAL INVOICE & PROVENANCE RECEIPT ====================
  if (confirmedOrder) {
    const invoiceNo = confirmedOrder.orderId.replace('KF-', 'INV-');
    return (
      <div className="checkout-page-wrap invoice-page-container">
        {/* Non-Print Screen Action Bar */}
        <div className="invoice-screen-toolbar">
          <div className="invoice-toolbar-status">
            <span className="invoice-status-dot" />
            <div>
              <strong>Payment Settled &amp; Reservation Confirmed</strong>
              <span>A copy of this tax invoice &amp; provenance certificate has been sent to {confirmedOrder.email}</span>
            </div>
          </div>
          <div className="invoice-toolbar-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => openOrders(confirmedOrder.orderId)}
            >
              <Package size={15} />
              <span>Track Parcel Live</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={copyOrderId}
            >
              {copiedOrder ? <Check size={15} /> : <Copy size={15} />}
              <span>{copiedOrder ? 'Copied Order ID' : `Copy #${confirmedOrder.orderId}`}</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => window.print()}
            >
              <Printer size={15} />
              <span>Print / Save PDF Invoice</span>
            </button>
            <button
              type="button"
              className="btn-dark"
              onClick={() => setActivePage('shop')}
            >
              <span>Return to Atelier</span>
            </button>
          </div>
        </div>

        {/* 1-Click Guest Tracking & Mobile QR Transfer Card (Screen Only) */}
        <div className="invoice-guest-tracking-wrap no-print">
          <OrderDirectLinkCard order={confirmedOrder} variant="invoice" />
        </div>

        {/* Printable Luxury Archival Invoice Document */}
        <article className="atelier-invoice-sheet" aria-label="Official Atelier Tax Invoice and Provenance Receipt">
          {/* Corner Archival Ornaments */}
          <span className="inv-corner tl" aria-hidden="true" />
          <span className="inv-corner tr" aria-hidden="true" />
          <span className="inv-corner bl" aria-hidden="true" />
          <span className="inv-corner br" aria-hidden="true" />

          {/* Subtle Center Emblem Watermark */}
          <img
            src="/images/logo-mark.png"
            alt=""
            className="inv-watermark"
            aria-hidden="true"
          />

          {/* 1. Letterhead & Invoice Document Header */}
          <header className="inv-header">
            <div className="inv-brand-col">
              <div className="inv-logo-lockup">
                <img src="/images/logo-mark.png" alt="Knots & Facets" className="inv-logo-img" />
                <div>
                  <h1 className="inv-brand-name">KNOTS &amp; FACETS</h1>
                  <span className="inv-brand-sub">HANDMADE CRAFTS &amp; ACCESSORIES</span>
                </div>
              </div>
              <address className="inv-studio-address">
                Atelier No. 14, Riverfront Craft Quarter, Uzan Bazar<br />
                Guwahati, Assam 781001 &bull; India<br />
                Studio Reg / GSTIN: <strong>18AABCK2026F1Z5</strong> &bull; concierge@knotsandfacets.com
              </address>
            </div>

            <div className="inv-doc-col">
              <div className="inv-paid-stamp">
                <CheckCircle2 size={14} />
                <span>PAID &bull; VERIFIED SETTLEMENT</span>
              </div>
              <h2 className="inv-doc-title">TAX INVOICE &amp; RECEIPT</h2>
              <p className="inv-doc-sub">Original Copy for Collector &amp; Provenance Dossier</p>

              <dl className="inv-doc-meta">
                <div>
                  <dt>Invoice Number</dt>
                  <dd>{invoiceNo}</dd>
                </div>
                <div>
                  <dt>Order Reference</dt>
                  <dd>#{confirmedOrder.orderId}</dd>
                </div>
                <div>
                  <dt>Date of Issue</dt>
                  <dd>{confirmedOrder.date}</dd>
                </div>
                <div>
                  <dt>Gateway Auth ID</dt>
                  <dd>{confirmedOrder.txnId}</dd>
                </div>
              </dl>
            </div>
          </header>

          {/* 2. Three-Column Party, Payment & Fulfilment Grid */}
          <section className="inv-parties-grid">
            <div className="inv-party-box">
              <span className="inv-box-eyebrow">01 &bull; BILLED &amp; DISPATCHED TO</span>
              <strong>{confirmedOrder.customerName}</strong>
              <p>
                {confirmedOrder.address}<br />
                {confirmedOrder.city}, {confirmedOrder.state} {confirmedOrder.postalCode}<br />
                {confirmedOrder.country}
              </p>
              <small>{confirmedOrder.email} &bull; {confirmedOrder.phone}</small>
            </div>

            <div className="inv-party-box">
              <span className="inv-box-eyebrow">02 &bull; PAYMENT GATEWAY LEDGER</span>
              <strong>{confirmedOrder.paymentMethodLabel}</strong>
              <p>
                Authorization: 3D Secure 2.0 / 256-Bit SSL<br />
                Settlement Status: <strong>Captured in Full</strong><br />
                Transaction Ref: {confirmedOrder.txnId}
              </p>
              <small>Zero pending balance due upon delivery</small>
            </div>

            <div className="inv-party-box">
              <span className="inv-box-eyebrow">03 &bull; ATELIER FULFILMENT</span>
              <strong>{confirmedOrder.shippingMethodLabel}</strong>
              <p>
                Origin: Guwahati Studio Workbench<br />
                Presentation: Wax-Sealed Cotton &amp; Lavender<br />
                Estimated Arrival: <strong>{calculateDeliveryEstimate(confirmedOrder.postalCode, 'jewellery', confirmedOrder.shippingMethodLabel.includes('Express') ? 'express' : 'standard')?.estimatedDeliveryRange || 'Within 3–5 Business Days'}</strong>
              </p>
              <small>Tracking link dispatched via email upon courier handover</small>
            </div>
          </section>

          {/* 3. Formal Itemized Schedule Table */}
          <section className="inv-table-section">
            <table className="inv-items-table">
              <thead>
                <tr>
                  <th style={{ width: '48px' }}>#</th>
                  <th>Piece &amp; Handcrafted Provenance</th>
                  <th>Craft / HSN</th>
                  <th style={{ textAlign: 'center' }}>Qty</th>
                  <th style={{ textAlign: 'right' }}>Unit Price</th>
                  <th style={{ textAlign: 'right' }}>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {confirmedOrder.items.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="inv-td-num">{String(idx + 1).padStart(2, '0')}</td>
                    <td>
                      <div className="inv-item-cell">
                        <img src={item.image} alt={item.title} />
                        <div>
                          <strong>{item.title}</strong>
                          <span>
                            {item.categoryLabel} &bull; SKU: {item.id.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="inv-td-code">
                      {item.categoryLabel.toLowerCase().includes('crochet')
                        ? '6307 · Organic Fibre'
                        : '7117 · Faceted Crystal'}
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 600 }}>{item.qty}</td>
                    <td style={{ textAlign: 'right' }}>{formatPrice(item.priceUSD)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>
                      {formatPrice(item.priceUSD * item.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* 4. Bottom Split: Certificate of Authenticity (Left) + Financial Summary Ledger (Right) */}
          <section className="inv-bottom-split">
            <div className="inv-provenance-col">
              {confirmedOrder.giftNote && (
                <div className="inv-gift-note-card">
                  <span>💌 ENCLOSED CALLIGRAPHY GIFT CARD</span>
                  <p>“{confirmedOrder.giftNote}”</p>
                </div>
              )}

              <div className="inv-certificate-box">
                <div className="inv-cert-text">
                  <span className="inv-box-eyebrow">CERTIFICATE OF HANDCRAFTED PROVENANCE</span>
                  <p>
                    We hereby certify that the pieces itemized on this invoice were individually handcrafted in small batches at the Knots &amp; Facets Atelier using lead-free faceted glass crystals, 14k gold-filled findings, and 100% unbleached organic cotton fibres.
                  </p>
                  <div className="inv-signature-row">
                    <div>
                      <span className="inv-sig-script">Himon Bhuyan</span>
                      <small>MASTER ARTISAN &amp; FOUNDER, KNOTS &amp; FACETS</small>
                    </div>
                    {/* Vector Barcode */}
                    <div className="inv-barcode" aria-hidden="true">
                      <svg viewBox="0 0 140 34" width="128" height="30">
                        <path
                          d="M4 2h3v30H4zM10 2h1.5v30H10zM15 2h4v30h-4zM22 2h2v30h-2zM27 2h1.5v30H27zM32 2h5v30h-5zM40 2h2v30h-2zM45 2h3v30h-3zM52 2h1.5v30H52zM57 2h4v30h-4zM64 2h2v30h-2zM69 2h5v30h-5zM77 2h1.5v30H77zM82 2h3v30h-3zM88 2h2v30h-2zM94 2h4v30h-4zM101 2h1.5v30H101zM106 2h5v30h-5zM114 2h2v30h-2zM119 2h3v30h-3zM126 2h1.5v30H126zM131 2h4v30h-4z"
                          fill="#29231F"
                        />
                      </svg>
                      <span>{confirmedOrder.orderId}</span>
                    </div>
                  </div>
                </div>

                {/* Official Wax Seal Stamp SVG */}
                <div className="inv-wax-stamp" aria-hidden="true">
                  <svg viewBox="0 0 100 100" width="84" height="84">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="#9B7765" strokeWidth="1.5" strokeDasharray="3 3" />
                    <circle cx="50" cy="50" r="37" fill="none" stroke="#9B7765" strokeWidth="1.2" />
                    <polygon points="50,22 68,50 50,78 32,50" fill="rgba(155, 119, 101, 0.12)" stroke="#9B7765" strokeWidth="1.4" />
                    <text x="50" y="48" textAnchor="middle" fill="#7A5B4C" fontSize="6.5" fontWeight="700" letterSpacing="1.2">
                      AUTHENTIC
                    </text>
                    <text x="50" y="57" textAnchor="middle" fill="#7A5B4C" fontSize="6" fontWeight="600" letterSpacing="1">
                      ATELIER SEAL
                    </text>
                  </svg>
                </div>
              </div>
            </div>

            <div className="inv-ledger-col">
              <div className="inv-ledger-box">
                <div className="inv-ledger-row">
                  <span>Merchandise Subtotal</span>
                  <span>{formatPrice(confirmedOrder.subtotalUSD)}</span>
                </div>
                {confirmedOrder.discountUSD > 0 && (
                  <div className="inv-ledger-row discount">
                    <span>Collector Privilege Discount</span>
                    <span>−{formatPrice(confirmedOrder.discountUSD)}</span>
                  </div>
                )}
                <div className="inv-ledger-row">
                  <span>Insured Dispatch &amp; Tracking</span>
                  <span>
                    {confirmedOrder.shippingUSD === 0
                      ? `Complimentary (${formatPrice(0)})`
                      : formatPrice(confirmedOrder.shippingUSD)}
                  </span>
                </div>
                <div className="inv-ledger-row">
                  <span>Wax-Sealed Gift Presentation</span>
                  <span>
                    {confirmedOrder.giftWrapUSD === 0
                      ? 'Included'
                      : formatPrice(confirmedOrder.giftWrapUSD)}
                  </span>
                </div>
                <div className="inv-ledger-row">
                  <span>Studio Craft Tax / GST</span>
                  <span>Inclusive</span>
                </div>
                <div className="inv-ledger-total">
                  <div>
                    <span>TOTAL SETTLED</span>
                    <small>Paid via {confirmedOrder.paymentMethodLabel.split('(')[0]}</small>
                  </div>
                  <strong>{formatPrice(confirmedOrder.totalUSD)}</strong>
                </div>
              </div>
            </div>
          </section>

          {/* 5. Archival Footer Note */}
          <footer className="inv-footer">
            <span>KNOTS &amp; FACETS ATELIER &bull; HANDCRAFTED SLOW GOODS</span>
            <span>14-DAY COMPLIMENTARY STUDIO CARE &amp; RE-POLISHING GUARANTEE</span>
            <span>PAGE 01 OF 01</span>
          </footer>
        </article>
      </div>
    );
  }

  // ==================== EMPTY CART FALLBACK ====================
  if (cart.length === 0) {
    return (
      <div className="checkout-page-wrap">
        <div className="checkout-empty-box">
          <img src="/images/logo-mark.png" alt="Knots & Facets" width="76" height="76" />
          <h2>Your Atelier Bag is Currently Empty</h2>
          <p>
            Add one of our handcrafted crystal pieces or slow-stitched crochet creations to proceed to the checkout &amp; payment gateway.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-dark"
              onClick={() => {
                addToCart(CATALOG[0].id, 1);
              }}
            >
              <Sparkles size={15} />
              <span>Quick-Add Bestseller ({formatPrice(CATALOG[0].priceUSD)})</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setActivePage('shop')}
            >
              <span>Browse Full Catalog</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page-wrap">
      {/* Live 256-Bit Payment Gateway Processing Modal */}
      {gatewayStage > 0 && (
        <div className="gateway-processing-overlay" role="alert" aria-live="assertive">
          <div className="gateway-processing-card">
            <div className="gateway-spinner-wrap">
              <div className="gateway-spinner-ring" />
              <img src="/images/logo-mark.png" alt="" width="54" height="54" />
            </div>
            <span className="gateway-ssl-pill">
              <Lock size={12} /> 256-BIT TLS ENCRYPTED GATEWAY
            </span>
            <h3>
              {gatewayStage === 1 &&
                (paymentMethod === 'razorpay'
                  ? 'Opening Razorpay Secure Checkout...'
                  : 'Reserving Studio Dispatch...')}
              {gatewayStage === 2 &&
                (paymentMethod === 'razorpay'
                  ? 'Verifying Payment Signature...'
                  : 'Confirming COD Order...')}
              {gatewayStage === 3 && 'Minting Your Atelier Order Receipt...'}
            </h3>
            <p>Please do not close or refresh this window while we confirm your reservation.</p>
            <div className="gateway-steps-check">
              <div className={`gw-step ${gatewayStage >= 1 ? 'done' : ''}`}>
                <CheckCircle2 size={15} /> <span>Encrypted Handshake Verified</span>
              </div>
              <div className={`gw-step ${gatewayStage >= 2 ? 'done' : ''}`}>
                <CheckCircle2 size={15} /> <span>Payment Method Authorized ({formatPrice(totalUSD)})</span>
              </div>
              <div className={`gw-step ${gatewayStage >= 3 ? 'done' : ''}`}>
                <CheckCircle2 size={15} /> <span>Studio Dispatch Ticket Reserved</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Breadcrumb & Security Header */}
      <div className="checkout-top-bar">
        <button
          type="button"
          className="checkout-back-btn"
          onClick={() => setActivePage('shop')}
        >
          <ArrowLeft size={16} />
          <span>Continue Shopping</span>
        </button>

        <div className="checkout-steps-indicator">
          <span className="chk-step active">01. Shipping</span>
          <span className="chk-divider">/</span>
          <span className="chk-step active">02. Packaging</span>
          <span className="chk-divider">/</span>
          <span className="chk-step active">03. Payment Gateway</span>
        </div>

        <div className="checkout-ssl-badge">
          <ShieldCheck size={16} />
          <span>256-Bit SSL Encrypted Checkout</span>
        </div>
      </div>

      <form className="checkout-main-grid" onSubmit={handleProcessPayment}>
        {/* ==================== LEFT COLUMN: SHIPPING & PAYMENT GATEWAY ==================== */}
        <div className="checkout-left-col">
          {/* 1. Collector Contact & Delivery Address */}
          <section className="checkout-card-section">
            <div className="checkout-sec-header">
              <span className="checkout-sec-num">01</span>
              <div>
                <h2>Collector Contact &amp; Delivery Address</h2>
                <p>Where should our studio dispatch your wax-sealed parcel?</p>
              </div>
            </div>

            <div className="checkout-form-grid">
              <div className="chk-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Elena Rostova"
                  value={contact.fullName}
                  onChange={e => setContact({ ...contact, fullName: e.target.value })}
                />
              </div>
              <div className="chk-field">
                <label>Email Address (For Receipt &amp; Tracking) *</label>
                <input
                  type="email"
                  required
                  placeholder="elena@example.com"
                  value={contact.email}
                  onChange={e => setContact({ ...contact, email: e.target.value })}
                />
              </div>
              <div className="chk-field">
                <label>Phone / WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={contact.phone}
                  onChange={e => setContact({ ...contact, phone: e.target.value })}
                />
              </div>
              <div className="chk-field">
                <label>Country / Region *</label>
                <select
                  value={contact.country}
                  onChange={e => setContact({ ...contact, country: e.target.value })}
                >
                  <option value="India">India</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="France">France / European Union</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                  <option value="United Arab Emirates">United Arab Emirates</option>
                  <option value="Singapore">Singapore</option>
                </select>
              </div>
              <div className="chk-field full">
                <label>Street Address &amp; House Name *</label>
                <input
                  type="text"
                  required
                  placeholder="14 Highfield Lane, Uzan Bazar"
                  value={contact.address}
                  onChange={e => setContact({ ...contact, address: e.target.value })}
                />
              </div>
              <div className="chk-field">
                <label>Apartment, Suite, or Landmark (Optional)</label>
                <input
                  type="text"
                  placeholder="Apt 4B / Near Botanical Gardens"
                  value={contact.apartment}
                  onChange={e => setContact({ ...contact, apartment: e.target.value })}
                />
              </div>
              <div className="chk-field">
                <label>City / Town *</label>
                <input
                  type="text"
                  required
                  placeholder="Guwahati"
                  value={contact.city}
                  onChange={e => setContact({ ...contact, city: e.target.value })}
                />
              </div>
              <div className="chk-field">
                <label>State / Province *</label>
                <input
                  type="text"
                  required
                  placeholder="Assam"
                  value={contact.state}
                  onChange={e => setContact({ ...contact, state: e.target.value })}
                />
              </div>
              <div className="chk-field">
                <label>Postal / PIN Code *</label>
                <input
                  type="text"
                  required
                  placeholder="781001"
                  value={contact.postalCode}
                  onChange={e => setContact({ ...contact, postalCode: e.target.value })}
                />
              </div>
            </div>
          </section>

          {/* 2. Shipping Tier & Wax-Sealed Gift Presentation */}
          <section className="checkout-card-section">
            <div className="checkout-sec-header">
              <span className="checkout-sec-num">02</span>
              <div>
                <h2>Shipping Method &amp; Atelier Presentation</h2>
                <p>Every order is cushioned in organic cotton tissue with dried French lavender.</p>
              </div>
            </div>

            <div className="checkout-radio-grid">
              <label
                className={`checkout-option-card ${shippingMethod === 'standard' ? 'selected' : ''}`}
                onClick={() => setShippingMethod('standard')}
              >
                <div className="chk-opt-top">
                  <div className="chk-opt-title">
                    <Truck size={17} />
                    <strong>Standard Tracked Atelier Post</strong>
                  </div>
                  <span className="chk-opt-price">
                    {isFreeThresholdMet || appliedPromo?.freeShip ? 'FREE' : formatPrice(8)}
                  </span>
                </div>
                <p>Insured eco-parcel with live tracking updates (5–7 business days).</p>
              </label>

              <label
                className={`checkout-option-card ${shippingMethod === 'express' ? 'selected' : ''}`}
                onClick={() => setShippingMethod('express')}
              >
                <div className="chk-opt-top">
                  <div className="chk-opt-title">
                    <Sparkles size={17} />
                    <strong>Priority Express Air Courier</strong>
                  </div>
                  <span className="chk-opt-price">
                    {appliedPromo?.freeShip ? 'FREE' : formatPrice(18)}
                  </span>
                </div>
                <p>Expedited priority air dispatch via DHL / BlueDart (2–3 business days).</p>
              </label>
            </div>

            {/* Dynamic Estimated Delivery Date Widget */}
            <DeliveryDateChecker
              shippingTier={shippingMethod}
              variant="checkout"
              initialPin={contact.postalCode}
              onEstimateChange={est => {
                if (est && (!contact.postalCode || contact.postalCode !== est.pin)) {
                  setContact(prev => ({ ...prev, postalCode: est.pin }));
                }
              }}
            />

            {/* Signature Gift Box Upgrade */}
            <div
              className={`checkout-gift-toggle ${heirloomBox ? 'active' : ''}`}
              onClick={() => setHeirloomBox(!heirloomBox)}
            >
              <div className="chk-gift-left">
                <Gift size={20} />
                <div>
                  <strong>
                    Include Heirloom Velvet Keepsake Box &amp; Wax-Sealed Calligraphy Note
                  </strong>
                  <small>
                    {isFreeThresholdMet
                      ? `Complimentary with your ${formatPrice(80)}+ order!`
                      : `Add for ${formatPrice(6)} (Free on orders over ${formatPrice(80)})`}
                  </small>
                </div>
              </div>
              <input
                type="checkbox"
                checked={heirloomBox}
                onChange={e => setHeirloomBox(e.target.checked)}
                onClick={e => e.stopPropagation()}
              />
            </div>

            <div className="chk-field full" style={{ marginTop: '14px' }}>
              <label>Handwritten Gift Note / Studio Instructions (Optional)</label>
              <textarea
                rows={2}
                placeholder="Write a personal message for the wax-sealed card, or share any sizing notes..."
                value={giftNote}
                onChange={e => setGiftNote(e.target.value)}
              />
            </div>
          </section>

          {/* 3. Razorpay & Delivery Payment Options */}
          <section className="checkout-card-section payment-gateway-section">
            <div className="checkout-sec-header">
              <span className="checkout-sec-num">03</span>
              <div>
                <h2>Atelier Payment Gateway</h2>
                <p>Powered by Razorpay &mdash; 256-Bit PCI-DSS Level 1 encrypted checkout.</p>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="payment-method-tabs rzp-two-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={paymentMethod === 'razorpay'}
                className={`pay-tab-btn ${paymentMethod === 'razorpay' ? 'active' : ''}`}
                onClick={() => {
                  setPaymentMethod('razorpay');
                  setPaymentError(null);
                }}
              >
                <ShieldCheck size={18} />
                <span>Pay Online via Razorpay</span>
                <small>UPI, Cards, NetBanking &amp; Wallets</small>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={paymentMethod === 'cod'}
                className={`pay-tab-btn ${paymentMethod === 'cod' ? 'active' : ''}`}
                onClick={() => {
                  setPaymentMethod('cod');
                  setPaymentError(null);
                }}
              >
                <Truck size={18} />
                <span>Pay on Delivery (COD)</span>
                <small>Cash / UPI at Doorstep (+{formatPrice(3)})</small>
              </button>
            </div>

            {/* Payment Error Feedback */}
            {paymentError && (
              <div className="ot-lookup-error" role="alert" style={{ marginBottom: '16px' }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{paymentError}</span>
              </div>
            )}

            {/* TAB 1: RAZORPAY CHECKOUT PANEL */}
            {paymentMethod === 'razorpay' && (
              <div className="payment-panel">
                <div className="rzp-gateway-card">
                  <div className="rzp-card-top">
                    <div className="rzp-brand-lockup">
                      <span className="rzp-badge-dot" />
                      <div>
                        <strong>Razorpay Trusted Checkout</strong>
                        <span>Instant redirect-free modal for UPI, Cards &amp; NetBanking</span>
                      </div>
                    </div>
                    <span className="rzp-secure-pill">
                      <Lock size={12} /> 256-BIT SSL
                    </span>
                  </div>

                  <div className="rzp-rails-grid">
                    <div className="rzp-rail-item">
                      <Smartphone size={16} />
                      <div>
                        <strong>UPI &amp; QR</strong>
                        <small>GPay, PhonePe, Paytm, BHIM</small>
                      </div>
                    </div>
                    <div className="rzp-rail-item">
                      <CreditCard size={16} />
                      <div>
                        <strong>Cards</strong>
                        <small>Visa, Mastercard, RuPay, Amex</small>
                      </div>
                    </div>
                    <div className="rzp-rail-item">
                      <Landmark size={16} />
                      <div>
                        <strong>NetBanking</strong>
                        <small>HDFC, ICICI, SBI, Axis &amp; 50+</small>
                      </div>
                    </div>
                    <div className="rzp-rail-item">
                      <Wallet size={16} />
                      <div>
                        <strong>Wallets &amp; Pay Later</strong>
                        <small>Amazon Pay, Simpl, Lazypay</small>
                      </div>
                    </div>
                  </div>

                  <div className="rzp-card-footnote">
                    <CheckCircle2 size={14} color="#2A6B48" />
                    <span>
                      Clicking below opens Razorpay&apos;s official encrypted payment window pre-filled with your collector details. Your card or UPI details are never stored on our servers.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: PAY ON DELIVERY (COD) */}
            {paymentMethod === 'cod' && (
              <div className="payment-panel">
                <div className="cod-notice-card">
                  <Truck size={22} />
                  <div>
                    <strong>Pay on Delivery Available (+{formatPrice(3)} Cash Handling Fee)</strong>
                    <p>
                      Pay via Cash or UPI QR directly to the courier partner when your wax-sealed parcel arrives at your doorstep.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Payment CTA */}
            <button type="submit" className="checkout-pay-submit-btn" disabled={gatewayStage > 0}>
              <Lock size={17} />
              <span>
                {paymentMethod === 'cod'
                  ? `Confirm COD Order — ${formatPrice(totalUSD)}`
                  : `Pay ${formatPrice(totalUSD)} with Razorpay`}
              </span>
            </button>

            <div className="checkout-trust-row">
              <span>🔒 PCI-DSS Level 1 Compliant</span>
              <span>💎 100% Authenticity Wax Seal</span>
              <span>↩️ 14-Day Studio Care Guarantee</span>
            </div>
          </section>
        </div>

        {/* ==================== RIGHT COLUMN: STICKY ORDER SUMMARY ==================== */}
        <aside className="checkout-right-col">
          <div className="checkout-summary-card">
            <div className="chk-sum-header">
              <h3>Atelier Order Summary</h3>
              <span>{cart.reduce((s, i) => s + i.qty, 0)} Pieces</span>
            </div>

            <div className="chk-sum-items">
              {cart.map(item => (
                <div key={item.id} className="chk-sum-item">
                  <img src={item.image} alt={item.title} />
                  <div className="chk-sum-info">
                    <h4>{item.title}</h4>
                    <small>{item.categoryLabel}</small>
                    <div className="chk-sum-qty">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={11} />
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={11} />
                      </button>
                      <button
                        type="button"
                        className="chk-remove-btn"
                        onClick={() => removeFromCart(item.id)}
                        title="Remove"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <strong className="chk-sum-price">
                    {formatPrice(item.priceUSD * item.qty)}
                  </strong>
                </div>
              ))}
            </div>

            {/* Promo Code Box */}
            <div className="chk-promo-box">
              <label>
                <Tag size={13} /> Collector Promo or Gift Code
              </label>
              <div className="chk-promo-input-row">
                <input
                  type="text"
                  placeholder="Enter code (e.g. KNOTS10)"
                  value={promoInput}
                  onChange={e => setPromoInput(e.target.value)}
                />
                <button type="button" onClick={() => applyPromoCode()}>
                  Apply
                </button>
              </div>
              <div className="chk-promo-pills">
                <button type="button" onClick={() => applyPromoCode('KNOTS10')}>
                  KNOTS10 (10% OFF)
                </button>
                <button type="button" onClick={() => applyPromoCode('ATELIER15')}>
                  ATELIER15 (15% OFF)
                </button>
                <button type="button" onClick={() => applyPromoCode('FREESHIP')}>
                  FREESHIP
                </button>
              </div>
            </div>

            {/* Breakdown */}
            <div className="chk-breakdown">
              <div className="chk-row">
                <span>Subtotal</span>
                <span>{formatPrice(subtotalUSD)}</span>
              </div>
              {appliedPromo && discountUSD > 0 && (
                <div className="chk-row discount">
                  <span>Promo ({appliedPromo.code})</span>
                  <span>−{formatPrice(discountUSD)}</span>
                </div>
              )}
              <div className="chk-row">
                <span>Shipping ({shippingMethod === 'express' ? 'Express Air' : 'Standard Tracked'})</span>
                <span>{shippingUSD === 0 ? 'FREE' : formatPrice(shippingUSD)}</span>
              </div>
              {heirloomBox && (
                <div className="chk-row">
                  <span>Heirloom Velvet Gift Box</span>
                  <span>{giftWrapUSD === 0 ? 'FREE' : formatPrice(giftWrapUSD)}</span>
                </div>
              )}
              {codFeeUSD > 0 && (
                <div className="chk-row">
                  <span>COD Handling Fee</span>
                  <span>{formatPrice(codFeeUSD)}</span>
                </div>
              )}
              <div className="chk-row grand-total">
                <span>Total Due</span>
                <strong>{formatPrice(totalUSD)}</strong>
              </div>
            </div>

            <div className="chk-wax-guarantee">
              <img src="/images/logo-mark.png" alt="" width="34" height="34" />
              <p>
                Packed by hand in our Guwahati studio with unbleached tissue, lavender sprigs &amp; an authentic wax stamp.
              </p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
};

