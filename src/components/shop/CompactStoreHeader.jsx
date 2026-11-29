import React from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Star,
  Store,
  Tag,
} from 'lucide-react';
import { getImageUrl } from '../../utils/imageUrl';
import { calculateDistanceKm, formatDistance } from '../../utils/distance';
import { OverflowMenu } from '../ui';

/**
 * CompactStoreHeader
 * Clean, dashboard-style specific-shop header inspired by modern quick-commerce apps.
 * Shows only essential identity & trust at a glance; tucks all secondary actions
 * (Store Info, Counter QR, WhatsApp, Directions, Compare, Offers, View Toggle) into the 3-dot menu.
 */
export const CompactStoreHeader = ({
  shop,
  productsCount = 0,
  offersCount = 0,
  coords = null,
  isHindi = false,
  menuItems = [],
  onOpenStoreInfo,
}) => {
  if (!shop) return null;

  const logoImage = shop.logo_url || shop.logo || shop.image;
  const storeName = shop.name || (isHindi ? 'स्थानीय दुकान' : 'Local Store');
  const storeType = shop.category || shop.store_type || '';
  const isVerified = shop.is_verified === true;

  let distanceText = shop.distance_text;
  if (
    !distanceText &&
    coords?.lat != null &&
    coords?.lng != null &&
    shop.latitude != null &&
    shop.longitude != null
  ) {
    const d = calculateDistanceKm(coords.lat, coords.lng, shop.latitude, shop.longitude);
    if (d != null) distanceText = formatDistance(d);
  }
  if (isHindi && distanceText?.includes('away')) {
    distanceText = distanceText.replace('away', 'दूर');
  }

  const isOpen = shop.is_currently_open ?? shop.is_open;
  const liveStatus =
    shop.live_status || (isOpen === true ? 'OPEN' : isOpen === false ? 'CLOSED' : 'OPEN');
  const isClosed = liveStatus === 'CLOSED' || liveStatus === 'WEEKLY_OFF';
  const isClosingSoon = liveStatus === 'CLOSING_SOON';

  const statusLabel = isClosed
    ? (liveStatus === 'WEEKLY_OFF'
        ? (isHindi ? 'साप्ताहिक छुट्टी' : 'Weekly Off')
        : (isHindi ? 'बंद है' : 'Closed'))
    : isClosingSoon
    ? (isHindi ? 'जल्द बंद' : 'Closing Soon')
    : (isHindi ? 'खुली है' : 'Open');

  const phoneDigits = shop.phone?.replace(/\D/g, '') || '';
  const phoneHref = phoneDigits ? `tel:${shop.phone}` : null;

  const rating = shop.rating ?? shop.avg_rating;

  return (
    <section className="compact-store-card" aria-label={storeName}>
      <div className="compact-store-main">
        {/* Left: Crisp Shop Logo */}
        <button
          type="button"
          onClick={onOpenStoreInfo}
          className="compact-store-logo-btn"
          aria-label={isHindi ? 'दुकान की जानकारी देखें' : 'View store details'}
        >
          {logoImage ? (
            <img
              src={getImageUrl(logoImage)}
              alt={storeName}
              className="compact-store-logo-img"
            />
          ) : (
            <Store size={24} color="var(--color-primary)" />
          )}
        </button>

        {/* Center: Name, Verified, Category, 1-line Trust Meta */}
        <div className="compact-store-info" onClick={onOpenStoreInfo} style={{ cursor: 'pointer' }}>
          <div className="compact-store-title-row">
            <h1 className="compact-store-name">{storeName}</h1>
            {isVerified && (
              <CheckCircle2
                size={16}
                color="var(--color-primary)"
                aria-label={isHindi ? 'सत्यापित' : 'Verified'}
                style={{ flexShrink: 0 }}
              />
            )}
          </div>

          <div className="compact-store-meta-row">
            <span
              className={`compact-store-status ${
                isClosed ? 'is-closed' : isClosingSoon ? 'is-closing' : 'is-open'
              }`}
            >
              <Clock size={11} />
              {statusLabel}
            </span>

            {rating && Number(rating) > 0 && (
              <span className="compact-store-meta-item">
                <Star size={12} fill="#f59e0b" color="#f59e0b" />
                <strong>{Number(rating).toFixed(1)}</strong>
              </span>
            )}

            {distanceText && (
              <span className="compact-store-meta-item">
                <MapPin size={12} />
                {distanceText}
              </span>
            )}

            {storeType && (
              <span className="compact-store-meta-muted">• {storeType}</span>
            )}

            {productsCount > 0 && (
              <span className="compact-store-meta-muted">
                • {productsCount} {isHindi ? 'सामान' : 'items'}
              </span>
            )}
          </div>
        </div>

        {/* Right: Quick Call + Three-Dot Overflow Menu */}
        <div className="compact-store-actions">
          {phoneHref && (
            <a
              href={phoneHref}
              className="storefront-icon-btn"
              title={isHindi ? 'कॉल करें' : 'Call Shop'}
              aria-label={isHindi ? 'दुकानदार को कॉल करें' : 'Call Shop'}
              style={{ width: '38px', height: '38px', color: 'var(--color-success)' }}
            >
              <Phone size={16} />
            </a>
          )}
          {menuItems.length > 0 && (
            <OverflowMenu
              items={menuItems}
              ariaLabel={isHindi ? 'अधिक विकल्प' : 'More store options'}
            />
          )}
        </div>
      </div>

      {/* Subtle 1-line offer badge ONLY when offers exist */}
      {offersCount > 0 && (
        <div className="compact-store-offer-strip">
          <Tag size={12} />
          <span>
            {isHindi
              ? `${offersCount} विशेष ऑफर उपलब्ध • तीन डॉट (⋮) मेन्यू में देखें`
              : `${offersCount} special offer${offersCount > 1 ? 's' : ''} available • View in ⋮ menu`}
          </span>
        </div>
      )}
    </section>
  );
};

export default CompactStoreHeader;
