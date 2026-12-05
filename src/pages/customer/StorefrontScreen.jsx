import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  Store,
  MapPin,
  Clock,
  Phone,
  ShieldCheck,
  Package,
  Scale,
  ChevronRight,
  Filter,
  Share2,
  Info,
  PhoneCall,
  Compass,
  RefreshCw,
  Tag,
  Mic,
  MicOff,
  LayoutGrid,
  Barcode,
} from 'lucide-react';
import { shopApi } from '../../api/shop.api';
import { productApi } from '../../api/product.api';
import { dealsApi } from '../../api/deals.api';
import { reservationApi } from '../../api/reservation.api';
import { useAuth } from '../../context/AuthContext';
import { useSaved } from '../../context/SavedContext';
import { useLanguage } from '../../context/LanguageContext';
import { useLocation } from '../../context/LocationContext';
import { ProductCard } from '../../components/cards/ProductCard';
import { CompactStoreHeader } from '../../components/shop/CompactStoreHeader';
import { ShopStatusAndOffersBar } from '../../components/shop/ShopStatusAndOffersBar';
import { StorefrontCatalogToolbar } from '../../components/shop/StorefrontCatalogToolbar';
import { ProductDetailModal } from '../../components/common/ProductDetailModal';
import { ShopDetailModal } from '../../components/common/ShopDetailModal';
import { useInlineVoiceSearch } from '../../hooks/useInlineVoiceSearch';
import { StorefrontReservationSuccessModal } from '../../components/customer/StorefrontReservationSuccessModal';
import { ShopReviewsSection } from '../../components/customer/ShopReviewsSection';
import { CuratedStoreAisles } from '../../components/customer/CuratedStoreAisles';
import { CuratedShelfDetailView } from '../../components/customer/CuratedShelfDetailView';
import { AppLayout } from '../../components/layout/AppLayout';
import { localCache, CACHE_KEYS, DEFAULT_TTL } from '../../utils/localCache';
import { cacheEvents, CACHE_EVENTS } from '../../utils/cacheEvents';
import { calculateDistanceKm, formatTravelTime, getDirectionsUrl } from '../../utils/distance';
import { isProductInCategory } from '../../utils/categoryMatcher';
import { getImageUrl } from '../../utils/imageUrl';
import { useRealtimeStorefront } from '../../hooks/useRealtimeStorefront';
import { usePageSeo } from '../../hooks/usePageSeo';
import { BaseModal, ModalHeader, ModalBody, SearchInput, Button, LoadingSpinner, EmptyState, OverflowMenu } from '../../components/ui';
import { SearchSuggestionsDropdown } from '../../components/customer/SearchSuggestionsDropdown';
import { DidYouMeanBanner } from '../../components/customer/DidYouMeanBanner';
import { ZeroDeadEndSearchState } from '../../components/customer/ZeroDeadEndSearchState';
import {
  getStoredRecentSearches,
  persistRecentSearch,
  removeRecentSearch,
  clearAllRecentSearches,
} from '../../utils/searchHelpers';

const PAGE_LIMIT = 20;

// Custom debounce hook for fast reactivity
function useDebounce(value, delay = 250) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Safe helper to extract an array from varied API response shapes
const extractArray = (res, key) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res[key])) return res[key];
  if (res.data && Array.isArray(res.data[key])) return res.data[key];
  if (res.data && Array.isArray(res.data)) return res.data;
  if (res.data && res.data.data && Array.isArray(res.data.data[key])) return res.data.data[key];
  return [];
};

export const StorefrontScreen = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isProductSaved, toggleSaveProduct } = useSaved();
  const { t, isHindi } = useLanguage();
  const { coords } = useLocation();

  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [quickFilter, setQuickFilter] = useState('ALL');
  const [selectedSize, setSelectedSize] = useState('ALL');
  const [inspectedProduct, setInspectedProduct] = useState(null);
  const [reservationSuccess, setReservationSuccess] = useState(null);
  const [showShopDetailModal, setShowShopDetailModal] = useState(false);
  const [sortBy, setSortBy] = useState('relevant');
  const [serverSearchResults, setServerSearchResults] = useState(null);
  const [isSearchingServer, setIsSearchingServer] = useState(false);

  // Live Storefront Offers States
  const [offers, setOffers] = useState([]);
  const [loadingOffers, setLoadingOffers] = useState(false);

  const openProductDetail = useCallback(
    (p) => {
      const enriched = {
        ...p,
        shop_name: p.shop_name || shop?.name,
        shop_slug: p.shop_slug || shop?.slug,
        shop_address: p.shop_address || shop?.address,
        shop_city: p.shop_city || shop?.city,
        shop_phone: p.shop_phone || shop?.phone,
        shop_latitude: p.shop_latitude || shop?.latitude,
        shop_longitude: p.shop_longitude || shop?.longitude,
      };
      navigate(`/shop/${shop?.slug || p.shop_slug || 'store'}/product/${p.id}`, {
        state: { product: enriched, shop },
      });
    },
    [navigate, shop]
  );

  // Infinite Scroll & Pagination States
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalProductCount, setTotalProductCount] = useState(0);

  const debouncedSearch = useDebounce(searchTerm, 250);

  // Curated Aisles Discovery Mode vs All Products Grid Mode (default clean dashboard grid)
  const [browseMode, setBrowseMode] = useState('grid'); // 'grid' | 'aisles'
  const [activeShelf, setActiveShelf] = useState(null); // When user clicks "View All" on any shelf

  // Autocomplete Suggestions & Recent Searches States (Storefront Scoped)
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState(getStoredRecentSearches);

  // Dynamic SEO & OpenGraph Head Management
  usePageSeo({
    title: shop?.name ? `${shop.name} - Neighborhood Storefront` : 'Storefront',
    description: shop
      ? `${shop.name} in ${shop.city || 'local market'}. Browse live in-stock products, compare prices, direct WhatsApp chat, and reserve 15-minute counter pickups.`
      : undefined,
    image: shop?.logo_url ? getImageUrl(shop.logo_url) : 'https://shopsilo.in/og-image.png',
    url: shop?.slug ? `/shop/${shop.slug}` : undefined,
    jsonLd: shop
      ? {
          '@context': 'https://schema.org',
          '@type': 'LocalBusiness',
          name: shop.name,
          telephone: shop.phone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: shop.address,
            addressLocality: shop.city,
            addressCountry: 'IN',
          },
          geo: shop.latitude && shop.longitude ? {
            '@type': 'GeoCoordinates',
            latitude: shop.latitude,
            longitude: shop.longitude,
          } : undefined,
        }
      : undefined,
  });

  // Fast in-store autocomplete suggestions (supports single-character input, scoped to this store's catalog)
  useEffect(() => {
    const clean = searchTerm.trim();
    if (clean.length < 1) {
      setSearchSuggestions([]);
      setIsLoadingSuggestions(false);
      return;
    }

    let active = true;
    setIsLoadingSuggestions(true);
    const timer = setTimeout(async () => {
      try {
        const list = await productApi.getSearchSuggestions(clean, shop?.id || '', 6);
        if (active) {
          setSearchSuggestions(Array.isArray(list) ? list : []);
        }
      } catch (e) {
        if (active) setSearchSuggestions([]);
      } finally {
        if (active) setIsLoadingSuggestions(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm, shop?.id]);

  // Seamless Inline Speech-to-Text Voice Search (Zero Popup, Instant Auto-Search)
  const {
    isListening,
    toggleListening: handleVoiceSearch,
  } = useInlineVoiceSearch({
    onTranscript: (liveText) => {
      setSearchTerm(liveText);
      setIsSuggestionsOpen(false);
      setBrowseMode('grid');
    },
    onSearch: (finalQuery) => {
      if (finalQuery?.trim()) {
        const clean = finalQuery.trim();
        setSearchTerm(clean);
        setIsSuggestionsOpen(false);
        setBrowseMode('grid');
        setRecentSearches(persistRecentSearch(clean));
      }
    },
    isHindi,
  });

  // 1-Tap In-Store Barcode / SKU Scan Prompt
  const handleBarcodePrompt = useCallback(() => {
    const code = window.prompt(
      isHindi
        ? 'उत्पाद का बारकोड या SKU दर्ज करें:'
        : 'Enter or scan product Barcode or SKU:'
    );
    if (code && code.trim()) {
      setSearchTerm(code.trim());
      setBrowseMode('grid');
    }
  }, [isHindi]);

  // Fast Barcode Scan Lookup in Storefront: If user scans/enters 8-14 digits, trigger instant hit
  useEffect(() => {
    const clean = searchTerm.trim();
    if (/^\d{8,14}$/.test(clean) && shop?.id) {
      let active = true;
      productApi.scanInStoreBarcode(shop.id, clean).then((found) => {
        if (active && found) {
          setInspectedProduct(found);
        }
      }).catch(() => {});
      return () => { active = false; };
    }
  }, [searchTerm, shop?.id]);

  // Fetch Live Day-Wise Offers for Storefront
  const fetchOffers = useCallback(async () => {
    if (!slug) return;
    try {
      setLoadingOffers(true);
      const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const currentDay = days[new Date().getDay()];
      // 1. Try day-specific offers for today first
      let res = await dealsApi.getShopOffers(slug, currentDay);
      let list = extractArray(res, 'offers');

      // 2. If no offers specifically scheduled for today, fetch all active offers for this store
      if (!list || list.length === 0) {
        res = await dealsApi.getShopOffers(slug);
        list = extractArray(res, 'offers');
      }
      setOffers(Array.isArray(list) ? list : []);
    } catch (err) {
      console.warn('[StorefrontScreen] Failed to fetch offers:', err);
      // Resilient fallback without day filter
      try {
        const res = await dealsApi.getShopOffers(slug);
        const list = extractArray(res, 'offers');
        setOffers(Array.isArray(list) ? list : []);
      } catch (_) {}
    } finally {
      setLoadingOffers(false);
    }
  }, [slug]);

  // Live Storefront Real-Time Synchronization Engine (<15ms WebSocket push)
  useRealtimeStorefront(slug, {
    onProductMutated: (payload) => {
      const prodId = payload.id || payload.product_id;
      if (!prodId) return;
      setProducts((prev) => {
        const idx = prev.findIndex((p) => (p.id || p.product_id) === prodId);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], ...payload };
          return next;
        }
        return [payload, ...prev];
      });
    },
    onStockChanged: (payload) => {
      const prodId = payload.product_id || payload.id;
      const newStock = Number(payload.stock ?? 0);
      if (!prodId) return;
      setProducts((prev) =>
        prev.map((p) =>
          (p.id || p.product_id) === prodId
            ? { ...p, stock_quantity: newStock, available_quantity: newStock }
            : p
        )
      );
    },
    onShopStatusChanged: (payload) => {
      setShop((prev) => (prev ? { ...prev, ...payload } : prev));
    },
    onOfferMutated: () => {
      fetchOffers();
    },
  });

  // 1. Initial Load & Dynamic Database Search/Filter for Storefront
  const loadShopAndProducts = useCallback(async () => {
    const cleanSearch = debouncedSearch.trim() || undefined;
    const isCatActive = selectedCategory !== 'ALL' && selectedCategory !== 'All';
    const categoryParam = isCatActive ? selectedCategory : undefined;
    const sortParam = sortBy !== 'relevant' ? sortBy : undefined;
    const minPrice = (quickFilter === 'UNDER_99' || quickFilter === 'UNDER_499') ? 0 : undefined;
    const maxPrice = quickFilter === 'UNDER_99' ? 99 : quickFilter === 'UNDER_499' ? 499 : undefined;

    const hasActiveFilters = cleanSearch || isCatActive || quickFilter !== 'ALL' || sortParam;

    const cacheShopKey = CACHE_KEYS.STOREFRONT(slug);
    const cacheProdKey = CACHE_KEYS.STOREFRONT_PRODUCTS(slug);
    const cachedShop = localCache.get(cacheShopKey);
    const cachedProds = localCache.get(cacheProdKey);

    let hasCache = false;
    if (cachedShop) {
      setShop(cachedShop);
      hasCache = true;
    }
    if (cachedProds && Array.isArray(cachedProds) && cachedProds.length > 0) {
      setProducts(cachedProds);
      hasCache = true;
    }

    if (hasCache || shop || products.length > 0) {
      setLoading(false);
    } else {
      setLoading(true);
    }

    setPage(1);
    setHasMore(true);

    try {
      const [shopData, prodData] = await Promise.all([
        shopApi.getShopBySlug(slug),
        productApi.listByShopSlug(slug, {
          page: 1,
          limit: PAGE_LIMIT,
          search: cleanSearch,
          q: cleanSearch,
          category: categoryParam,
          sort_by: sortParam,
          min_price: minPrice,
          max_price: maxPrice,
          size: selectedSize !== 'ALL' ? selectedSize : undefined,
        }),
      ]);

      const realShop = (shopData && shopData.data && (shopData.data.name || shopData.data.id))
        ? shopData.data
        : (shopData && (shopData.name || shopData.id) ? shopData : null);

      if (realShop) {
        setShop(realShop);
        localCache.set(cacheShopKey, realShop, DEFAULT_TTL.STOREFRONT);
      }

      const rawProdList = extractArray(prodData, 'products');
      const totalPages = prodData?.total_pages || prodData?.data?.total_pages || 1;
      const totalCount = prodData?.total_count || prodData?.data?.total_count || rawProdList.length;

      setTotalProductCount(totalCount);

      if (rawProdList.length < PAGE_LIMIT || totalPages <= 1) {
        setHasMore(false);
      }

      const normalizedProds = rawProdList.map((p) => {
        const qty = Number(
          p.available_quantity ??
          p.stock_quantity ??
          p.inventory?.available_quantity ??
          p.inventory?.quantity ??
          p.stock ??
          0
        );
        return {
          ...p,
          id: p.id || p.product_id,
          stock_quantity: qty,
          available_quantity: qty,
        };
      });

      setProducts(normalizedProds);
      if (normalizedProds.length > 0) {
        localCache.set(cacheProdKey, normalizedProds, DEFAULT_TTL.PRODUCTS);
      }
    } catch (err) {
      console.error('Failed to load shop storefront:', err);
    } finally {
      setLoading(false);
    }
  }, [slug, selectedCategory, quickFilter, selectedSize, sortBy, debouncedSearch]);

  useEffect(() => {
    if (slug) {
      loadShopAndProducts();
      fetchOffers();

      const unsub = cacheEvents.on(CACHE_EVENTS.STOREFRONT_MUTATED, (payload) => {
        if (!payload || !payload.slug || payload.slug === slug) {
          loadShopAndProducts();
        }
      });

      const unsubOffer = cacheEvents.on('OFFER_MUTATED', (payload) => {
        if (!payload || !payload.slug || payload.slug === slug) {
          fetchOffers();
        }
      });

      return () => {
        unsub();
        unsubOffer();
      };
    }
  }, [slug, loadShopAndProducts, fetchOffers]);

  // 2. Infinite Scroll: Fetch Next Page of Filtered Products for this Shop from Database
  const loadMoreProducts = useCallback(async () => {
    if (loadingMore || !hasMore || loading) return;
    setLoadingMore(true);
    const nextPage = page + 1;

    const cleanSearch = debouncedSearch.trim() || undefined;
    const isCatActive = selectedCategory !== 'ALL' && selectedCategory !== 'All';
    const categoryParam = isCatActive ? selectedCategory : undefined;
    const sortParam = sortBy !== 'relevant' ? sortBy : undefined;
    const minPrice = (quickFilter === 'UNDER_99' || quickFilter === 'UNDER_499') ? 0 : undefined;
    const maxPrice = quickFilter === 'UNDER_99' ? 99 : quickFilter === 'UNDER_499' ? 499 : undefined;

    try {
      const res = await productApi.listByShopSlug(slug, {
        page: nextPage,
        limit: PAGE_LIMIT,
        search: cleanSearch,
        q: cleanSearch,
        category: categoryParam,
        sort_by: sortParam,
        min_price: minPrice,
        max_price: maxPrice,
        size: selectedSize !== 'ALL' ? selectedSize : undefined,
      });

      const rawProdList = extractArray(res, 'products');
      const totalPages = res?.total_pages || res?.data?.total_pages || 1;
      const totalCount = res?.total_count || res?.data?.total_count || 0;

      if (totalCount > 0) {
        setTotalProductCount(totalCount);
      }

      if (rawProdList.length === 0 || nextPage >= totalPages || rawProdList.length < PAGE_LIMIT) {
        setHasMore(false);
      }

      if (rawProdList.length > 0) {
        const normalizedProds = rawProdList.map((p) => {
          const qty = Number(
            p.available_quantity ??
            p.stock_quantity ??
            p.inventory?.available_quantity ??
            p.inventory?.quantity ??
            p.stock ??
            0
          );
          return {
            ...p,
            id: p.id || p.product_id,
            stock_quantity: qty,
            available_quantity: qty,
          };
        });

        setProducts((prev) => {
          const existingIds = new Set(prev.map((item) => item.id));
          const newItems = normalizedProds.filter((item) => !existingIds.has(item.id));
          return [...prev, ...newItems];
        });
        setPage(nextPage);
      }
    } catch (err) {
      console.error('Failed to load more shop products:', err);
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, loading, page, slug, selectedCategory, quickFilter, sortBy, debouncedSearch]);

  // Keep pagination attached to the app's inner scrolling content area.
  useEffect(() => {
    const scrollContainer = document.querySelector('.app-content');
    if (!scrollContainer) return undefined;

    const handleScroll = () => {
      if (!hasMore || loadingMore || loading) return;

      if (scrollContainer.scrollTop + scrollContainer.clientHeight >= scrollContainer.scrollHeight - 350) {
        loadMoreProducts();
      }
    };

    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => scrollContainer.removeEventListener('scroll', handleScroll);
  }, [hasMore, loadingMore, loading, loadMoreProducts]);

  // 3. Category Filter Chips (Dynamic clean extraction from products)
  const availableCategories = useMemo(() => {
    const cats = new Set();
    products.forEach((p) => {
      let c = p.category_name || p.attributes?.category_name || p.attributes?.category || p.category?.name;
      if (!c && typeof p.category === 'string') {
        c = p.category;
      }
      if (c && typeof c === 'string') {
        const trimmed = c.trim();
        // Skip raw 36-char hexadecimal UUID strings
        if (trimmed.length === 36 && trimmed.split('-').length === 5) {
          return;
        }
        if (trimmed.length > 0) {
          cats.add(trimmed);
        }
      }
    });
    return Array.from(cats);
  }, [products]);

  // 3b. Quick Price & Deal Filter Counts
  const quickFilterCounts = useMemo(() => {
    const list = Array.isArray(products) ? products : [];
    let under99 = 0;
    let under499 = 0;
    let deals20 = 0;

    list.forEach((p) => {
      const isPublic = p.is_price_public !== false && 
                       p.isPricePublic !== false && 
                       p.attributes?.is_price_public !== false && 
                       p.attributes?.is_price_public !== 'false' && 
                       Number(p.price || 0) > 0 &&
                       !p.hide_price;
      const price = Number(p.price || 0);
      const mrp = Number(p.compare_price || p.mrp || 0);
      const pct = isPublic && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

      if (isPublic && price <= 99) under99++;
      if (isPublic && price <= 499) under499++;
      if (isPublic && pct >= 20) deals20++;
    });

    return { under99, under499, deals20 };
  }, [products]);

  // Check if store has any apparel/clothing products to show size filter bar
  const hasApparelProducts = useMemo(() => {
    return Array.isArray(products) && products.some((p) => {
      const cat = (p.category_name || p.attributes?.category_name || p.attributes?.category || (typeof p.category === 'string' ? p.category : '') || '').toLowerCase();
      return cat.includes('fashion') || cat.includes('clothing') || cat.includes('apparel') || cat.includes('garment') || cat.includes('wear') || p.attributes?.size;
    });
  }, [products]);

  // 3a. Hybrid Debounced Server Database Search & Filter (bypasses 20-item local limit & queries PostgreSQL)
  useEffect(() => {
    const cleanSearch = searchTerm.trim();
    const isCatActive = selectedCategory !== 'ALL' && selectedCategory !== 'All';
    const isFilterActive = quickFilter !== 'ALL';
    const isSortActive = sortBy !== 'relevant';

    if (!cleanSearch && !isCatActive && !isFilterActive && !isSortActive) {
      setServerSearchResults(null);
      setIsSearchingServer(false);
      return;
    }

    setIsSearchingServer(true);
    let active = true;

    const timer = setTimeout(async () => {
      try {
        const queryParams = {
          search: cleanSearch || undefined,
          q: cleanSearch || undefined,
          category: isCatActive ? selectedCategory : undefined,
          sort_by: isSortActive ? sortBy : undefined,
          min_price: (quickFilter === 'UNDER_99' || quickFilter === 'UNDER_499') ? 0 : undefined,
          max_price: quickFilter === 'UNDER_99' ? 99 : quickFilter === 'UNDER_499' ? 499 : undefined,
          page: 1,
          limit: 50,
        };

        const res = await productApi.listByShopSlug(slug, queryParams);
        if (!active) return;

        const rawList = extractArray(res, 'products');
        const normalized = rawList.map((p) => {
          const qty = Number(
            p.available_quantity ??
            p.stock_quantity ??
            p.inventory?.available_quantity ??
            p.inventory?.quantity ??
            p.stock ??
            0
          );
          return {
            ...p,
            id: p.id || p.product_id,
            stock: qty,
            stock_quantity: qty,
            available_quantity: qty,
            isOutOfStock: qty <= 0,
            isLowStock: qty > 0 && qty <= (p.low_stock_threshold || 10),
          };
        });
        setServerSearchResults(normalized);
        if (cleanSearch) {
          setRecentSearches(persistRecentSearch(cleanSearch));
        }
      } catch (err) {
        console.warn('Server database search & filter error:', err);
      } finally {
        if (active) setIsSearchingServer(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchTerm, selectedCategory, quickFilter, sortBy, slug]);

  // 4. In-Store Product Search, Filtering and Sorting
  const filteredProducts = useMemo(() => {
    const cleanSearch = searchTerm.trim();
    const isSearching = Boolean(cleanSearch);
    const hasServerResults = Array.isArray(serverSearchResults);
    const hasActiveFilter = isSearching || selectedCategory !== 'ALL' || quickFilter !== 'ALL' || sortBy !== 'relevant';

    const baseSource = (hasActiveFilter && hasServerResults)
      ? serverSearchResults
      : (Array.isArray(products) ? products : []);

    const list = baseSource.filter((p) => {
      // Category Filter (Zero dead-end: keep category filter if it has matches, else preserve matching products)
      if (selectedCategory !== 'ALL' && selectedCategory !== 'All') {
        const hasCategoryMatches = baseSource.some((item) => isProductInCategory(item, selectedCategory));
        if (hasCategoryMatches && !isProductInCategory(p, selectedCategory)) return false;
      }

      // Quick Filter (Price & Deals)
      const isPublic = p.is_price_public !== false && 
                       p.isPricePublic !== false && 
                       p.attributes?.is_price_public !== false && 
                       p.attributes?.is_price_public !== 'false' && 
                       Number(p.price || 0) > 0 &&
                       !p.hide_price;
      const price = Number(p.price || 0);
      const mrp = Number(p.compare_price || p.mrp || 0);
      const pct = isPublic && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

      if (quickFilter === 'UNDER_99') {
        if (!isPublic || price > 99) return false;
      } else if (quickFilter === 'UNDER_499') {
        if (!isPublic || price > 499) return false;
      } else if (quickFilter === 'DEALS_20') {
        if (!isPublic || pct < 20) return false;
      }

      // Search Filter: Only do substring check if server results are not loaded yet
      if (isSearching && !hasServerResults) {
        const q = cleanSearch.toLowerCase();
        const matchName = (p.name || '').toLowerCase().includes(q);
        const matchBrand = (p.attributes?.brand || p.brand || '').toLowerCase().includes(q);
        const matchCat = (p.category_name || p.category || '').toLowerCase().includes(q);
        return matchName || matchBrand || matchCat;
      }

      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'price_low') {
        return (Number(a.price) || 0) - (Number(b.price) || 0);
      }
      if (sortBy === 'price_high') {
        return (Number(b.price) || 0) - (Number(a.price) || 0);
      }
      if (sortBy === 'discount') {
        const mrpA = Number(a.compare_price || a.mrp || 0);
        const mrpB = Number(b.compare_price || b.mrp || 0);
        const priceA = Number(a.price || 0);
        const priceB = Number(b.price || 0);
        const pctA = mrpA > priceA && mrpA > 0 ? ((mrpA - priceA) / mrpA) * 100 : 0;
        const pctB = mrpB > priceB && mrpB > 0 ? ((mrpB - priceB) / mrpB) * 100 : 0;
        return pctB - pctA;
      }
      return 0;
    });
  }, [products, serverSearchResults, searchTerm, selectedCategory, quickFilter, sortBy]);

  // Calculate typo/spell correction suggestion
  const spellCorrection = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (q.length < 3) return null;

    const hasDirectMatch = filteredProducts.some((p) => (p.name || '').toLowerCase().includes(q));
    if (hasDirectMatch) return null;

    if (searchSuggestions.length > 0 && searchSuggestions[0].toLowerCase() !== q) {
      return searchSuggestions[0];
    }
    if (filteredProducts.length > 0 && filteredProducts[0].name.toLowerCase() !== q) {
      return filteredProducts[0].name;
    }
    return null;
  }, [searchTerm, filteredProducts, searchSuggestions]);

  // Reservation handler
  const handleReserveFromModal = async ({ product, quantity, hold_hours, notes }) => {
    if (!isAuthenticated) {
      alert(t('auth.login_required_reserve'));
      navigate('/login');
      return;
    }

    try {
      const res = await reservationApi.createReservation({
        product_id: product.id,
        shop_id: shop?.id || product.shop_id || product.shopId || product.shop?.id || '',
        quantity,
        hold_hours,
        notes,
      });
      cacheEvents.emit(CACHE_EVENTS.RESERVATIONS_MUTATED);
      setReservationSuccess(res);
      setInspectedProduct(null);
    } catch (err) {
      alert(err.message || t('common.error'));
    }
  };

  const isShopOpen = Boolean(shop?.is_currently_open ?? shop?.is_open ?? shop?.is_active ?? true);
  const distKm = shop?.latitude && shop?.longitude
    ? calculateDistanceKm(coords?.lat, coords?.lng, shop.latitude, shop.longitude)
    : null;
  const travelInfo = distKm !== null ? formatTravelTime(distKm, isHindi) : null;
  const storefrontMenuItems = useMemo(() => {
    if (!shop) return [];
    return [
      {
        id: 'share',
        label: isHindi ? 'दुकान लिंक शेयर करें' : 'Share Store Link',
        icon: <Share2 size={16} color="var(--color-primary, #2563eb)" />,
        onClick: () => {
          const url = window.location.href;
          if (navigator.share) {
            navigator.share({ title: shop.name, url }).catch(() => {});
          } else if (navigator.clipboard) {
            navigator.clipboard.writeText(url);
            alert(isHindi ? 'दुकान का लिंक कॉपी हो गया!' : 'Store link copied to clipboard!');
          }
        },
      },
      {
        id: 'info',
        label: isHindi ? 'दुकान की जानकारी व समय' : 'Store Info & Timings',
        icon: <Info size={16} color="#0284c7" />,
        onClick: () => setShowShopDetailModal(true),
      },
      {
        id: 'barcode',
        label: isHindi ? 'बारकोड / SKU से खोजें' : 'Barcode / SKU Search',
        icon: <Barcode size={16} color="var(--color-primary, #4f46e5)" />,
        onClick: handleBarcodePrompt,
      },
      {
        id: 'view_mode',
        label: browseMode === 'aisles'
          ? (isHindi ? 'ग्रिड व्यू में देखें' : 'Switch to Grid View')
          : (isHindi ? 'शेल्व्स व्यू में देखें' : 'Switch to Aisles View'),
        icon: <LayoutGrid size={16} color="var(--color-primary, #4f46e5)" />,
        onClick: () => setBrowseMode((prev) => (prev === 'aisles' ? 'grid' : 'aisles')),
      },
      {
        id: 'compare',
        label: isHindi ? 'पास की दुकानों से तुलना' : 'Compare Nearby Stores',
        icon: <Scale size={16} color="var(--text-primary, #0f172a)" />,
        onClick: () => navigate(`/explore?search=${encodeURIComponent(shop.category || shop.name || '')}&compare=true`),
      },
      ...(shop.phone
        ? [
            {
              id: 'call',
              label: isHindi ? 'दुकानदार को कॉल करें' : 'Call Store',
              icon: <PhoneCall size={16} color="#16a34a" />,
              onClick: () => {
                window.location.href = `tel:${shop.phone}`;
              },
            },
          ]
        : []),
      ...(shop.latitude && shop.longitude
        ? [
            {
              id: 'directions',
              label: isHindi ? 'गूगल मैप्स पर रास्ता देखें' : 'Get Directions (Maps)',
              icon: <Compass size={16} color="#ea580c" />,
              onClick: () => {
                const url = getDirectionsUrl(shop.latitude, shop.longitude, shop.name);
                window.open(url, '_blank', 'noopener,noreferrer');
              },
            },
          ]
        : []),
      { separator: true },
      {
        id: 'refresh',
        label: isHindi ? 'कैटलॉग रिफ्रेश करें' : 'Refresh Catalog',
        icon: <RefreshCw size={16} color="var(--text-secondary, #64748b)" />,
        onClick: () => {
          localCache.remove(CACHE_KEYS.STOREFRONT_PRODUCTS(slug));
          loadShopAndProducts();
        },
      },
    ];
  }, [shop, isHindi, slug, loadShopAndProducts, browseMode, handleBarcodePrompt, navigate]);

  return (
    <AppLayout
      title={shop?.name || t('nav.explore')}
      showBack={true}
    >
      {/* 1. Clean Dashboard-Style Store Header (All secondary options tucked in ⋮ menu) */}
      {shop && (
        <CompactStoreHeader
          shop={shop}
          productsCount={totalProductCount || products.length}
          offersCount={offers.length}
          coords={coords}
          isHindi={isHindi}
          menuItems={storefrontMenuItems}
          onOpenStoreInfo={() => setShowShopDetailModal(true)}
        />
      )}

      {/* 1.1 Store Live Status & Collapsible Offers Strip (Hidden when open & no offers) */}
      <ShopStatusAndOffersBar
        shop={shop}
        offers={offers}
        isHindi={isHindi}
      />

      {/* 2. Curated Shelf Detail View OR Scoped Store Catalog */}
      {activeShelf ? (
        <CuratedShelfDetailView
          shelf={activeShelf}
          onBack={() => setActiveShelf(null)}
          onProductClick={openProductDetail}
          isProductSaved={isProductSaved}
          onToggleSave={toggleSaveProduct}
          shopName={shop?.name}
          shopSlug={shop?.slug}
          isHindi={isHindi}
        />
      ) : (
        <>
          <StorefrontCatalogToolbar
            shopName={shop?.name}
            isHindi={isHindi}
            t={t}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            isListening={isListening}
            onVoiceSearch={handleVoiceSearch}
            onBarcodePrompt={handleBarcodePrompt}
            isSuggestionsOpen={isSuggestionsOpen}
            setIsSuggestionsOpen={setIsSuggestionsOpen}
            searchSuggestions={searchSuggestions}
            setSearchSuggestions={setSearchSuggestions}
            isLoadingSuggestions={isLoadingSuggestions}
            recentSearches={recentSearches}
            onSelectSuggestion={(term) => {
              setSearchTerm(term);
              setIsSuggestionsOpen(false);
              setBrowseMode('grid');
              setRecentSearches(persistRecentSearch(term));
            }}
            onSelectRecent={(term) => {
              setSearchTerm(term);
              setIsSuggestionsOpen(false);
              setBrowseMode('grid');
            }}
            onRemoveRecent={(term) => setRecentSearches(removeRecentSearch(term))}
            onClearAllRecent={() => setRecentSearches(clearAllRecentSearches())}
            onSubmitSearch={() => {
              setIsSuggestionsOpen(false);
              if (searchTerm.trim()) {
                setRecentSearches(persistRecentSearch(searchTerm.trim()));
              }
            }}
            sortBy={sortBy}
            setSortBy={setSortBy}
            browseMode={browseMode}
            setBrowseMode={setBrowseMode}
            totalItemsCount={totalProductCount || products.length}
            filteredCount={filteredProducts.length}
            quickFilter={quickFilter}
            setQuickFilter={setQuickFilter}
            quickFilterCounts={quickFilterCounts}
            hasApparelProducts={hasApparelProducts}
            selectedSize={selectedSize}
            setSelectedSize={setSelectedSize}
            availableCategories={availableCategories}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            products={products}
            isProductInCategory={isProductInCategory}
            onCompareNearby={() => navigate(`/explore?search=${encodeURIComponent(shop?.category || shop?.name || '')}&compare=true`)}
          />

          {loading && products.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center' }}>
              <LoadingSpinner fullScreen={false} message={isHindi ? 'दुकान का कैटलॉग लोड हो रहा है...' : 'Loading store catalog...'} />
            </div>
          ) : (isSearchingServer && filteredProducts.length === 0) ? (
            <div style={{ padding: '40px 0', textAlign: 'center' }}>
              <LoadingSpinner fullScreen={false} message={isHindi ? 'दुकान के पूरे कैटलॉग में खोज जारी है...' : 'Searching full store catalog...'} />
            </div>
          ) : filteredProducts.length === 0 ? (
            searchTerm.trim() ? (
              <ZeroDeadEndSearchState
                query={searchTerm}
                onSelectPopular={(term) => {
                  setSearchTerm(term);
                  setBrowseMode('grid');
                  setRecentSearches(persistRecentSearch(term));
                }}
                onResetFilters={() => {
                  setQuickFilter('ALL');
                  setSelectedCategory('ALL');
                  setSelectedSize('ALL');
                  setSearchTerm('');
                }}
                isHindi={isHindi}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <EmptyState
                  icon={Package}
                  title={isHindi ? 'कोई सामान नहीं मिला' : 'No Products Found'}
                  description={isHindi ? 'कृपया सर्च या कैटेगोरी बदलकर देखें' : 'Try searching another name or picking a different category'}
                />
                {(quickFilter !== 'ALL' || selectedCategory !== 'ALL' || selectedSize !== 'ALL') && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickFilter('ALL');
                      setSelectedCategory('ALL');
                      setSelectedSize('ALL');
                      setSearchTerm('');
                    }}
                    className="btn btn-primary"
                    style={{ marginTop: '12px', padding: '8px 18px', fontSize: '0.8rem' }}
                  >
                    ✕ {t('products.reset_filters', 'Reset all')}
                  </button>
                )}
              </div>
            )
          ) : (
            <>
              <DidYouMeanBanner
                originalQuery={searchTerm}
                suggestedQuery={spellCorrection}
                onApplySuggestion={(term) => {
                  setSearchTerm(term);
                  setBrowseMode('grid');
                  setRecentSearches(persistRecentSearch(term));
                }}
                isHindi={isHindi}
              />

              {browseMode === 'aisles' && searchTerm.trim() === '' && selectedCategory === 'ALL' && quickFilter === 'ALL' && (
                <CuratedStoreAisles
                  products={products}
                  onOpenShelf={(shelfData) => setActiveShelf(shelfData)}
                  onSelectCategory={(cat) => {
                    setSelectedCategory(cat);
                    setBrowseMode('grid');
                  }}
                  onSelectQuickFilter={(qf) => {
                    setQuickFilter(qf);
                    setBrowseMode('grid');
                  }}
                  onProductClick={openProductDetail}
                  isProductSaved={isProductSaved}
                  onToggleSave={toggleSaveProduct}
                  shopName={shop?.name}
                  shopSlug={shop?.slug}
                  isHindi={isHindi}
                />
              )}

              {browseMode === 'aisles' && searchTerm.trim() === '' && selectedCategory === 'ALL' && quickFilter === 'ALL' && (
                <div className="storefront-section-divider">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Package size={18} color="var(--color-primary)" />
                    <h3 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                      {isHindi ? 'दुकान का पूरा कैटलॉग' : 'All Store Products'}
                    </h3>
                  </div>
                  <span className="storefront-chip" style={{ cursor: 'default' }}>
                    {filteredProducts.length} {isHindi ? 'सामान' : 'items'}
                  </span>
                </div>
              )}

              <div className="customer-product-grid">
                {filteredProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    highlightQuery={searchTerm}
                    isSaved={isProductSaved(p.id)}
                    onToggleSave={toggleSaveProduct}
                    onClick={() => openProductDetail(p)}
                    shopName={shop?.name}
                    shopSlug={shop?.slug}
                  />
                ))}
              </div>

              {loadingMore && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0', gap: '8px' }}>
                  <LoadingSpinner fullScreen={false} size="small" />
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                    {isHindi ? 'दुकान से और सामान लोड हो रहा है...' : 'Loading more products from this store...'}
                  </span>
                </div>
              )}

              {!loadingMore && hasMore && filteredProducts.length >= PAGE_LIMIT && (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <button
                    type="button"
                    onClick={loadMoreProducts}
                    className="storefront-load-more-btn"
                  >
                    {isHindi ? 'और सामान देखें (Load More)' : 'Load More Products'}
                  </button>
                </div>
              )}

              {!hasMore && filteredProducts.length > 0 && (
                <div style={{ textAlign: 'center', padding: '20px 0 8px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {isHindi
                    ? `इस दुकान के सभी ${products.length} सामान दिखाए जा चुके हैं ✨`
                    : `You've reached the end of this store's catalog (${products.length} items) ✨`}
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* 6. Shop Reviews Section */}
      {shop && <ShopReviewsSection shopSlug={shop.slug} shopName={shop.name} />}

      {/* 7. Product Detail Modal */}
      {inspectedProduct && (
        <ProductDetailModal
          product={inspectedProduct}
          onClose={() => setInspectedProduct(null)}
          onReserve={handleReserveFromModal}
          isMerchant={false}
        />
      )}

      {/* 8. Reservation Success Modal (6-Digit Counter PIN & Instant Directions) */}
      <StorefrontReservationSuccessModal
        reservationSuccess={reservationSuccess}
        onClose={() => setReservationSuccess(null)}
        shop={shop}
        isHindi={isHindi}
        t={t}
      />

      {/* 9. Shop Detail Modal */}
      {showShopDetailModal && shop && (
        <ShopDetailModal
          shop={shop}
          coords={coords}
          onClose={() => setShowShopDetailModal(false)}
        />
      )}
    </AppLayout>
  );
};

export default StorefrontScreen;
