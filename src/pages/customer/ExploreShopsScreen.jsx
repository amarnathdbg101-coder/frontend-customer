import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Search,
  Store,
  Package,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Compass,
  ChevronDown,
  Navigation,
  X,
  Zap,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { shopApi } from '../../api/shop.api';
import { productApi } from '../../api/product.api';
import { AppLayout } from '../../components/layout/AppLayout';
import { SideDrawer } from '../../components/layout/SideDrawer';
import { useLocation } from '../../context/LocationContext';
import { useSaved } from '../../context/SavedContext';
import { useLanguage } from '../../context/LanguageContext';
import { localCache, CACHE_KEYS, DEFAULT_TTL } from '../../utils/localCache';
import { cacheEvents, CACHE_EVENTS } from '../../utils/cacheEvents';
import { useRealtimeStorefront } from '../../hooks/useRealtimeStorefront';
import { ProductCard } from '../../components/cards/ProductCard';
import { ShopCard } from '../../components/cards/ShopCard';
import { ShopDetailModal } from '../../components/common/ShopDetailModal';
import { ShopSiloLogo } from '../../components/common/ShopSiloLogo';
import { calculateDistanceKm } from '../../utils/distance';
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

const DukanVectorArt = () => (
  <svg width="132" height="104" viewBox="0 0 160 125" fill="none" aria-hidden="true">
    <ellipse cx="82" cy="114" rx="68" ry="6" fill="#e7d5be" />
    <rect x="26" y="42" width="76" height="68" rx="4" fill="#fff7ed" stroke="#9a3412" strokeWidth="2.2" />
    <rect x="40" y="14" width="48" height="18" rx="4" fill="#fef3c7" stroke="#9a3412" strokeWidth="2.2" />
    <text x="64" y="26" textAnchor="middle" fill="#9a3412" fontSize="9.5" fontWeight="800" fontFamily="sans-serif">
      DUKAN
    </text>
    <path d="M20 42 L28 32 H100 L108 42 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="2" />
    <path d="M36 32 L32 42 H46 L48 32 Z" fill="#fff7ed" />
    <path d="M60 32 L58 42 H72 L70 32 Z" fill="#fff7ed" />
    <path d="M84 32 L84 42 H98 L92 32 Z" fill="#fff7ed" />
    <rect x="34" y="72" width="52" height="38" fill="#fed7aa" stroke="#9a3412" strokeWidth="2" />
    <circle cx="52" cy="57" r="6.5" fill="#fdba74" stroke="#9a3412" strokeWidth="1.8" />
    <path d="M42 72 C42 65 62 65 62 72" fill="#115e59" stroke="#9a3412" strokeWidth="1.8" />
    <circle cx="88" cy="54" r="6.5" fill="#fdba74" stroke="#9a3412" strokeWidth="1.8" />
    <path d="M78 75 C78 65 98 65 98 75 V110 H78 Z" fill="#ea580c" stroke="#9a3412" strokeWidth="1.8" />
    <rect x="65" y="68" width="12" height="14" rx="2" fill="#fbbf24" stroke="#9a3412" strokeWidth="1.8" />
    <circle cx="114" cy="103" r="8" fill="#334155" stroke="#9a3412" strokeWidth="2" />
    <circle cx="114" cy="103" r="3" fill="#cbd5e1" />
    <circle cx="142" cy="103" r="8" fill="#334155" stroke="#9a3412" strokeWidth="2" />
    <circle cx="142" cy="103" r="3" fill="#cbd5e1" />
    <path d="M108 98 H134 L138 78 H128 L124 90 H110 Z" fill="#f97316" stroke="#9a3412" strokeWidth="2" strokeLinejoin="round" />
    <rect x="131" y="70" width="10" height="5" rx="2" fill="#fef3c7" stroke="#9a3412" strokeWidth="1.8" />
  </svg>
);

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
  const { coords, locationName, radiusKm, setRadiusKm, detectLocation, isDetecting, gpsError } = useLocation();
  const { isProductSaved, toggleSaveProduct, isShopSaved, toggleSaveShop } = useSaved();
  const { isHindi } = useLanguage();

  // UI States
  const [currentSlide, setCurrentSlide] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [customRangeInput, setCustomRangeInput] = useState('');
  const rangeMenuRef = useRef(null);
  const queryCacheRef = useRef(new Map());

  // Real Marketplace Data States
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [usingAllIndiaFallback, setUsingAllIndiaFallback] = useState(false);
  const [loadErrors, setLoadErrors] = useState({ products: false, shops: false });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFeedTab, setActiveFeedTab] = useState('products'); // 'products' | 'shops'
  const [inspectedShop, setInspectedShop] = useState(null);
  const loadMoreRef = useRef(null);

  // Fetch real shops & products from backend
  const lat = coords?.lat;
  const lng = coords?.lng;
  const PAGE_LIMIT = 24;
  const loadMarketplaceData = useCallback(async ({ force = false, silent = false } = {}) => {
    const isAllIndia = radiusKm === 0;
    const hasCoords = Boolean(lat && lng);
    const cacheKey = isAllIndia ? 'all' : `${lat || '0'}_${lng || '0'}_${radiusKm}`;
    const deviceShopsKey = `${CACHE_KEYS.SHOPS}_${cacheKey}`;
    const deviceProdsKey = `${CACHE_KEYS.PRODUCTS}_${cacheKey}`;

    // 1. 0ms Device Cache Hydration (localStorage/IndexedDB + in-memory)
    if (!force) {
      const memCached = queryCacheRef.current.get(cacheKey);
      if (memCached && Date.now() - memCached.ts < 180000) {
        setShops(memCached.shops);
        setProducts(memCached.products);
        setPage(1);
        setHasMore(memCached.hasMore ?? memCached.products.length >= PAGE_LIMIT);
        setUsingAllIndiaFallback(Boolean(memCached.fallback));
        setLoadErrors({ products: false, shops: false });
        setLoading(false);
        return;
      }

      const diskShops = localCache.get(deviceShopsKey);
      const diskProds = localCache.get(deviceProdsKey);
      if (Array.isArray(diskShops) && Array.isArray(diskProds) && (diskShops.length > 0 || diskProds.length > 0)) {
        setShops(diskShops);
        setProducts(diskProds);
        setPage(1);
        setHasMore(diskProds.length >= PAGE_LIMIT);
        setLoadErrors({ products: false, shops: false });
        setLoading(false);
        // Continue silently in background to revalidate fresh data (SWR)
        silent = true;
      }
    }

    if (!silent) {
      setLoading(true);
    }
    setLoadErrors({ products: false, shops: false });
    try {
      const params = {
        lat: !isAllIndia && hasCoords ? lat : undefined,
        lng: !isAllIndia && hasCoords ? lng : undefined,
        radius_km: !isAllIndia ? radiusKm : undefined,
        all_india: isAllIndia ? 'true' : undefined,
        page: 1,
        limit: PAGE_LIMIT,
      };

      const [shopsRes, prodsRes] = await Promise.allSettled([
        shopApi.listPublicShops(params),
        !isAllIndia && hasCoords
          ? productApi.findNearbyProducts(params)
          : productApi.listProducts(params),
      ]);

      const nextErrors = {
        shops: shopsRes.status === 'rejected',
        products: prodsRes.status === 'rejected',
      };

      let nextShops = shopsRes.status === 'fulfilled' ? extractArray(shopsRes.value, 'shops') : [];
      let nextProducts = prodsRes.status === 'fulfilled'
        ? extractArray(prodsRes.value, 'products').map((p) => ({ ...p, id: p.id || p.product_id }))
        : [];
      let fallbackUsed = false;
      let totalPages = prodsRes.status === 'fulfilled'
        ? (prodsRes.value?.total_pages || prodsRes.value?.data?.total_pages || 1)
        : 1;

      // Only fall back to All-India dataset if the geo endpoint failed (e.g. 500),
      // and then filter strictly by radiusKm client-side so selected range is honored.
      if (!isAllIndia && (nextErrors.shops || nextErrors.products)) {
        fallbackUsed = true;
        const allShopsDisk = localCache.get(`${CACHE_KEYS.SHOPS}_all`);
        const allProdsDisk = localCache.get(`${CACHE_KEYS.PRODUCTS}_all`);
        if (!force && Array.isArray(allShopsDisk) && Array.isArray(allProdsDisk) && (allShopsDisk.length > 0 || allProdsDisk.length > 0)) {
          if (nextErrors.shops) {
            nextShops = allShopsDisk;
            nextErrors.shops = false;
          }
          if (nextErrors.products) {
            nextProducts = allProdsDisk;
            nextErrors.products = false;
          }
        } else {
          const [allShopsRes, allProdsRes] = await Promise.allSettled([
            nextErrors.shops ? shopApi.listPublicShops({ all_india: 'true', page: 1, limit: 50 }) : Promise.resolve(null),
            nextErrors.products ? productApi.listProducts({ all_india: 'true', page: 1, limit: 50 }) : Promise.resolve(null),
          ]);
          if (nextErrors.shops && allShopsRes.status === 'fulfilled' && allShopsRes.value) {
            nextShops = extractArray(allShopsRes.value, 'shops');
            nextErrors.shops = false;
          }
          if (nextErrors.products && allProdsRes.status === 'fulfilled' && allProdsRes.value) {
            const pVal = allProdsRes.value;
            nextProducts = extractArray(pVal, 'products').map((p) => ({ ...p, id: p.id || p.product_id }));
            totalPages = pVal?.total_pages || pVal?.data?.total_pages || 1;
            nextErrors.products = false;
          }
          if (!nextErrors.shops && !nextErrors.products) {
            localCache.set(`${CACHE_KEYS.SHOPS}_all`, nextShops, DEFAULT_TTL.SHOPS);
            localCache.set(`${CACHE_KEYS.PRODUCTS}_all`, nextProducts, DEFAULT_TTL.PRODUCTS);
          }
        }
      }

      const nextHasMore = nextProducts.length >= PAGE_LIMIT && 1 < totalPages;
      if (!nextErrors.shops && !nextErrors.products) {
        queryCacheRef.current.set(cacheKey, {
          shops: nextShops,
          products: nextProducts,
          hasMore: nextHasMore,
          fallback: fallbackUsed,
          ts: Date.now(),
        });
        localCache.set(deviceShopsKey, nextShops, DEFAULT_TTL.SHOPS);
        localCache.set(deviceProdsKey, nextProducts, DEFAULT_TTL.PRODUCTS);
      }
      setLoadErrors(nextErrors);
      setUsingAllIndiaFallback(fallbackUsed);
      setShops(nextShops);
      setProducts(nextProducts);
      setPage(1);
      setHasMore(nextHasMore);
    } catch (err) {
      console.error('Marketplace load error:', err);
      if (!silent) {
        setLoadErrors({ products: true, shops: true });
      }
    } finally {
      setLoading(false);
    }
  }, [lat, lng, radiusKm]);

  const loadMoreProducts = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const isAllIndia = radiusKm === 0 || usingAllIndiaFallback;
      const hasCoords = Boolean(lat && lng);
      const params = {
        lat: !isAllIndia && hasCoords ? lat : undefined,
        lng: !isAllIndia && hasCoords ? lng : undefined,
        radius_km: !isAllIndia ? radiusKm : undefined,
        all_india: isAllIndia ? 'true' : undefined,
        page: nextPage,
        limit: usingAllIndiaFallback ? 50 : PAGE_LIMIT,
      };
      const res = !isAllIndia && hasCoords
        ? await productApi.findNearbyProducts(params)
        : await productApi.listProducts(params);
      const raw = extractArray(res, 'products').map((p) => ({ ...p, id: p.id || p.product_id }));
      const totalPages = res?.total_pages || res?.data?.total_pages || 1;
      const more = raw.length > 0 && nextPage < totalPages;

      if (raw.length > 0) {
        setProducts((prev) => {
          const existing = new Set(prev.map((item) => item.id));
          const merged = [...prev, ...raw.filter((item) => !existing.has(item.id))];
          const cacheKey = radiusKm === 0 ? 'all' : `${lat || '0'}_${lng || '0'}_${radiusKm}`;
          localCache.set(`${CACHE_KEYS.PRODUCTS}_${cacheKey}`, merged, DEFAULT_TTL.PRODUCTS);
          return merged;
        });
        setPage(nextPage);
      }
      setHasMore(more);
    } catch (err) {
      console.warn('Load more products error:', err);
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }, [loading, loadingMore, hasMore, page, radiusKm, usingAllIndiaFallback, lat, lng]);

  useEffect(() => {
    loadMarketplaceData();
  }, [loadMarketplaceData]);

  // Infinite Scroll observer on bottom sentinel
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && activeFeedTab === 'products' && hasMore && !loading && !loadingMore) {
          loadMoreProducts();
        }
      },
      { rootMargin: '280px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeFeedTab, hasMore, loading, loadingMore, loadMoreProducts]);

  // Live WebSocket updates for storefront products, stock, and shop status
  const primaryShopSlug = shops[0]?.slug || '';
  useRealtimeStorefront(primaryShopSlug, {
    onProductMutated: () => loadMarketplaceData({ force: true, silent: true }),
    onStockChanged: (payload) => {
      if (!payload?.product_id) return;
      setProducts((prev) =>
        prev.map((p) =>
          p.id === payload.product_id
            ? { ...p, stock_quantity: payload.available_quantity ?? payload.quantity ?? p.stock_quantity }
            : p
        )
      );
    },
    onShopStatusChanged: (payload) => {
      if (!payload?.shop_id) return;
      setShops((prev) =>
        prev.map((s) =>
          s.id === payload.shop_id ? { ...s, is_open: payload.is_open ?? s.is_open } : s
        )
      );
    },
  });

  // Listen to global cacheEvents emitted by WebSocket hooks
  useEffect(() => {
    const unsubProd = cacheEvents.on(CACHE_EVENTS.PRODUCTS_MUTATED, () => {
      loadMarketplaceData({ force: true, silent: true });
    });
    const unsubShop = cacheEvents.on(CACHE_EVENTS.SHOPS_MUTATED, () => {
      loadMarketplaceData({ force: true, silent: true });
    });
    return () => {
      unsubProd();
      unsubShop();
    };
  }, [loadMarketplaceData]);

  // Close range popover on outside click
  useEffect(() => {
    if (!rangeMenuOpen) return undefined;
    const onOutside = (e) => {
      if (rangeMenuRef.current && !rangeMenuRef.current.contains(e.target)) {
        setRangeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [rangeMenuOpen]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const enforceRadius = radiusKm > 0 && Boolean(lat && lng);
    return products.filter((p) => {
      if (enforceRadius) {
        const pLat = p.shop_latitude ?? p.latitude;
        const pLng = p.shop_longitude ?? p.longitude;
        if (pLat != null && pLng != null) {
          const d = calculateDistanceKm(lat, lng, pLat, pLng);
          if (d != null && d > radiusKm) return false;
        }
      }
      if (!q) return true;
      return (
        (p.name || '').toLowerCase().includes(q) ||
        (p.shop_name || '').toLowerCase().includes(q) ||
        (p.category_name || p.category || '').toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, radiusKm, lat, lng]);

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const enforceRadius = radiusKm > 0 && Boolean(lat && lng);
    return shops.filter((s) => {
      const distKm = calculateDistanceKm(lat, lng, s.latitude, s.longitude);
      s._distKm = distKm;
      if (enforceRadius && distKm != null && distKm > radiusKm) {
        return false;
      }
      if (!q) return true;
      return (
        (s.name || '').toLowerCase().includes(q) ||
        (s.address || '').toLowerCase().includes(q) ||
        (s.category || '').toLowerCase().includes(q)
      );
    });
  }, [shops, searchQuery, radiusKm, lat, lng]);

  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);

  // Auto-advance hero carousel every 3 seconds in a continuous loop
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const exploreHeader = (
    <header style={{ position: 'sticky', top: 0, background: '#ffffff', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', zIndex: 30, width: '100%', boxSizing: 'border-box' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '12px 16px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
          {/* Left: Menu Drawer Button + Geometric S Emblem + ShopSilo Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Menu"
              style={{ width: '36px', height: '36px', flexShrink: 0, borderRadius: '10px', background: '#f4f4f5', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', cursor: 'pointer' }}
            >
              <span style={{ width: '16px', height: '2px', background: '#1c1917', borderRadius: '2px' }} />
              <span style={{ width: '16px', height: '2px', background: '#1c1917', borderRadius: '2px' }} />
              <span style={{ width: '12px', height: '2px', background: '#1c1917', borderRadius: '2px', alignSelf: 'flex-start', marginLeft: '10px' }} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <ShopSiloLogo size={32} showText={false} variant="gradient" to="/" />
              <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1, whiteSpace: 'nowrap' }}>
                <span style={{ color: '#115e59' }}>Shop</span>
                <span style={{ color: '#d97706' }}>Silo</span>
              </div>
            </div>
          </div>

          {/* Right: Location Pill + Range Selector Pill (Profile lives in SideDrawer) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setLocationModalOpen(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: '9999px', background: '#f8fafc', border: '1px solid #e2e8f0', color: '#0f172a', fontSize: '11px', fontWeight: 600, cursor: 'pointer', maxWidth: '118px', minWidth: 0 }}
            >
              <MapPin size={13} style={{ flexShrink: 0, color: '#0f766e' }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {locationName || (isHindi ? 'लोकेशन' : 'Location')}
              </span>
            </button>

            <div ref={rangeMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  setCustomRangeInput(radiusKm > 0 ? String(radiusKm) : '');
                  setRangeMenuOpen((prev) => !prev);
                }}
                aria-label="Select Range"
                aria-expanded={rangeMenuOpen}
                style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 10px', borderRadius: '9999px', background: '#f0fdfa', border: '1px solid #99f6e4', color: '#115e59', fontSize: '11px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                <Compass size={13} style={{ flexShrink: 0 }} />
                <span>{radiusKm === 0 ? (isHindi ? 'सभी (All)' : 'All') : `${radiusKm} km`}</span>
                <ChevronDown size={12} />
              </button>

              {rangeMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    right: 0,
                    width: '220px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    boxShadow: '0 14px 32px rgba(15, 23, 42, 0.14)',
                    padding: '10px',
                    zIndex: 80,
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {isHindi ? 'सर्च दायरा चुनें' : 'Search Range'}
                  </div>

                  <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                    {[
                      { label: '5 km', value: 5 },
                      { label: '10 km', value: 10 },
                      { label: isHindi ? 'सभी' : 'All', value: 0 },
                    ].map((opt) => {
                      const active = radiusKm === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setRadiusKm(opt.value);
                            setRangeMenuOpen(false);
                          }}
                          style={{
                            flex: 1,
                            padding: '6px 0',
                            borderRadius: '8px',
                            border: active ? '1.5px solid #115e59' : '1px solid #e2e8f0',
                            background: active ? '#f0fdfa' : '#f8fafc',
                            color: active ? '#115e59' : '#334155',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = parseFloat(customRangeInput);
                      if (Number.isFinite(val) && val > 0) {
                        setRadiusKm(val);
                        setRangeMenuOpen(false);
                      }
                    }}
                    style={{ display: 'flex', gap: '6px', alignItems: 'center' }}
                  >
                    <input
                      type="number"
                      min="1"
                      max="500"
                      step="1"
                      value={customRangeInput}
                      onChange={(e) => setCustomRangeInput(e.target.value)}
                      placeholder={isHindi ? 'कस्टम km (जैसे 15)' : 'Custom km (e.g. 15)'}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        padding: '6px 8px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        fontSize: '12px',
                        outline: 'none',
                        color: '#0f172a',
                      }}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: '6px 10px',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#115e59',
                        color: '#ffffff',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {isHindi ? 'सेट' : 'Set'}
                    </button>
                  </form>
                </div>
              )}
            </div>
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
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', fontSize: '16px', fontWeight: 700, color: '#78716c', cursor: 'pointer' }}
            >
              ×
            </button>
          )}
        </div>
      </div>
    </header>
  );

  return (
    <AppLayout hideDesktopNav={true} customHeader={exploreHeader} onRefresh={() => loadMarketplaceData({ force: true })}>
      {/* Original SideDrawer with Profile, Reservations, Khata, Saved, Settings */}
      <SideDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div style={{ width: '100%', overflowX: 'hidden', background: '#fafaf9', paddingBottom: '24px', fontFamily: "'Inter', system-ui, sans-serif", boxSizing: 'border-box' }}>
        <main style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
          {/* Hero Carousel (merged team HERO_SLIDES + DukanVectorArt with ShopSilo responsive layout) */}
          <div style={{ padding: '12px 16px 0', boxSizing: 'border-box' }}>
          <div style={{ position: 'relative', overflow: 'hidden', userSelect: 'none', width: '100%', borderRadius: '20px', border: '1px solid rgba(217, 119, 6, 0.16)', boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)' }}>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Slide previous"
              style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', width: '30px', height: '30px', borderRadius: '9999px', background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(0,0,0,0.08)', cursor: 'pointer', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#334155' }}
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Slide next"
              style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', width: '30px', height: '30px', borderRadius: '9999px', background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(0,0,0,0.08)', cursor: 'pointer', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#334155' }}
            >
              <ChevronRight size={16} />
            </button>

            <div style={{ display: 'flex', transition: 'transform 0.45s ease-out', transform: `translateX(-${currentSlide * 100}%)` }}>
              {HERO_SLIDES.map((slide) => (
                <div
                  key={slide.id}
                  style={{ width: '100%', flexShrink: 0, background: slide.bg, padding: '20px 46px 26px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        background: slide.badgeBg,
                        color: slide.badgeColor,
                        fontSize: '10px',
                        fontWeight: 800,
                        letterSpacing: '0.04em',
                        marginBottom: '8px',
                      }}
                    >
                      <Zap size={11} />
                      <span>{slide.badge}</span>
                    </span>
                    <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
                      {slide.title}
                    </h2>
                    <p style={{ fontSize: '12.5px', color: '#475569', margin: '0 0 12px', lineHeight: 1.4 }}>
                      {slide.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveFeedTab(slide.cta === 'Explore Stores' ? 'shops' : 'products')}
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
                      <span>{slide.cta}</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>

                  <div style={{ flexShrink: 0 }}>
                    {slide.illustration === 'dukan' ? (
                      <DukanVectorArt />
                    ) : (
                      <div
                        style={{
                          width: '100px',
                          height: '90px',
                          borderRadius: '16px',
                          background: 'rgba(255,255,255,0.75)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {slide.illustration === 'verified' && <ShieldCheck size={42} color="#059669" />}
                        {slide.illustration === 'deals' && <Sparkles size={42} color="#2563eb" />}
                        {slide.illustration === 'pickup' && <Store size={42} color="#7c3aed" />}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Slide Indicator Dots */}
            <div style={{ position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px', zIndex: 20 }}>
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setCurrentSlide(idx)}
                  style={{ width: currentSlide === idx ? '18px' : '6px', height: '6px', borderRadius: '9999px', border: 'none', padding: 0, cursor: 'pointer', background: currentSlide === idx ? '#1e293b' : 'rgba(30,41,59,0.25)', transition: 'width 0.2s ease' }}
                />
              ))}
            </div>
          </div>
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
                loadErrors.products ? (
                  <div style={{ textAlign: 'center', padding: '40px 16px', background: '#fff', borderRadius: '16px', border: '1px solid #e7e5e4' }}>
                    <p style={{ fontWeight: 700, color: '#1c1917', margin: '0 0 12px 0' }}>
                      {isHindi ? 'सामान लोड नहीं हो सका' : 'Could not load products'}
                    </p>
                    <button
                      type="button"
                      onClick={loadMarketplaceData}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', border: '1px solid #d6d3d1', background: '#f5f5f4', color: '#1c1917', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
                    >
                      <RefreshCw size={14} />
                      <span>{isHindi ? 'फिर कोशिश करें' : 'Try again'}</span>
                    </button>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 16px', background: '#fff', borderRadius: '16px', border: '1px solid #e7e5e4' }}>
                    <p style={{ fontWeight: 600, color: '#44403c', margin: radiusKm > 0 ? '0 0 12px 0' : 0 }}>
                      {radiusKm > 0
                        ? (isHindi ? `${radiusKm} किमी में कोई सामान नहीं मिला` : `No products found within ${radiusKm} km`)
                        : (isHindi ? 'कोई सामान नहीं मिला' : 'No products found nearby')}
                    </p>
                    {radiusKm > 0 && (
                      <button
                        type="button"
                        onClick={() => setRadiusKm(0)}
                        style={{ padding: '8px 14px', borderRadius: '10px', border: '1px solid #99f6e4', background: '#f0fdfa', color: '#115e59', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                      >
                        {isHindi ? 'पूरा भारत (All) देखें' : 'Show All India'}
                      </button>
                    )}
                  </div>
                )
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(180px, 100%), 1fr))', gap: '14px' }}>
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isSaved={isProductSaved(product.id)}
                        onToggleSave={() => toggleSaveProduct(product)}
                        onClick={() => navigate(`/shop/${product.shop_slug || 'store'}/product/${product.id}`, { state: { product } })}
                      />
                    ))}
                  </div>
                  <div ref={loadMoreRef} style={{ padding: '14px 0', textAlign: 'center' }}>
                    {loadingMore && (
                      <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#64748b' }}>
                        {isHindi ? 'और सामान लोड हो रहा है...' : 'Loading more products...'}
                      </span>
                    )}
                  </div>
                </>
              )
            ) : filteredShops.length === 0 ? (
              loadErrors.shops ? (
                <div style={{ textAlign: 'center', padding: '40px 16px', background: '#fff', borderRadius: '16px', border: '1px solid #e7e5e4' }}>
                  <p style={{ fontWeight: 700, color: '#1c1917', margin: '0 0 12px 0' }}>
                    {isHindi ? 'दुकानें लोड नहीं हो सकीं' : 'Could not load shops'}
                  </p>
                  <button
                    type="button"
                    onClick={loadMarketplaceData}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', border: '1px solid #d6d3d1', background: '#f5f5f4', color: '#1c1917', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
                  >
                    <RefreshCw size={14} />
                    <span>{isHindi ? 'फिर कोशिश करें' : 'Try again'}</span>
                  </button>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 16px', background: '#fff', borderRadius: '16px', border: '1px solid #e7e5e4' }}>
                  <p style={{ fontWeight: 600, color: '#44403c', margin: radiusKm > 0 ? '0 0 12px 0' : 0 }}>
                    {radiusKm > 0
                      ? (isHindi ? `${radiusKm} किमी में कोई दुकान नहीं मिली` : `No shops found within ${radiusKm} km`)
                      : (isHindi ? 'कोई दुकान नहीं मिली' : 'No shops found nearby')}
                  </p>
                  {radiusKm > 0 && (
                    <button
                      type="button"
                      onClick={() => setRadiusKm(0)}
                      style={{ padding: '8px 14px', borderRadius: '10px', border: '1px solid #99f6e4', background: '#f0fdfa', color: '#115e59', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
                    >
                      {isHindi ? 'पूरा भारत (All) देखें' : 'Show All India'}
                    </button>
                  )}
                </div>
              )
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(270px, 100%), 1fr))', gap: '12px' }}>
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

      {/* Real Shop Detail Modal */}
      {inspectedShop && (
        <ShopDetailModal
          shop={inspectedShop}
          onClose={() => setInspectedShop(null)}
        />
      )}

      {/* Live GPS Location Modal */}
      {locationModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
          onClick={() => setLocationModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '340px',
              background: '#ffffff',
              borderRadius: '18px',
              padding: '16px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.25)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: '#0f172a' }}>
                {isHindi ? 'लाइव लोकेशन' : 'Live Location'}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setLocationModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>

            {locationName && (
              <div style={{ fontSize: '12.5px', color: '#334155', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={14} color="#0f766e" />
                <span>{locationName}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                detectLocation();
              }}
              disabled={isDetecting}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '10px 12px',
                borderRadius: '12px',
                border: '1px solid #99f6e4',
                background: '#f0fdfa',
                color: '#115e59',
                fontWeight: 700,
                fontSize: '13px',
                cursor: isDetecting ? 'wait' : 'pointer',
              }}
            >
              <Navigation size={15} />
              <span>
                {isDetecting
                  ? (isHindi ? 'लोकेशन पता की जा रही है...' : 'Detecting GPS location...')
                  : (isHindi ? 'लाइव GPS लोकेशन इस्तेमाल करें' : 'Use Live GPS Location')}
              </span>
            </button>

            {gpsError && (
              <div style={{ fontSize: '11.5px', color: '#b45309', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '8px 10px', marginTop: '10px' }}>
                {gpsError}
              </div>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default ExploreShopsScreen;
