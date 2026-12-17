import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Tag,
  Copy,
  Check,
  Sparkles,
  Store,
  Clock,
  ArrowRight,
  Percent,
  Search,
  Image as ImageIcon,
} from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useLocation } from '../../context/LocationContext';
import { useLanguage } from '../../context/LanguageContext';

const DEAL_CATEGORIES = [
  { id: 'all', label: 'All Deals', labelHi: 'सभी डील्स' },
  { id: 'electronics', label: 'Electronics', labelHi: 'इलेक्ट्रॉनिक्स' },
  { id: 'grocery', label: 'Kirana & Grocery', labelHi: 'किराना' },
  { id: 'pharmacy', label: 'Pharmacy', labelHi: 'फार्मेसी' },
  { id: 'fashion', label: 'Fashion', labelHi: 'फैशन' },
  { id: 'home', label: 'Home & Kitchen', labelHi: 'होम एंड किचन' },
];

export const DealsScreen = () => {
  const navigate = useNavigate();
  const { locationName, radiusKm } = useLocation();
  const { isHindi } = useLanguage();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});

  // Connect your real deals API here
  useEffect(() => {
    setLoading(false);
    // Expected deal object structure from backend:
    // setDeals([
    //   {
    //     id: 'd1',
    //     shopId: 's1',
    //     shopName: 'Gupta Kirana Store',
    //     category: 'grocery',
    //     title: 'Flat ₹100 Off on Monthly Ration',
    //     subtitle: 'Valid on orders above ₹999 • 1.2 km away',
    //     code: 'SILO100',
    //     discountBadge: '₹100 OFF',
    //     expiresIn: 'Ends in 2 days',
    //     imageUrl: 'https://...', // Offer / Product image URL
    //   },
    // ]);
  }, [radiusKm]);

  const filteredDeals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deals.filter((deal) => {
      const matchCat = selectedCategory === 'all' || deal.category === selectedCategory;
      const matchQuery =
        !q ||
        (deal.title || '').toLowerCase().includes(q) ||
        (deal.shopName || deal.shop_name || '').toLowerCase().includes(q) ||
        (deal.code || '').toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [deals, selectedCategory, searchQuery]);

  const handleCopyCode = (code) => {
    if (!code) return;
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleImageError = (id) => {
    setBrokenImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <AppLayout
      title={isHindi ? 'डील्स और स्टोर कूपन' : 'Deals & Store Coupons'}
      subtitle={
        isHindi
          ? 'आस-पास की दुकानों से विशेष छूट और ऑफ़र'
          : 'Exclusive discounts & coupons from nearby stores'
      }
      showBack={true}
    >
      <div
        style={{
          minHeight: 'calc(100dvh - 130px)',
          background: '#f0f7ff',
          padding: '14px 16px 92px',
          fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
          color: '#a5ce6fa1',
        }}
      >
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', marginBottom: '12px' }}>
            <Search
              size={15}
              style={{
                color: '#d3d4d5',
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isHindi
                  ? 'कूपन कोड या दुकान का नाम खोजें...'
                  : 'Search coupons, offers, or store names...'
              }
              style={{
                width: '100%',
                height: '40px',
                paddingLeft: '38px',
                paddingRight: '14px',
                background: '#ffffff',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                fontSize: '13px',
                color: '#0f172a',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>

          {/* Horizontal Category Filter Pills */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              overflowX: 'auto',
              paddingBottom: '6px',
              marginBottom: '14px',
              scrollbarWidth: 'none',
            }}
          >
            {DEAL_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  style={{
                    flexShrink: 0,
                    padding: '7px 15px',
                    borderRadius: '9999px',
                    border: isActive ? 'none' : '1px solid #e2e8f0',
                    background: isActive ? '#c156afc2' : '#ffffff',
                    color: isActive ? '#ffffff' : '#cfa7f4',
                    fontSize: '12.5px',
                    fontWeight: isActive ? 700 : 600,
                    cursor: 'pointer',
                    boxShadow: isActive
                      ? '0 2px 8px rgba(168, 187, 215, 0.75)'
                      : '0 1px 2px rgba(0, 0, 0, 0.03)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {isHindi ? cat.labelHi : cat.label}
                </button>
              );
            })}
          </div>

          {/* Featured Store Offers Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, #57aab5 0%, #aed79995 100%)',
              borderRadius: '18px',
              padding: '16px 18px',
              marginBottom: '16px',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              boxShadow: '0 6px 18px rgba(17, 94, 89, 0.18)',
            }}
          >
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 9px',
                  borderRadius: '9999px',
                  background: 'rgba(69, 104, 179, 0.38)',
                  color: '#70b1dc',
                  fontSize: '10px',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  marginBottom: '6px',
                }}
              >
                <Sparkles size={11} />
                <span>{isHindi ? 'लोकल बचत' : 'LOCAL SAVINGS'}</span>
              </span>
              <h3 style={{ fontSize: '16px', fontWeight: 800, margin: '0 0 4px' }}>
                {isHindi
                  ? 'सीधे दुकान से पिकअप पर अतिरिक्त छूट'
                  : 'Extra Savings on Store Pickups'}
              </h3>
              <p style={{ fontSize: '12px', color: '#ccfbf1', margin: 0, lineHeight: 1.4 }}>
                {locationName
                  ? `${locationName} (${radiusKm === 0 ? 'All India' : `${radiusKm} km`})`
                  : isHindi
                  ? 'अपने क्षेत्र की दुकानों के कूपन अनलॉक करें'
                  : 'Unlock live promo codes from verified neighborhood shops'}
              </p>
            </div>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.53)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Percent size={24} color="#fcd34d" />
            </div>
          </div>

          {/* Deals List with Offer Photo OR Clean Empty State */}
          {loading ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '18px',
                border: '1px solid #e2e8f0',
                padding: '44px 16px',
                textAlign: 'center',
                color: '#ffffff',
                fontSize: '13.5px',
              }}
            >
              {isHindi ? 'ऑफ़र लोड हो रहे हैं...' : 'Loading active deals...'}
            </div>
          ) : filteredDeals.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '20px',
                border: '1px solid #e2e8f0',
                padding: '40px 20px',
                textAlign: 'center',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: '#f0fdfa',
                  border: '1px solid #ccfbf1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <Tag size={26} color="#ffffff" />
              </div>

              <h3
                style={{
                  fontSize: '16px',
                  fontWeight: 800,
                  color: '#0f172a',
                  margin: '0 0 6px',
                }}
              >
                {isHindi
                  ? 'अभी आस-पास कोई सक्रिय डील नहीं है'
                  : 'No Active Deals Nearby Right Now'}
              </h3>

              <p
                style={{
                  fontSize: '13px',
                  color: '#64748b',
                  margin: '0 auto 20px',
                  maxWidth: '300px',
                  lineHeight: 1.5,
                }}
              >
                {isHindi
                  ? 'आस-पास के दुकानदारों द्वारा पोस्ट किए गए विशेष ऑफ़र और कूपन यहाँ लाइव दिखाई देंगे।'
                  : 'Special deals and promo codes posted by neighborhood merchants will appear here live.'}
              </p>

              <button
                type="button"
                onClick={() => navigate('/')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 18px',
                  borderRadius: '12px',
                  background: '#d9e1b1',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(17, 94, 89, 0.2)',
                }}
              >
                <Store size={15} />
                <span>{isHindi ? 'नज़दीकी दुकानें देखें' : 'Explore Nearby Shops'}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredDeals.map((deal) => {
                const imgSrc = deal.imageUrl || deal.image_url || deal.banner_url;
                const showPhoto = Boolean(imgSrc) && !brokenImages[deal.id];
                const discountText = deal.discountBadge || deal.discount_badge || 'OFFER';

                return (
                  <div
                    key={deal.id}
                    style={{
                      background: '#ffffff',
                      borderRadius: '16px',
                      border: '1px solid #e2e8f0',
                      padding: '14px',
                      boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
                    }}
                  >
                    {/* Top Section: Offer Image + Details */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        marginBottom: '12px',
                      }}
                    >
                      {/* Offer Image Thumbnail with Amber Discount Badge */}
                      <div
                        style={{
                          position: 'relative',
                          width: '92px',
                          height: '92px',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          background: '#f1f5f9',
                          border: '1px solid #e2e8f0',
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {showPhoto ? (
                          <img
                            src={imgSrc}
                            alt={deal.title}
                            onError={() => handleImageError(deal.id)}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: '4px',
                              color: '#94a3b8',
                            }}
                          >
                            <ImageIcon size={22} />
                            <span style={{ fontSize: '9px', fontWeight: 700 }}>OFFER</span>
                          </div>
                        )}

                        <span
                          style={{
                            position: 'absolute',
                            top: '6px',
                            left: '6px',
                            padding: '2px 7px',
                            borderRadius: '6px',
                            background: '#d97706',
                            color: '#ffffff',
                            fontSize: '10px',
                            fontWeight: 800,
                            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
                          }}
                        >
                          {discountText}
                        </span>
                      </div>

                      {/* Right Deal Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span
                          style={{
                            display: 'block',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#d97706',
                            textTransform: 'uppercase',
                            letterSpacing: '0.03em',
                          }}
                        >
                          {deal.shopName || deal.shop_name}
                        </span>
                        <h4
                          style={{
                            fontSize: '15px',
                            fontWeight: 800,
                            color: '#2e4884',
                            margin: '3px 0 4px',
                            lineHeight: 1.3,
                          }}
                        >
                          {deal.title}
                        </h4>
                        <p
                          style={{
                            fontSize: '12px',
                            color: '#5e4051',
                            margin: '0 0 8px',
                            lineHeight: 1.4,
                          }}
                        >
                          {deal.subtitle || deal.description}
                        </p>

                        <button
                          type="button"
                          onClick={() => navigate('/')}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            fontSize: '12px',
                            fontWeight: 700,
                            color: '#3ec0b7',
                            cursor: 'pointer',
                          }}
                        >
                          <span>{isHindi ? 'ऑफ़र देखें' : 'View Offer'}</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Bottom Dashed Strip: Expiry + One-Tap Coupon Copy */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingTop: '10px',
                        borderTop: '1px dashed #cbd5e1',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '11.5px',
                          color: '#64748b',
                        }}
                      >
                        <Clock size={13} />
                        <span>{deal.expiresIn || deal.expires_in || 'Limited time'}</span>
                      </div>

                      {deal.code && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(deal.code)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            background: copiedCode === deal.code ? '#dcfce7' : '#f0fdfa',
                            border: '1px dashed #115e59',
                            color: copiedCode === deal.code ? '#166534' : '#115e59',
                            fontSize: '12px',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          <span>{deal.code}</span>
                          {copiedCode === deal.code ? <Check size={13} /> : <Copy size={13} />}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default DealsScreen;
