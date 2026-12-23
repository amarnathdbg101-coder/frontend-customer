import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';

const OwnerPaymentQR = ({ amount, upiId, shopName }) => {
  const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(shopName)}&am=${amount}&cu=INR&tn=${encodeURIComponent("ShopSilo Order Payment")}`;

  return (
    <div style={{
      marginTop: '16px',
      marginBottom: '16px',
      padding: '16px',
      borderRadius: '12px',
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      border: '1px solid rgba(6, 182, 212, 0.35)',
      textAlign: 'center'
    }}>
      <p style={{ fontSize: '0.85rem', fontWeight: 700, color: '#22d3ee', marginBottom: '10px' }}>
        Scan & Pay Directly to Owner
      </p>

      <div style={{
        backgroundColor: '#ffffff',
        padding: '12px',
        borderRadius: '10px',
        display: 'inline-block'
      }}>
        <QRCodeCanvas value={upiLink} size={170} level="H" />
      </div>

      <p style={{ color: '#ffffff', fontWeight: 800, fontSize: '1.1rem', marginTop: '10px' }}>
        ₹{amount}
      </p>
      <p style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '4px' }}>
        UPI ID: <span style={{ color: '#67e8f9' }}>{upiId}</span>
      </p>

      <a
        href={upiLink}
        style={{
          marginTop: '12px',
          display: 'inline-block',
          width: '100%',
          padding: '10px 16px',
          borderRadius: '8px',
          backgroundColor: '#06b6d4',
          color: '#0f172a',
          fontWeight: 700,
          fontSize: '0.85rem',
          textDecoration: 'none'
        }}
      >
        Pay via PhonePe / GPay / Paytm
      </a>
    </div>
  );
};

export default OwnerPaymentQR;
