import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ChevronDown, Bell, ShoppingBag, Search, Store, Package, Navigation } from 'lucide-react';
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
import bagImg from '../../assets/bag.png';

const SLIDES = [
  { id: 1, bg: '#dfd9cc', isRealBag: true },
  { id: 2, bg: '#cfe3d4', badge: 'Local & Fresh', title: 'Nearby Trusted Shops', subtitle: 'Browse real inventory from stores around you', isRealBag: false },
  { id: 3, bg: '#d4e2f0', badge: 'Instant Pickup', title: 'Swift & Safe', subtitle: 'Reserve online & pick up without waiting', isRealBag: false },
];

const FEATURE_CARDS = [
  { id: 'eco', label: 'Eco Friendly', detail: 'Support local neighborhood stores with zero-waste pickup.' },
  { id: 'safe', label: 'Swift & Safe', detail: 'Verified local merchants with instant item reservation.' },
  { id: '247', label: '24/7 Access', detail: 'Check live store stock and prices anytime, anywhere.' },
];

function extractArray(response, fieldName) {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response[fieldName])) return response[fieldName];
  if (Array.isArray(response.data)) return response.data;
  if (response.data && Array.isArray(response.data[fieldName])) return response.data[fieldName];
  return [];
}

export const ExploreShopsScreen = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { coords, locationName, radiusKm, detectLocation, isDetecting } = useLocation();
  const { isProductSaved, toggleSaveProduct, isShopSaved, toggleSaveShop } = useSaved();
  const { isHindi } = useLanguage();
  const { cartCount, openCart } = useCart();

  // New UI States
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeCard, setActiveCard] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Real Marketplace Data States
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFeedTab, setActiveFeedTab] = useState('products'); // 'products' | 'shops'
  const [inspectedProduct, setInspectedProduct] = useState(null);
  const [inspectedShop, setInspectedShop] = useState(null);

  // Fetch real shops & products from backend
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
        limit: 24,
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

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % SLIDES.length);

  return (
    <AppLayout hideHeader={true}>
      {/* Original SideDrawer with Profile, Reservations, Khata, Saved, Settings */}
      <SideDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div style={{ minHeight: '100dvh', background: '#fafaf9', paddingBottom: '80px', fontFamily: "'Inter', system-ui, sans-serif" }}>
        {/* Custom ShopSilo Header + Real Location + SideDrawer Trigger */}
        <header style={{ position: 'sticky', top: 0, background: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', zIndex: 30 }}>
          <div style={{ maxWidth: '960px', margin: '0 auto', padding: '12px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              {/* Left: Menu Drawer Button + Geometric S Emblem + ShopSilo Brand */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open Menu"
                  style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f4f4f5', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', cursor: 'pointer' }}
                >
                  <span style={{ width: '16px', height: '2px', background: '#1c1917', borderRadius: '2px' }} />
                  <span style={{ width: '16px', height: '2px', background: '#1c1917', borderRadius: '2px' }} />
                  <span style={{ width: '12px', height: '2px', background: '#1c1917', borderRadius: '2px', alignSelf: 'flex-start', marginLeft: '10px' }} />
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'linear-gradient(135deg, #0f172a, #082f49)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="18" height="18" viewBox="0 0 48 48" fill="none">
                      <path d="M34 13.5C34 10.4624 31.5376 8 28.5 8H19.5C15.3579 8 12 11.3579 12 15.5C12 19.6421 15.3579 23 19.5 23H28.5C30.433 23 32 24.567 32 26.5" stroke="#38bdf8" strokeWidth="5.2" strokeLinecap="round" />
                      <path d="M14 34.5C14 37.5376 16.4624 40 19.5 40H28.5C32.6421 40 36 36.6421 36 32.5C36 28.3579 32.6421 25 28.5 25H19.5C17.567 25 16 23.433 16 21.5" stroke="#14b8a6" strokeWidth="5.2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div style={{ fontSize: '21px', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1 }}>
                    <span style={{ color: '#115e59' }}>Shop</span>
                    <span style={{ color: '#d97706' }}>Silo</span>
                  </div>
                </div>
              </div>

              {/* Right: Location Pill + Real Cart + Profile Avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={detectLocation}
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: '9999px', background: '#f0fdfa', border: '1px solid #ccfbf1', color: '#115e59', fontSize: '11px', fontWeight: 600, cursor: 'pointer', maxWidth: '125px' }}
                >
                  <MapPin size={13} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {isDetecting ? 'Detecting...' : (locationName || 'Detect')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={openCart}
                  aria-label="Open Cart"
                  style={{ position: 'relative', width: '36px', height: '36px', borderRadius: '9999px', background: '#f0fdfa', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#115e59', cursor: 'pointer' }}
                >
                  <ShoppingBag size={17} />
                  {cartCount > 0 && (
                    <span style={{ position: 'absolute', top: '-3px', right: '-3px', width: '17px', height: '17px', borderRadius: '9999px', background: '#d97706', color: '#fff', fontSize: '10px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {cartCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => navigate(isAuthenticated ? '/profile' : '/login')}
                  style={{ width: '34px', height: '34px', borderRadius: '9999px', background: '#115e59', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  {isAuthenticated ? (user?.full_name?.[0] || user?.email?.[0] || 'U').toUpperCase() : 'In'}
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ color: '#57534e', position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isHindi ? 'पास की दुकानें या सामान खोजें...' : 'Search nearby shops, products...'}
                style={{ width: '100%', height: '40px', paddingLeft: '38px', paddingRight: '30px', background: '#f4f4f5', borderRadius: '14px', border: '1px solid #d6d3d1', fontSize: '14px', color: '#1c1917', boxSizing: 'border-box', outline: 'none' }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', fontSize: '16px', fontWeight: 700, color: '#78716c', cursor: 'pointer' }}
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </header>

        <main style={{ maxWidth: '960px', margin: '0 auto' }}>
          {/* Hero Bag Carousel */}
          <div style={{ position: 'relative', height: '220px', background: '#dfd9cc', overflow: 'hidden', userSelect: 'none' }}>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Slide next"
              style={{ position: 'absolute', left: '-56px', top: '50%', transform: 'translateY(-50%) rotate(45deg)', width: '112px', height: '112px', background: 'rgba(168, 162, 158, 0.9)', border: '6px solid #000', cursor: 'pointer', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <span style={{ transform: 'rotate(-45deg) translate(20px, -20px)', color: '#fff', fontWeight: 700, fontSize: '16px' }}>›</span>
            </button>

            <div style={{ display: 'flex', height: '100%', transition: 'transform 0.5s ease-out', transform: `translateX(-${currentSlide * 85}%)` }}>
              {SLIDES.map((slide, idx) => (
                <div
                  key={slide.id}
                  onClick={() => setCurrentSlide(idx)}
                  style={{ width: '85%', flexShrink: 0, height: '100%', background: slide.bg, borderRight: '2px solid rgba(255,255,255,0.6)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', cursor: 'pointer', overflow: 'hidden' }}
                >
                  {slide.isRealBag ? (
                    <img src={bagImg} alt="ShopSilo Bag" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  ) : (
                    <div style={{ padding: '0 24px' }}>
                      <span style={{ padding: '2px 10px', borderRadius: '9999px', background: 'rgba(0,0,0,0.1)', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', color: '#292524' }}>
                        {slide.badge}
                      </span>
                      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#1c1917', margin: '8px 0 4px' }}>{slide.title}</h2>
                      <p style={{ fontSize: '12px', color: '#44403c', margin: 0 }}>{slide.subtitle}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Why ShopSilo ? Section */}
          <div style={{ background: '#44403c', padding: '14px 16px' }}>
            <h3 style={{ color: '#fef9c3', fontSize: '15px', fontWeight: 600, margin: '0 0 10px 2px' }}>Why ShopSilo ?</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setActiveCard(activeCard?.id === 'eco' ? null : FEATURE_CARDS[0])}
                style={{ height: '76px', borderRadius: '12px', background: '#ffffff', padding: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: activeCard?.id === 'eco' ? '2px solid #fbbf24' : 'none', cursor: 'pointer' }}
              >
                <span style={{ fontSize: '18px' }}>🌿</span>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#292524', marginTop: '4px' }}>Eco Friendly</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveCard(activeCard?.id === 'safe' ? null : FEATURE_CARDS[1])}
                style={{ height: '76px', borderRadius: '12px', background: '#115e59', padding: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: activeCard?.id === 'safe' ? '2px solid #fbbf24' : 'none', cursor: 'pointer' }}
              >
                <span style={{ fontSize: '18px' }}>🛡️</span>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#ffffff', marginTop: '4px' }}>Swift & Safe</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveCard(activeCard?.id === '247' ? null : FEATURE_CARDS[2])}
                style={{ height: '76px', borderRadius: '12px', background: 'rgba(28,25,23,0.75)', border: activeCard?.id === '247' ? '2px solid #fbbf24' : '1px solid rgba(255,255,255,0.15)', padding: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#fcd34d', border: '1px solid rgba(252,211,77,0.6)', borderRadius: '9999px', padding: '2px 8px' }}>24/7</span>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#fef9c3', marginTop: '4px' }}>Always Open</span>
              </button>
            </div>

            {activeCard && (
              <div style={{ marginTop: '10px', padding: '8px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.95)', fontSize: '12px', color: '#292524', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>{activeCard.detail}</span>
                <button onClick={() => setActiveCard(null)} style={{ marginLeft: '8px', background: 'none', border: 'none', fontWeight: 700, color: '#78716c', cursor: 'pointer' }}>×</button>
              </div>
            )}
          </div>

          {/* Real Marketplace Toggle: Products vs Nearby Shops */}
          <div style={{ padding: '16px' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <button
                type="button"
                onClick={() => setActiveFeedTab('products')}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '12px',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  background: activeFeedTab === 'products' ? '#115e59' : '#e7e5e4',
                  color: activeFeedTab === 'products' ? '#ffffff' : '#44403c',
                }}
              >
                <Package size={16} />
                <span>{isHindi ? `सामान (${filteredProducts.length})` : `Products (${filteredProducts.length})`}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFeedTab('shops')}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '12px',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  background: activeFeedTab === 'shops' ? '#115e59' : '#e7e5e4',
                  color: activeFeedTab === 'shops' ? '#ffffff' : '#44403c',
                }}
              >
                <Store size={16} />
                <span>{isHindi ? `दुकानें (${filteredShops.length})` : `Shops (${filteredShops.length})`}</span>
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#78716c', fontSize: '14px' }}>
                {isHindi ? 'लोड हो रहा है...' : 'Loading nearby marketplace...'}
              </div>
            ) : activeFeedTab === 'products' ? (
              filteredProducts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 16px', background: '#fff', borderRadius: '16px', border: '1px solid #e7e5e4' }}>
                  <p style={{ fontWeight: 600, color: '#44403c', margin: 0 }}>
                    {isHindi ? 'कोई सामान नहीं मिला' : 'No products found nearby'}
                  </p>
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
              <div style={{ textAlign: 'center', padding: '40px 16px', background: '#fff', borderRadius: '16px', border: '1px solid #e7e5e4' }}>
                <p style={{ fontWeight: 600, color: '#44403c', margin: 0 }}>
                  {isHindi ? 'कोई दुकान नहीं मिली' : 'No shops found nearby'}
                </p>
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
          </div>
        </main>
      </div>

      {/* Real Product & Shop Detail Modals */}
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
