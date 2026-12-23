/**
 * CheckoutModal Component (Instant Click & Collect Pickup Reservation Flow)
 * 
 * Features:
 * - Multi-step interactive checkout flow
 * - Live applied coupons & festival discounts support
 * - Time slot selection and packing notes
 * - Instant 4-digit token generation (#4812) & high-resolution QR pass
 * - 10-second instant counter pickup instructions
 * - Complete i18n support (English & Formal Hindi)
 */
import OwnerPaymentQR from '../common/OwnerPaymentQR';

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  CheckCircle,
  ShoppingBag,
  Store,
  Clock,
  ShieldCheck,
  AlertCircle,
  User,
  FileText,
  Tag,
  Copy,
  Ticket,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { reservationApi } from '../../api/reservation.api';
import { RealQRCode } from '../common/RealQRCode';
import { CheckoutConfirmationView } from './CheckoutConfirmationView';
import { localCache, CACHE_KEYS } from '../../utils/localCache';
import { cacheEvents, CACHE_EVENTS } from '../../utils/cacheEvents';

export const CheckoutModal = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    items,
    subtotal,
    appliedCoupon,
    couponDiscount,
    finalTotal,
    applyCoupon,
    removeCoupon,
    isCheckoutOpen,
    closeCheckout,
    clearCart,
  } = useCart();
  const { t, isHindi } = useLanguage();
  const activeShop = items?.[0]?.shop || items?.[0] || {};
const shopUpiId = activeShop?.upiId || activeShop?.upi_id || activeShop?.shop_upi_id || '';
const shopName = activeShop?.shopName || activeShop?.shop_name || activeShop?.name || 'ShopSilo Store';

  const [step, setStep] = useState(1); // 1: Details & Review, 2: UPI QR & UTR, 3: Confirmation
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [timeSlot, setTimeSlot] = useState('30min');
  const [paymentMethod, setPaymentMethod] = useState('PAY_AT_STORE'); // 'PAY_AT_STORE' | 'UPI_QR'
  const [notes, setNotes] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedReservation, setConfirmedReservation] = useState(null);
  const [orderedItemsSnapshot, setOrderedItemsSnapshot] = useState([]);
  const [upiRefNo, setUpiRefNo] = useState('');
  const [upiNotes, setUpiNotes] = useState('');
  const [upiSubmitting, setUpiSubmitting] = useState(false);
  const [upiError, setUpiError] = useState('');
  const [copiedUpiId, setCopiedUpiId] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);

  useEffect(() => {
    if (user) {
      setCustomerName(user.full_name || user.name || '');
      setCustomerPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (isCheckoutOpen) {
      setStep(1);
      setPaymentMethod('PAY_AT_STORE');
      setError('');
      setUpiError('');
      setUpiRefNo('');
      setUpiNotes('');
      setConfirmedReservation(null);
      setOrderedItemsSnapshot([]);
      setCopiedToken(false);
    }
  }, [isCheckoutOpen]);

  if (!isCheckoutOpen) return null;

  const handleApplyCouponInput = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    applyCoupon({
      code: couponInput.trim().toUpperCase(),
      title: couponInput.trim().toUpperCase(),
      discount_text: couponInput.trim().toUpperCase(),
    });
    setCouponInput('');
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError(isHindi ? 'पिकअप बुक करने के लिए कृपया पहले लॉगिन करें' : 'Please sign in to reserve items for store pickup');
      setTimeout(() => {
        closeCheckout();
        navigate('/login');
      }, 1500);
      return;
    }

    const phoneClean = customerPhone.replace(/[^0-9]/g, '');
    if (phoneClean.length < 10) {
      setError(t('auth.invalid_phone'));
      return;
    }

    if (items.length === 0) {
      setError(t('cart.empty_title'));
      return;
    }

    setSubmitting(true);

    try {
      const primaryItem = items[0];
      const holdHoursMap = {
        '30min': 1,
        '1hour': 2,
        '2hour': 3,
        'evening': 6,
      };

      // Generate a clean 6-digit pickup token e.g. "849201"
      const random6Digit = Math.floor(100000 + Math.random() * 900000);
      const tokenNumber = `#${random6Digit}`;

      // Build itemized breakdown for merchant counter
      const itemsSummary = items.map((i) => `${i.name || 'Item'} (x${i.quantity || 1})`).join(', ');

      const payload = {
        product_id: primaryItem.id,
        shop_id: primaryItem.shop_id || primaryItem.shopId || primaryItem.shop?.id || '',
        quantity: primaryItem.quantity || 1,
        hold_hours: holdHoursMap[timeSlot] || 2,
        payment_method: paymentMethod,
        notes: [
          `Pickup Token: ${tokenNumber}`,
          `Customer: ${customerName} (${customerPhone})`,
          items.length > 1 ? `Items: ${itemsSummary}` : null,
          notes ? `Note: ${notes}` : null,
          appliedCoupon ? `Coupon: ${appliedCoupon.code || appliedCoupon.title} (-₹${couponDiscount})` : null,
          `Payable: ₹${finalTotal || subtotal} (${items.length} items)`,
        ]
          .filter(Boolean)
          .join(' | ')
          .slice(0, 500),
      };

      setOrderedItemsSnapshot([...items]);
      const result = await reservationApi.createReservation(payload);
      if (!result.pickup_code) {
        result.pickup_code = `${random6Digit}`;
      }

      // Ensure token_display preserves full 6-digit database code
      if (!result.token_display) {
        const fullCode = String(result.pickup_code || random6Digit).trim();
        result.token_display = fullCode.startsWith('#') ? fullCode : `#${fullCode}`;
      }

      localCache.remove(CACHE_KEYS.RESERVATIONS);
      cacheEvents.emit(CACHE_EVENTS.RESERVATIONS_MUTATED, result);

      setConfirmedReservation(result);
      clearCart();
      if (paymentMethod === 'UPI_QR' && result.upi_payment_url) {
        setStep(2);
      } else {
        setStep(3);
      }
    } catch (err) {
      const msg = (err?.message || '').toLowerCase();
      if (msg.includes('user not found') || msg.includes('unauthorized') || msg.includes('session expired') || msg.includes('reservations_user_id_fkey')) {
        setError(isHindi ? 'सत्र समाप्त हो गया है। कृपया दोबारा लॉग इन करें।' : 'Your session has expired. Please sign in again.');
        logout();
      } else if (msg.includes('stock') || msg.includes('insufficient') || msg.includes('conflict') || msg.includes('409')) {
        setError(isHindi ? 'उत्पाद अभी रिज़र्वेशन के लिए उपलब्ध नहीं है।' : 'Item is currently unavailable for pickup reservation.');
      } else {
        setError(err.message || t('common.error'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitUPI = async (e) => {
    e.preventDefault();
    setUpiError('');
    const cleanRef = upiRefNo.replace(/\s+/g, '').toUpperCase();
    if (!/^[A-Z0-9]{8,35}$/.test(cleanRef)) {
      setUpiError(isHindi ? 'कृपया 8-35 अक्षरों/अंकों का सही UTR / UPI रेफरेंस नंबर दर्ज करें।' : 'Please enter a valid UTR / UPI reference number (8-35 letters/digits).');
      return;
    }
    setUpiSubmitting(true);
    try {
      const updated = await reservationApi.submitUPIPayment(confirmedReservation.id, {
        upi_ref_no: cleanRef,
        notes: upiNotes.trim(),
      });
      const merged = {
        ...confirmedReservation,
        ...updated,
        token_display: confirmedReservation.token_display,
      };
      setConfirmedReservation(merged);
      localCache.remove(CACHE_KEYS.RESERVATIONS);
      cacheEvents.emit(CACHE_EVENTS.RESERVATIONS_MUTATED, merged);
      setStep(3);
    } catch (err) {
      setUpiError(err?.response?.data?.message || err?.message || (isHindi ? 'UTR सबमिट करने में त्रुटि हुई।' : 'Failed to submit UTR number.'));
    } finally {
      setUpiSubmitting(false);
    }
  };

  const handleCopyToken = () => {
    const code = confirmedReservation?.token_display || confirmedReservation?.pickup_code || '#4812';
    navigator.clipboard?.writeText(code);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2500);
  };

  const handleFinish = () => {
    closeCheckout();
    navigate('/reservations');
  };

  return (
    <div
      className="modal-backdrop"
      onClick={closeCheckout}
      style={{
        zIndex: 150,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(4px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div
        className="modal-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '540px',
          maxHeight: '92vh',
          backgroundColor: 'var(--bg-surface, #ffffff)',
          color: 'var(--text-primary)',
          borderRadius: 'var(--radius-lg, 16px)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: 'var(--color-primary-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-primary)',
              }}
            >
              {step === 1 ? <Store size={20} /> : <Ticket size={20} />}
            </div>
            <div>
              <h2 id="checkout-modal-title" style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>
                {step === 1
                  ? (isHindi ? 'क्लिक एंड कलेक्ट पिकअप' : 'Click & Collect Pickup')
                  : (isHindi ? '🎟️ इंस्टेंट पिकअप पास जनरेटेड' : '🎟️ Instant Pickup Pass Generated')}
              </h2>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                {step === 1
                  ? (isHindi ? 'दुकान से 10-सेकंड में सीधा सामान उठाएं' : '10-Second instant counter pickup pass')
                  : (isHindi ? 'काउंटर पर यह टोकन दिखाकर सामान प्राप्त करें' : 'Show this token at the store counter')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCheckout}
            style={{
              background: 'var(--bg-surface-subtle)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
            }}
            aria-label={t('common.close')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {step === 1 ? (
            <form onSubmit={handleSubmitOrder}>
              {/* Order Items Preview */}
              <div
                style={{
                  backgroundColor: 'var(--bg-surface-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px',
                  marginBottom: '16px',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                    letterSpacing: '0.5px',
                    marginBottom: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShoppingBag size={14} color="var(--color-primary)" />
                    {t('checkout.order_items')}
                  </span>
                  <span>{items.length} {isHindi ? 'सामान' : 'items'}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '130px', overflowY: 'auto' }}>
                  {items.map((it) => (
                    <div
                      key={it.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.82rem',
                      }}
                    >
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '70%' }}>
                        <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{it.quantity}x</span> {it.name}
                      </span>
                      <span style={{ fontWeight: 700 }}>₹{it.price * it.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* Applied Coupon / Input */}
                <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed var(--border-subtle)' }}>
                  {appliedCoupon ? (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 10px',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        borderRadius: '8px',
                        fontSize: '0.78rem',
                        color: '#065f46',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800 }}>
                        <Tag size={13} color="#10b981" />
                        <span>{appliedCoupon.code || appliedCoupon.title}: -₹{couponDiscount}</span>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        style={{ background: 'none', border: 'none', color: '#b91c1c', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {isHindi ? 'हटाएं' : 'Remove'}
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        type="text"
                        placeholder={isHindi ? "कूपन कोड दर्ज करें (उदा. FESTIVE20)" : "Promo / Coupon Code (e.g. FESTIVE20)"}
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        style={{
                          flex: 1,
                          fontSize: '0.76rem',
                          padding: '6px 10px',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '8px',
                          background: 'var(--bg-surface)',
                          textTransform: 'uppercase',
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleApplyCouponInput}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '6px 12px', fontSize: '0.75rem', fontWeight: 800 }}
                      >
                        {isHindi ? 'लागू करें' : 'Apply'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Subtotal & Final Payable */}
                <div
                  style={{
                    marginTop: '10px',
                    paddingTop: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.94rem',
                    fontWeight: 900,
                    color: 'var(--color-primary)',
                  }}
                >
                  <span>{t('checkout.payable_amount')}</span>
                  <span>₹{finalTotal || subtotal}</span>
                </div>
              </div>
       {shopUpiId ? (
  <OwnerPaymentQR
    amount={finalTotal || subtotal}
    upiId={shopUpiId}
    shopName={shopName}
  />
) : (
  <div style={{
    marginTop: '14px',
    marginBottom: '14px',
    padding: '12px',
    borderRadius: '10px',
    backgroundColor: 'rgba(148, 163, 184, 0.12)',
    border: '1px solid rgba(148, 163, 184, 0.3)',
    fontSize: '0.8rem',
    color: '#cbd5e1',
    textAlign: 'center'
  }}>
    Is shop ne abhi online UPI scanner attach nahi kiya hai. Kripya counter par payment karein.
  </div>
)}

        
              {/* Customer Contact Information */}
              <div style={{ marginBottom: '16px' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                    letterSpacing: '0.5px',
                    marginBottom: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <User size={14} color="var(--color-primary)" />
                  {t('checkout.customer_details')}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.76rem', marginBottom: '4px' }}>
                      {t('checkout.customer_name')}
                    </label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      placeholder={isHindi ? "उदा. राहुल शर्मा" : "e.g. Rahul Sharma"}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="form-label" style={{ fontSize: '0.76rem', marginBottom: '4px' }}>
                      {t('checkout.customer_phone')}
                    </label>
                    <input
                      type="tel"
                      required
                      className="form-input"
                      placeholder={isHindi ? "10-अंकों का मोबाइल नंबर" : "10-digit mobile number"}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Time Slot Selection */}
              <div style={{ marginBottom: '16px' }}>
                <label
                  className="form-label"
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                    letterSpacing: '0.5px',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Clock size={14} color="var(--color-primary)" />
                  {t('checkout.pickup_time_slot')}
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                  {[
                    { id: '30min', label: t('checkout.slot_30min') },
                    { id: '1hour', label: t('checkout.slot_1hour') },
                    { id: '2hour', label: t('checkout.slot_2hour') },
                    { id: 'evening', label: t('checkout.slot_evening') },
                  ].map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setTimeSlot(slot.id)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        textAlign: 'left',
                        cursor: 'pointer',
                        border: timeSlot === slot.id ? '2px solid var(--color-primary)' : '1px solid var(--border-subtle)',
                        backgroundColor: timeSlot === slot.id ? 'var(--color-primary-light)' : 'var(--bg-surface)',
                        color: timeSlot === slot.id ? 'var(--color-primary)' : 'var(--text-primary)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Special Packing Notes */}
              <div style={{ marginBottom: '16px' }}>
                <label
                  className="form-label"
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                    letterSpacing: '0.5px',
                    marginBottom: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <FileText size={14} color="var(--color-primary)" />
                  {t('checkout.customer_notes')}
                </label>
                <textarea
                  className="form-input"
                  rows="2"
                  placeholder={t('checkout.notes_placeholder')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{ fontSize: '0.82rem' }}
                />
              </div>

              {/* Payment Method Selector */}
              <div style={{ marginBottom: '14px' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={14} /> {isHindi ? 'भुगतान का तरीका चुनें' : 'Payment Method'}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  {[
                    { id: 'PAY_AT_STORE', label: isHindi ? 'दुकान पर भुगतान' : 'Pay at Store', sub: isHindi ? 'पिकअप के समय नकद/UPI' : 'Cash / UPI on pickup' },
                    { id: 'UPI_QR', label: isHindi ? 'Shop UPI QR से पे करें' : 'Pay via Shop UPI QR', sub: isHindi ? 'QR स्कैन + UTR सबमिट' : 'Scan QR & submit UTR' },
                  ].map((opt) => {
                    const selected = paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        style={{
                          padding: '10px 10px',
                          borderRadius: '10px',
                          border: selected ? '2px solid var(--color-primary)' : '1px solid var(--border-subtle)',
                          backgroundColor: selected ? 'rgba(79, 70, 229, 0.08)' : 'var(--bg-surface)',
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontSize: '0.8rem', fontWeight: 800, color: selected ? 'var(--color-primary)' : 'var(--text-primary)' }}>
                          {opt.label}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          {opt.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Physical inspection notice */}
              <div
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  borderRadius: 'var(--radius-md)',
                  padding: '10px 14px',
                  marginBottom: '16px',
                  fontSize: '0.75rem',
                  color: '#065f46',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  lineHeight: 1.4,
                }}
              >
                <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  {isHindi
                    ? 'दुकान पर सामान की जांच करने के बाद ही भुगतान करें। शून्य डिलीवरी शुल्क।'
                    : 'Zero delivery fee. Inspect your packed items at store counter before settling payment.'}
                </span>
              </div>

              {error && (
                <div
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    color: '#b91c1c',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '12px',
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(15, 23, 42, 0.15)',
                  transition: 'background 0.15s ease',
                }}
              >
                <CheckCircle size={18} />
                <span>
                  {submitting
                    ? t('common.processing')
                    : `${isHindi ? 'पिकअप टोकन जनरेट करें' : 'Generate Pickup Token'} (₹${finalTotal || subtotal})`}
                </span>
              </button>
            </form>
          ) : step === 2 && confirmedReservation?.upi_payment_url ? (
            <form onSubmit={handleSubmitUPI} style={{ textAlign: 'center', padding: '6px 0' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 900, margin: '0 0 6px 0' }}>
                {isHindi ? 'दुकान के UPI QR पर भुगतान करें' : 'Scan & Pay to Shop UPI'}
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '0 0 14px 0' }}>
                {isHindi
                  ? 'नीचे दिए गए QR कोड को स्कैन करें और भुगतान के बाद 12-अंकों का UTR नंबर दर्ज करें।'
                  : 'Scan this QR with any UPI app (GPay, PhonePe, Paytm) and enter your UTR number below.'}
              </p>

              <div
                style={{
                  backgroundColor: 'var(--bg-surface-subtle, #f8fafc)',
                  border: '1px solid var(--border-subtle, #e2e8f0)',
                  borderRadius: '16px',
                  padding: '16px',
                  marginBottom: '14px',
                }}
              >
                <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#059669', marginBottom: '10px' }}>
                  ₹{Number(confirmedReservation.total_amount || finalTotal || subtotal || 0).toFixed(2)}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
                  <RealQRCode
                    value={confirmedReservation.upi_payment_url}
                    size={175}
                    logoText="UPI"
                    showDownload={false}
                  />
                </div>
                {confirmedReservation.shop_upi_id && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700, marginBottom: '10px' }}>
                    <span>
                      UPI ID: <span style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{confirmedReservation.shop_upi_id}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(confirmedReservation.shop_upi_id);
                        setCopiedUpiId(true);
                        setTimeout(() => setCopiedUpiId(false), 2000);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        border: '1px solid var(--border-subtle)',
                        background: 'var(--bg-surface)',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <Copy size={12} />
                      <span>{copiedUpiId ? (isHindi ? 'कॉपी हुआ' : 'Copied') : (isHindi ? 'कॉपी' : 'Copy')}</span>
                    </button>
                  </div>
                )}
                <a
                  href={confirmedReservation.upi_payment_url}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    borderRadius: '10px',
                    backgroundColor: '#4f46e5',
                    color: '#ffffff',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    textDecoration: 'none',
                  }}
                >
                  {isHindi ? 'UPI ऐप में खोलें' : 'Pay using UPI App'}
                </a>
              </div>

              <div style={{ textAlign: 'left', marginBottom: '12px' }}>
                <label className="form-label" style={{ fontSize: '0.78rem', fontWeight: 800 }}>
                  {isHindi ? 'UTR / UPI रेफरेंस नंबर *' : 'UTR / UPI Reference Number *'}
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder={isHindi ? 'उदा. 412345678901' : 'e.g. 412345678901 (12-digit UTR)'}
                  value={upiRefNo}
                  onChange={(e) => setUpiRefNo(e.target.value)}
                  required
                  style={{ width: '100%', fontFamily: 'monospace', fontWeight: 700 }}
                />
              </div>

              <div style={{ textAlign: 'left', marginBottom: '14px' }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>
                  {isHindi ? 'टिप्पणी (वैकल्पिक)' : 'Payment Note (Optional)'}
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder={isHindi ? 'जैसे: GPay से भुगतान किया' : 'e.g. Paid via GPay'}
                  value={upiNotes}
                  onChange={(e) => setUpiNotes(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>

              {upiError && (
                <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#b91c1c', padding: '10px 12px', borderRadius: '10px', fontSize: '0.78rem', fontWeight: 700, marginBottom: '12px' }}>
                  {upiError}
                </div>
              )}

              <button
                type="submit"
                disabled={upiSubmitting}
                style={{
                  width: '100%',
                  padding: '13px',
                  borderRadius: '12px',
                  backgroundColor: '#059669',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 800,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  marginBottom: '10px',
                }}
              >
                {upiSubmitting
                  ? t('common.processing')
                  : (isHindi ? 'UTR सबमिट करें और ऑर्डर कन्फर्म करें' : 'Submit UTR & Confirm Payment')}
              </button>

              <button
                type="button"
                onClick={() => setStep(3)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                {isHindi ? 'बाद में भुगतान करें / पिकअप पास देखें' : 'Submit UTR later / View Pickup Pass'}
              </button>
            </form>
          ) : (
            <CheckoutConfirmationView
              confirmedReservation={confirmedReservation}
              items={orderedItemsSnapshot.length > 0 ? orderedItemsSnapshot : items}
              finalTotal={finalTotal}
              subtotal={subtotal}
              handleCopyToken={handleCopyToken}
              copiedToken={copiedToken}
              onClose={closeCheckout}
              onViewReservations={handleFinish}
              isHindi={isHindi}
            />
          )}
        </div>
      </div>
    </div>
  );
};
export default CheckoutModal;
