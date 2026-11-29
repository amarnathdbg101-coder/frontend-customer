import React, { useState } from 'react';
import { Clock, Tag, ChevronDown, ChevronUp } from 'lucide-react';

/**
 * ShopStatusAndOffersBar
 * Renders only when actionable: store timing alert (closed/weekly off/closing soon)
 * or collapsible store offers strip. Renders nothing when store is open with no offers.
 */
export const ShopStatusAndOffersBar = ({
  shop,
  offers = [],
  isHindi = false,
}) => {
  const [showOffersExpanded, setShowOffersExpanded] = useState(false);
  const [copiedPromo, setCopiedPromo] = useState('');

  if (!shop) return null;

  const isClosed =
    shop.live_status === 'CLOSED' ||
    shop.live_status === 'WEEKLY_OFF' ||
    shop.is_open === false ||
    shop.is_currently_open === false;
  const isWeeklyOff = shop.live_status === 'WEEKLY_OFF';
  const isClosingSoon = !isClosed && shop.live_status === 'CLOSING_SOON';

  if (!isClosed && !isClosingSoon && offers.length === 0) {
    return null;
  }

  const handleCopyPromo = (code) => {
    if (!code || !navigator.clipboard) return;
    navigator.clipboard.writeText(code);
    setCopiedPromo(code);
    setTimeout(() => setCopiedPromo(''), 2000);
  };

  return (
    <>
      {isClosed && (
        <div
          role="alert"
          className={`storefront-notice-banner ${
            isWeeklyOff ? 'storefront-notice-banner--weekly-off' : 'storefront-notice-banner--closed'
          }`}
        >
          <Clock size={20} style={{ flexShrink: 0 }} />
          <div style={{ flex: 1, fontSize: '0.82rem', lineHeight: 1.4 }}>
            <strong>
              {isWeeklyOff
                ? (isHindi ? 'आज दुकान की साप्ताहिक छुट्टी है' : 'Store is on weekly off today')
                : (isHindi ? 'दुकान अभी बंद है' : 'Store is currently closed')}
            </strong>
            <span style={{ display: 'block', opacity: 0.9, marginTop: '2px', fontSize: '0.78rem' }}>
              {shop.status_message ||
                (isHindi
                  ? `दुकान का समय: ${shop.opening_time || '09:00'} - ${shop.closing_time || '21:00'}`
                  : `Opening hours: ${shop.opening_time || '09:00'} - ${shop.closing_time || '21:00'}`)}
            </span>
          </div>
        </div>
      )}

      {isClosingSoon && (
        <div role="status" className="storefront-notice-banner storefront-notice-banner--closing">
          <Clock size={20} style={{ flexShrink: 0 }} />
          <div style={{ flex: 1, fontSize: '0.82rem', lineHeight: 1.4 }}>
            <strong>{isHindi ? 'दुकान जल्द ही बंद होने वाली है!' : 'Store is closing soon!'}</strong>
            <span style={{ display: 'block', opacity: 0.9, marginTop: '2px', fontSize: '0.78rem' }}>
              {shop.status_message ||
                (isHindi
                  ? `दुकान ${shop.closing_time || '21:00'} पर बंद हो जाएगी।`
                  : `Store closes at ${shop.closing_time || '21:00'}.`)}
            </span>
          </div>
        </div>
      )}

      {offers.length > 0 && (
        <div style={{ margin: '8px 0 10px' }}>
          <button
            type="button"
            onClick={() => setShowOffersExpanded((prev) => !prev)}
            className="storefront-utility-pill storefront-utility-pill--offers"
            style={{ width: '100%' }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 800 }}>
              <Tag size={15} />
              <span>
                {isHindi ? `${offers.length} विशेष ऑफर उपलब्ध` : `${offers.length} Store Offers Available`}
              </span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', fontWeight: 800 }}>
              {showOffersExpanded ? (
                <>
                  {isHindi ? 'छुपाएं' : 'Hide'} <ChevronUp size={14} />
                </>
              ) : (
                <>
                  {isHindi ? 'देखें' : 'View'} <ChevronDown size={14} />
                </>
              )}
            </span>
          </button>

          {showOffersExpanded && (
            <div className="storefront-scroll-row" style={{ marginTop: '8px', gap: '10px' }}>
              {offers.map((offer) => {
                const isFlat = offer.discount_type === 'flat';
                const hasMinOrder = Number(offer.min_order_amount || 0) > 0;
                const hasPromo = Boolean(offer.promo_code);

                return (
                  <div
                    key={offer.id}
                    style={{
                      flex: '0 0 min(275px, 80vw)',
                      background: 'var(--bg-card, #ffffff)',
                      borderRadius: 'var(--radius-lg, 16px)',
                      border: '1px solid var(--border-subtle, #e7eaf0)',
                      boxShadow: 'var(--shadow-sm)',
                      padding: '14px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '3px',
                        background: 'linear-gradient(90deg, var(--color-primary) 0%, #7c3aed 50%, #db2777 100%)',
                      }}
                    />
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            padding: '3px 8px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--color-danger-light)',
                            color: 'var(--color-danger-text)',
                          }}
                        >
                          {isFlat
                            ? (isHindi ? `₹${offer.discount_value} की छूट` : `FLAT ₹${offer.discount_value} OFF`)
                            : `${offer.discount_value}% OFF`}
                        </span>
                        {offer.valid_day && (
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                            {offer.valid_day}
                          </span>
                        )}
                      </div>
                      <h4 style={{ margin: '0 0 4px', fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        {offer.title}
                      </h4>
                      {offer.description && (
                        <p style={{ margin: '0 0 8px', fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                          {offer.description}
                        </p>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', gap: '8px' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {hasMinOrder
                          ? (isHindi ? `न्यूनतम ऑर्डर ₹${offer.min_order_amount}` : `Min order ₹${offer.min_order_amount}`)
                          : (isHindi ? 'कोई न्यूनतम ऑर्डर नहीं' : 'No min order')}
                      </span>

                      {hasPromo && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyPromo(offer.promo_code);
                          }}
                          style={{
                            padding: '4px 10px',
                            borderRadius: '8px',
                            border: '1px solid var(--color-primary)',
                            backgroundColor: copiedPromo === offer.promo_code ? 'var(--color-success)' : 'var(--color-primary-light)',
                            color: copiedPromo === offer.promo_code ? '#ffffff' : 'var(--color-primary)',
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            flexShrink: 0,
                          }}
                        >
                          {copiedPromo === offer.promo_code ? (
                            <>✓ {isHindi ? 'कॉपी हो गया' : 'Copied'}</>
                          ) : (
                            <>
                              <Tag size={11} /> {offer.promo_code}
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default ShopStatusAndOffersBar;
