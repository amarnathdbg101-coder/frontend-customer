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
} from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useLocation } from '../../context/LocationContext';
import { useLanguage } from '../../context/LanguageContext';

const DEAL_CATEGORIES = [
  { id: 'all', label: 'All Deals', labelHi: 'सभी डील्स' },
  { id: 'electronics', label: 'Electronics', labelHi: 'इलेक्ट्रॉनिक्स' },
  { id: 'grocery', label: 'Kirana & Grocery', labelHi: 'किराना' },
  { id: 'fashion', label: 'Fashion', labelHi: 'फैशन' },
  { id: 'food', label: 'Food & Bakery', labelHi: 'बेकरी और फ़ूड' },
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

  // Hook into your real deals API here if available
  useEffect(() => {
    setLoading(false);
    // Example structure when merchants post live deals:
    // setDeals([
    //   {
    //     id: 'd1',
    //     shopName: 'Gupta Kirana Store',
    //     category: 'grocery',
    //     title: 'Flat ₹100 Off on Monthly Ration',
    //     subtitle: 'Valid on orders above ₹999 • 1.2 km away',
    //     code: 'SILO100',
    //     discountBadge: '₹100 OFF',
    //     expiresIn: 'Ends in 2 days',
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
        (deal.shopName || '').toLowerCase().includes(q) ||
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
          background: '#f8fafc',
          padding: '14px 16px 92px',
          fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
          color: '#0f172a',
        }}
      >
        <div style={{ maxWidth: '760px', margin: '0 auto' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', marginBottom: '12px' }}>
            <Search
              size={15}
              style={{
                color: '#94a3b8',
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
                    background: isActive ? '#115e59' : '#ffffff',
                    color: isActive ? '#ffffff' : '#334155',
                    fontSize: '12.5px',
                    fontWeight: isActive ? 700 : 600,
                    cursor: 'pointer',
                    boxShadow: isActive
                      ? '0 2px 8px rgba(17, 94, 89, 0.22)'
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
              background: 'linear-gradient(135deg, #115e59 0%, #0f766e 100%)',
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
                  background: 'rgba(251, 191, 36, 0.22)',
                  color: '#fde68a',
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
                background: 'rgba(255, 255, 255, 0.14)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Percent size={24} color="#fcd34d" />
            </div>
          </div>

          {/* Deals List OR Upgraded Empty State Card */}
          {loading ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '18px',
                border: '1px solid #e2e8f0',
                padding: '44px 16px',
                textAlign: 'center',
                color: '#64748b',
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
                <Tag size={26} color="#115e59" />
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
                  background: '#115e59',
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
              {filteredDeals.map((deal) => (
                <div
                  key={deal.id}
                  style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    padding: '16px',
                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '10px',
                      marginBottom: '10px',
                    }}
                  >
                    <div>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: '#d97706',
                          textTransform: 'uppercase',
                          letterSpacing: '0.03em',
                        }}
                      >
                        {deal.shopName}
                      </span>
                      <h4
                        style={{
                          fontSize: '15px',
                          fontWeight: 800,
                          color: '#0f172a',
                          margin: '3px 0 4px',
                        }}
                      >
                        {deal.title}
                      </h4>
                      <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
                        {deal.subtitle}
                      </p>
                    </div>

                    <span
                      style={{
                        flexShrink: 0,
                        padding: '5px 10px',
                        borderRadius: '10px',
                        background: '#fef3c7',
                        color: '#b45309',
                        fontSize: '11.5px',
                        fontWeight: 800,
                      }}
                    >
                      {deal.discountBadge}
                    </span>
                  </div>

                  {/* Coupon Code Copy Strip */}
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
                      <span>{deal.expiresIn}</span>
                    </div>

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
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default DealsScreen;
