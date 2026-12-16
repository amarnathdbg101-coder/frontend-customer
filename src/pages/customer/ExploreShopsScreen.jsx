import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  ChevronDown,
  ChevronRight,
  ShoppingBag,
  Search,
  Store,
  Package,
  Compass,
  Zap,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { shopApi } from '../../api/shop.api';
import { productApi } from '../../api/product.api';
import { AppLayout } from '../../components/layout/AppLayout';
import { SideDrawer } from '../../components/layout/SideDrawer';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import { useSaved } from '../../context/SavedContext';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { ProductCard } from '../../components/cards/ProductCard';
import { ShopCard } from '../../components/cards/ShopCard';
import { ProductDetailModal } from '../../components/common/ProductDetailModal';
import { ShopDetailModal } from '../../components/common/ShopDetailModal';
import { calculateDistanceKm } from '../../utils/distance';

const RADIUS_OPTIONS = [
  { label: '1 km', labelHi: '1 किमी', value: 1 },
  { label: '2 km', labelHi: '2 किमी', value: 2 },
  { label: '5 km', labelHi: '5 किमी', value: 5 },
  { label: '10 km', labelHi: '10 किमी', value: 10 },
  { label: 'All India', labelHi: 'पूरा भारत (All)', value: 0 },
];

const HERO_SLIDES = [
  {
    id: 'swift',
    badge: 'INSTANT PICKUP',
    title: 'Swift & Safe',
    subtitle: 'Reserve online & pick up without waiting',
    cta: 'Explore Stores',
    bg: 'linear-gradient(135deg, #fdf3e7 0%, #faebd7 100%)',
    badgeBg: '#fde68a',
    badgeColor: '#b45309',
    illustration: 'dukan',
  },
  {
    id: 'local',
    badge: 'VERIFIED SHOPS',
    title: 'Nearby Trusted Stores',
    subtitle: 'Check real-time stock and prices around your area',
    cta: 'Browse Products',
    bg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
    badgeBg: '#a7f3d0',
    badgeColor: '#065f46',
    illustration: 'verified',
  },
  {
    id: 'khata',
    badge: 'DIGITAL KHATA',
    title: 'Easy Store Credit',
    subtitle: 'Track your neighborhood store ledger transparently',
    cta: 'Explore Stores',
    bg: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    badgeBg: '#bfdbfe',
    badgeColor: '#1e40af',
    illustration: 'deals',
  },
  {
    id: 'eco',
    badge: 'ZERO WAITING',
    title: 'Direct Local Pickup',
    subtitle: 'Support local shopkeepers with zero delivery fees',
    cta: 'Browse Products',
    bg: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
    badgeBg: '#ddd6fe',
    badgeColor: '#5b21b6',
    illustration: 'pickup',
  },
];

function extractArray(response, fieldName) {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response[fieldName])) return response[fieldName];
  if (Array.isArray(response.data)) return response.data;
  if (response.data && Array.isArray(response.data[fieldName])) return response.data[fieldName];
  return [];
}

const DukanVectorArt = () => (
  <svg width="132" height="104" viewBox="0 0 160 125" fill="none" aria-hidden="true">
    {/* Soft ground shadow */}
    <ellipse cx="82" cy="114" rx="68" ry="6" fill="#e7d5be" />
    {/* Store Building */}
    <rect x="26" y="42" width="76" height="68" rx="4" fill="#fff7ed" stroke="#9a3412" strokeWidth="2.2" />
    {/* DUKAN Signboard */}
    <rect x="40" y="14" width="48" height="18" rx="4" fill="#fef3c7" stroke="#9a3412" strokeWidth="2.2" />
    <text x="64" y="26" textAnchor="middle" fill="#9a3412" fontSize="9.5" fontWeight="800" fontFamily="sans-serif">
      DUKAN
    </text>
    {/* Striped Awning */}
    <path d="M20 42 L28 32 H100 L108 42 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="2" />
    <path d="M36 32 L32 42 H46 L48 32 Z" fill="#fff7ed" />
    <path d="M60 32 L58 42 H72 L70 32 Z" fill="#fff7ed" />
    <path d="M84 32 L84 42 H98 L92 32 Z" fill="#fff7ed" />
    {/* Store Counter & Shopkeeper */}
    <rect x="34" y="72" width="52" height="38" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
    <circle cx="52" cy="57" r="6.5" fill="#fdba74" stroke="#9a3412" strokeWidth="1.8" />
    <path d="M42 72 C42 65 62 65 62 72" fill="#115e59" stroke="#9a3412" strokeWidth="1.8" />
    {/* Customer Receiving Bag */}
    <circle cx="88" cy="54" r="6.5" fill="#fdba74" stroke="#9a3412" strokeWidth="1.8" />
    <path d="M78 75 C78 65 98 65 98 75 V110 H78 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="1.8" />
    <rect x="65" y="68" width="12" height="14" rx="2" fill="#fbbf24" stroke="#9a3412" strokeWidth="1.8" />
    {/* Orange Delivery Scooter */}
    <circle cx="114" cy="103" r="8" fill="#334155" stroke="#9a3412" strokeWidth="2" />
    <circle cx="114" cy="103" r="3" fill="#cbd5e1" />
    <circle cx="142" cy="103" r="8" fill="#334155" stroke="#9a3412" strokeWidth="2" />
    <circle cx="142" cy="103" r="3" fill="#cbd5e1" />
    <path d="M108 98 H134 L138 78 H128 L124 90 H110 Z" fill="#f97316" stroke="#9a3412" strokeWidth="2" strokeLinejoin="round" />
    <rect x="131" y="70" width="10" height="5" rx="2" fill="#fef3c7" stroke="#9a3412" strokeWidth="1.8" />
  </svg>
);

export const ExploreShopsScreen = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { coords, locationName, radiusKm, setRadiusKm, detectLocation, isDetecting } = useLocation();
  const { isProductSaved, toggleSaveProduct, isShopSaved, toggleSaveShop } = useSaved();
  const { isHindi, setLanguage } = useLanguage();
  const { cartCount, openCart } = useCart();

  // UI States
  const [currentSlide, setCurrentSlide] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showRadiusDropdown, setShowRadiusDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFeedTab, setActiveFeedTab] = useState('products'); // 'products' | 'shops'

  // Backend Marketplace Data
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inspectedProduct, setInspectedProduct] = useState(null);
  const [inspectedShop, setInspectedShop] = useState(null);

  const loadMarketplaceData = useCallback(async () => {
    setLoading(true);
    try {
      const isAllIndia = radiusKm === 0;
      const hasCoords = Boolean(coords?.lat && coords?.lng);
      const params = {
        lat: !isAllIndia && hasCoords ? coords.lat : undefined,
        lng: !isAllIndia && hasCoords ? coords.lng : undefined,
        radius_km: !isAllIndia ? radiusKm : undefined,
        all_india: isAllIndia ? 'true' : undefined,
        page: 1,
        limit: 30,
      };

      const [shopsRes, prodsRes] = await Promise.allSettled([
        shopApi.listPublicShops(params),
        !isAllIndia && hasCoords
          ? productApi.findNearbyProducts(params)
          : productApi.listProducts(params),
      ]);

      if (shopsRes.status === 'fulfilled') {
        setShops(extractArray(shopsRes.value, 'shops'));
      }
      if (prodsRes.status === 'fulfilled') {
        const raw = extractArray(prodsRes.value, 'products');
        setProducts(raw.map((p) => ({ ...p, id: p.id || p.product_id })));
      }
    } catch (err) {
      console.error('Marketplace load error:', err);
    } finally {
      setLoading(false);
    }
  }, [coords?.lat, coords?.lng, radiusKm]);

  useEffect(() => {
    loadMarketplaceData();
  }, [loadMarketplaceData]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (!q) return true;
      return (
        (p.name || '').toLowerCase().includes(q) ||
        (p.shop_name || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery]);

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shops.filter((s) => {
      const distKm = calculateDistanceKm(coords?.lat, coords?.lng, s.latitude, s.longitude);
      s._distKm = distKm;
      if (!q) return true;
      return (
        (s.name || '').toLowerCase().includes(q) ||
        (s.address || '').toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q)
      );
    });
  }, [shops, searchQuery, coords?.lat, coords?.lng]);

  const activeSlide = HERO_SLIDES[currentSlide];

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const activeRadiusLabel = useMemo(() => {
    if (radiusKm === 0) return isHindi ? 'पूरा भारत' : 'All India';
    return `${radiusKm} km`;
  }, [radiusKm, isHindi]);

  return (
    <AppLayout hideHeader={true}>
      <SideDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div
        style={{
          minHeight: '100dvh',
          background: '#f8fafc',
          paddingBottom: '88px',
          fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
          color: '#0f172a',
        }}
      >
        {/* Top Clean White Header */}
        <header
          style={{
            position: 'sticky',
            top: 0,
            background: '#ffffff',
            borderBottom: '1px solid #f1f5f9',
            zIndex: 30,
          }}
        >
          <div style={{ maxWidth: '760px', margin: '0 auto', padding: '12px 16px 14px' }}>
            {/* Top Row: Menu + ShopSilo Brand + Language/Cart/Profile */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open menu"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '10px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '3.5px',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ width: '15px', height: '1.8px', background: '#334155', borderRadius: '2px' }} />
                  <span style={{ width: '15px', height: '1.8px', background: '#334155', borderRadius: '2px' }} />
                  <span style={{ width: '11px', height: '1.8px', background: '#334155', borderRadius: '2px', alignSelf: 'flex-start', marginLeft: '9px' }} />
                </button>

                <div
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFeedTab('products');
                  }}
                  style={{ fontSize: '21px', fontWeight: 800, letterSpacing: '-0.02em', cursor: 'pointer', lineHeight: 1 }}
                >
                  <span style={{ color: '#2b6cb0' }}>Shop</span>
                  <span style={{ color: '#d97706' }}>Silo</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setLanguage(isHindi ? 'en' : 'hi')}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '9999px',
                    background: '#f1f5f9',
                    border: '1px solid #e2e8f0',
                    color: '#334155',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {isHindi ? 'EN' : 'हिन्दी'}
                </button>

                <button
                  type="button"
                  onClick={openCart}
                  aria-label="Cart"
                  style={{
                    position: 'relative',
                    width: '34px',
                    height: '34px',
                    borderRadius: '9999px',
                    background: '#f1f5f9',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#1e293b',
                    cursor: 'pointer',
                  }}
                >
                  <ShoppingBag size={16} />
                  {cartCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '-3px',
                        right: '-3px',
                        width: '16px',
                        height: '16px',
                        borderRadius: '9999px',
                        background: '#d97706',
                        color: '#fff',
                        fontSize: '10px',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {cartCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => navigate(isAuthenticated ? '/profile' : '/login')}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '9999px',
                    background: '#2f6f5e',
                    color: '#fff',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isAuthenticated ? (user?.full_name?.[0] || user?.email?.[0] || 'U').toUpperCase() : 'In'}
                </button>
              </div>
            </div>

            {/* Full-Width Rounded Search Bar */}
            <div style={{ position: 'relative' }}>
              <Search
                size={16}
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
                placeholder={isHindi ? 'पास की दुकानें या सामान खोजें...' : 'Search nearby shops or products...'}
                style={{
                  width: '100%',
                  height: '42px',
                  paddingLeft: '40px',
                  paddingRight: '32px',
                  background: '#f8fafc',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  fontSize: '13.5px',
                  color: '#0f172a',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    fontSize: '16px',
                    color: '#64748b',
                    cursor: 'pointer',
                  }}
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main style={{ maxWidth: '760px', margin: '0 auto', padding: '14px 16px' }}>
          {/* Location & Radius Pills Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', position: 'relative' }}>
            <button
              type="button"
              onClick={detectLocation}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: '9999px',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                color: '#334155',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                maxWidth: '210px',
              }}
            >
              <MapPin size={14} color="#64748b" style={{ flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {isDetecting
                  ? (isHindi ? 'खोज रहा है...' : 'Detecting...')
                  : locationName || (isHindi ? 'लोकेशन' : 'Location')}
              </span>
            </button>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setShowRadiusDropdown((prev) => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 14px',
                  borderRadius: '9999px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  color: '#334155',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                }}
              >
                <Compass size={14} color="#64748b" />
                <span>{activeRadiusLabel}</span>
                <ChevronDown size={13} color="#64748b" />
              </button>

              {showRadiusDropdown && (
                <div
                  style={{
                    position: 'absolute',
                    top: '40px',
                    left: 0,
                    minWidth: '150px',
                    background: '#ffffff',
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 12px 28px rgba(15,23,42,0.12)',
                    padding: '6px',
                    zIndex: 40,
                  }}
                >
                  {RADIUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setRadiusKm(opt.value);
                        setShowRadiusDropdown(false);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        background: radiusKm === opt.value ? '#f0fdf4' : 'transparent',
                        color: radiusKm === opt.value ? '#166534' : '#334155',
                        fontSize: '12.5px',
                        fontWeight: radiusKm === opt.value ? 700 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>{isHindi ? opt.labelHi : opt.label}</span>
                      {radiusKm === opt.value && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Warm Peach Hero Promo Banner Card (Matches Screenshot) */}
          <div
            style={{
              position: 'relative',
              background: activeSlide.bg,
              borderRadius: '20px',
              border: '1px solid rgba(217, 119, 6, 0.16)',
              padding: '20px 20px 16px',
              marginBottom: '18px',
              boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
              transition: 'background 0.3s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              {/* Left Copy */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 10px',
                    borderRadius: '9999px',
                    background: activeSlide.badgeBg,
                    color: activeSlide.badgeColor,
                    fontSize: '10px',
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                    marginBottom: '10px',
                  }}
                >
                  <Zap size={11} />
                  <span>{activeSlide.badge}</span>
                </span>

                <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
                  {activeSlide.title}
                </h2>
                <p style={{ fontSize: '12.5px', color: '#475569', margin: '0 0 14px', lineHeight: 1.4 }}>
                  {activeSlide.subtitle}
                </p>

                <button
                  type="button"
                  onClick={() => setActiveFeedTab(activeSlide.cta === 'Explore Stores' ? 'shops' : 'products')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: '#0f172a',
                    cursor: 'pointer',
                  }}
                >
                  <span>{activeSlide.cta}</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Right Illustration */}
              <div style={{ flexShrink: 0 }}>
                {activeSlide.illustration === 'dukan' ? (
                  <DukanVectorArt />
                ) : (
                  <div
                    style={{
                      width: '104px',
                      height: '92px',
                      borderRadius: '16px',
                      background: 'rgba(255,255,255,0.75)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {activeSlide.illustration === 'verified' && <ShieldCheck size={44} color="#059669" />}
                    {activeSlide.illustration === 'deals' && <Sparkles size={44} color="#2563eb" />}
                    {activeSlide.illustration === 'pickup' && <Store size={44} color="#7c3aed" />}
                  </div>
                )}
              </div>
            </div>

            {/* Right Floating Next Arrow Button */}
            <button
              type="button"
              onClick={handleNextSlide}
              aria-label="Next slide"
              style={{
                position: 'absolute',
                right: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '30px',
                height: '30px',
                borderRadius: '9999px',
                background: 'rgba(255, 255, 255, 0.92)',
                border: '1px solid rgba(0,0,0,0.08)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#334155',
                cursor: 'pointer',
              }}
            >
              <ChevronRight size={16} />
            </button>

            {/* Bottom Carousel Dots */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '8px' }}>
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  style={{
                    height: '5px',
                    width: idx === currentSlide ? '18px' : '5px',
                    borderRadius: '9999px',
                    border: 'none',
                    background: idx === currentSlide ? '#1e293b' : 'rgba(30,41,59,0.25)',
                    padding: 0,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                />
              ))}
            </div>
          </div>

          {/* 2-Column Pill Tabs: सामान (Products) & दुकानें (Shops) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
            <button
              type="button"
              onClick={() => setActiveFeedTab('products')}
              style={{
                height: '42px',
                borderRadius: '12px',
                border: activeFeedTab === 'products' ? 'none' : '1px solid #e2e8f0',
                background: activeFeedTab === 'products' ? '#2f6f5e' : '#f1f5f9',
                color: activeFeedTab === 'products' ? '#ffffff' : '#475569',
                fontSize: '13px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <Package size={15} />
              <span>
                {isHindi ? `सामान (${filteredProducts.length})` : `Products (${filteredProducts.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFeedTab('shops')}
              style={{
                height: '42px',
                borderRadius: '12px',
                border: activeFeedTab === 'shops' ? 'none' : '1px solid #e2e8f0',
                background: activeFeedTab === 'shops' ? '#2f6f5e' : '#f1f5f9',
                color: activeFeedTab === 'shops' ? '#ffffff' : '#475569',
                fontSize: '13px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <Store size={15} />
              <span>
                {isHindi ? `दुकानें (${filteredShops.length})` : `Shops (${filteredShops.length})`}
              </span>
            </button>
          </div>

          {/* Marketplace Content / Empty State Card */}
          {loading ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '44px 16px',
                textAlign: 'center',
                color: '#64748b',
                fontSize: '13.5px',
              }}
            >
              {isHindi ? 'लोड हो रहा है...' : 'Loading nearby marketplace...'}
            </div>
          ) : activeFeedTab === 'products' ? (
            filteredProducts.length === 0 ? (
              <div
                style={{
                  background: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  padding: '36px 16px',
                  textAlign: 'center',
                }}
              >
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#334155', margin: '0 0 12px' }}>
                  {radiusKm > 0
                    ? (isHindi ? `${radiusKm} किमी में कोई सामान नहीं मिला` : `No products found within ${radiusKm} km`)
                    : (isHindi ? 'कोई सामान नहीं मिला' : 'No products found')}
                </p>
                {radiusKm !== 0 && (
                  <button
                    type="button"
                    onClick={() => setRadiusKm(0)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '10px',
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      color: '#1e293b',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {isHindi ? 'पूरा भारत (All) देखें' : 'View All India'}
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: '12px' }}>
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isSaved={isProductSaved(product.id)}
                    onToggleSave={() => toggleSaveProduct(product)}
                    onClick={() => setInspectedProduct(product)}
                  />
                ))}
              </div>
            )
          ) : filteredShops.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '36px 16px',
                textAlign: 'center',
              }}
            >
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#334155', margin: '0 0 12px' }}>
                {radiusKm > 0
                  ? (isHindi ? `${radiusKm} किमी में कोई दुकान नहीं मिली` : `No shops found within ${radiusKm} km`)
                  : (isHindi ? 'कोई दुकान नहीं मिली' : 'No shops found')}
              </p>
              {radiusKm !== 0 && (
                <button
                  type="button"
                  onClick={() => setRadiusKm(0)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '10px',
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    color: '#1e293b',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {isHindi ? 'पूरा भारत (All) देखें' : 'View All India'}
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
              {filteredShops.map((shop) => (
                <ShopCard
                  key={shop.id}
                  shop={shop}
                  isSaved={isShopSaved(shop.id)}
                  onToggleSave={() => toggleSaveShop(shop)}
                  onClick={() => setInspectedShop(shop)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Product & Shop Detail Modals */}
      {inspectedProduct && (
        <ProductDetailModal
          product={inspectedProduct}
          onClose={() => setInspectedProduct(null)}
        />
      )}
      {inspectedShop && (
        <ShopDetailModal
          shop={inspectedShop}
          onClose={() => setInspectedShop(null)}
        />
      )}
    </AppLayout>
  );
};

export default ExploreShopsScreen;
