import React from 'react';
import { Barcode, LayoutGrid, Mic, MicOff, Sparkles } from 'lucide-react';
import { SearchInput } from '../ui';
import { SearchSuggestionsDropdown } from '../customer/SearchSuggestionsDropdown';

/**
 * StorefrontCatalogToolbar
 * Sticky in-store search, voice/barcode triggers, sort selector,
 * view mode segmented control (Aisles vs Full Grid), quick filters,
 * apparel size chips, and dynamic category filter pills.
 */
export const StorefrontCatalogToolbar = ({
  shopName,
  isHindi,
  t,
  searchTerm,
  setSearchTerm,
  isListening,
  onVoiceSearch,
  onBarcodePrompt,
  isSuggestionsOpen,
  setIsSuggestionsOpen,
  searchSuggestions,
  setSearchSuggestions,
  isLoadingSuggestions,
  recentSearches,
  onSelectSuggestion,
  onSelectRecent,
  onRemoveRecent,
  onClearAllRecent,
  onSubmitSearch,
  sortBy,
  setSortBy,
  browseMode,
  setBrowseMode,
  totalItemsCount,
  filteredCount,
  quickFilter,
  setQuickFilter,
  quickFilterCounts,
  hasApparelProducts,
  selectedSize,
  setSelectedSize,
  availableCategories,
  selectedCategory,
  setSelectedCategory,
  products,
  isProductInCategory,
}) => {
  const hasActiveFilter =
    quickFilter !== 'ALL' ||
    selectedCategory !== 'ALL' ||
    selectedSize !== 'ALL' ||
    searchTerm.trim() !== '';

  return (
    <div id="shop-products-section" className="storefront-sticky-toolbar">
      {/* 1. In-Store Search + Barcode + Voice + Sort */}
      <div className="storefront-search-row">
        <div style={{ flex: 1, position: 'relative' }}>
          <SearchInput
            placeholder={
              isListening
                ? (isHindi ? 'सुन रहे हैं... बोलिए (जैसे: अमूल दूध)' : 'Listening... Speak now (e.g. Amul Milk)')
                : (isHindi ? `${shopName || 'दुकान'} में सामान खोजें...` : `Search inside ${shopName || 'store'}...`)
            }
            value={searchTerm}
            onFocus={() => setIsSuggestionsOpen(true)}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setIsSuggestionsOpen(true);
              if (e.target.value.trim() !== '') setBrowseMode('grid');
            }}
            onSubmit={onSubmitSearch}
            onClear={() => {
              setSearchTerm('');
              setSearchSuggestions([]);
            }}
          />

          <SearchSuggestionsDropdown
            isOpen={isSuggestionsOpen}
            onClose={() => setIsSuggestionsOpen(false)}
            query={searchTerm}
            suggestions={searchSuggestions}
            isLoading={isLoadingSuggestions}
            onSelectSuggestion={onSelectSuggestion}
            recentSearches={recentSearches}
            onSelectRecent={onSelectRecent}
            onRemoveRecent={onRemoveRecent}
            onClearAllRecent={onClearAllRecent}
            isHindi={isHindi}
          />
        </div>

        <button
          type="button"
          onClick={onBarcodePrompt}
          title={isHindi ? 'बारकोड / SKU से खोजें' : 'Scan or Enter Barcode / SKU'}
          className="storefront-icon-btn"
          aria-label={isHindi ? 'बारकोड खोजें' : 'Barcode search'}
        >
          <Barcode size={18} />
        </button>

        <button
          type="button"
          onClick={onVoiceSearch}
          title={isListening ? (isHindi ? 'सुन रहे हैं... रोकें' : 'Listening... click to stop') : (isHindi ? 'बोलकर खोजें' : 'Voice Search')}
          className={`storefront-icon-btn ${isListening ? 'storefront-icon-btn--listening' : ''}`}
          aria-label="Voice search"
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort products"
          className="storefront-sort-select"
        >
          <option value="relevant">⚡ {isHindi ? 'लोकप्रिय' : 'Relevant'}</option>
          <option value="price_low">💰 {isHindi ? 'कम कीमत' : 'Price: Low'}</option>
          <option value="price_high">💎 {isHindi ? 'अधिक कीमत' : 'Price: High'}</option>
          <option value="discount">🔥 {isHindi ? 'छूट % OFF' : 'Discount %'}</option>
        </select>
      </div>

      {/* 2. View Mode Switcher + Live Store Catalog Count */}
      <div className="storefront-mode-row">
        <div className="storefront-mode-segmented">
          <button
            type="button"
            onClick={() => setBrowseMode('aisles')}
            className={`storefront-mode-btn ${browseMode === 'aisles' ? 'is-active' : ''}`}
          >
            <Sparkles size={13} />
            <span>{isHindi ? 'सुपरमार्केट शेल्व्स' : 'Themed Aisles'}</span>
          </button>
          <button
            type="button"
            onClick={() => setBrowseMode('grid')}
            className={`storefront-mode-btn ${browseMode === 'grid' ? 'is-active' : ''}`}
          >
            <LayoutGrid size={13} />
            <span>{isHindi ? 'कैटलॉग ग्रिड' : 'Full Grid'}</span>
          </button>
        </div>

        <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
          {totalItemsCount} {isHindi ? 'सामान' : 'items'}
        </span>
      </div>

      {/* 3. Quick Price & Deal Filter Pills */}
      <div className="storefront-scroll-row">
        <button
          type="button"
          onClick={() => setQuickFilter('ALL')}
          className={`storefront-chip ${quickFilter === 'ALL' ? 'is-active' : ''}`}
        >
          {t('products.quick_filter_all', 'All')}
        </button>

        {quickFilterCounts.under99 > 0 && (
          <button
            type="button"
            onClick={() => setQuickFilter(quickFilter === 'UNDER_99' ? 'ALL' : 'UNDER_99')}
            className={`storefront-chip storefront-chip--success ${quickFilter === 'UNDER_99' ? 'is-active' : ''}`}
          >
            🏷️ {t('products.quick_filter_under_99', 'Under ₹99')} ({quickFilterCounts.under99})
          </button>
        )}

        {quickFilterCounts.under499 > 0 && (
          <button
            type="button"
            onClick={() => setQuickFilter(quickFilter === 'UNDER_499' ? 'ALL' : 'UNDER_499')}
            className={`storefront-chip ${quickFilter === 'UNDER_499' ? 'is-active' : ''}`}
          >
            🏷️ {t('products.quick_filter_under_499', 'Under ₹499')} ({quickFilterCounts.under499})
          </button>
        )}

        {quickFilterCounts.deals20 > 0 && (
          <button
            type="button"
            onClick={() => setQuickFilter(quickFilter === 'DEALS_20' ? 'ALL' : 'DEALS_20')}
            className={`storefront-chip storefront-chip--danger ${quickFilter === 'DEALS_20' ? 'is-active' : ''}`}
          >
            🔥 {t('products.quick_filter_deals_20', 'Deals (>20% Off)')} ({quickFilterCounts.deals20})
          </button>
        )}
      </div>

      {/* 4. Apparel Size Selector */}
      {hasApparelProducts && (
        <div className="storefront-scroll-row" style={{ alignItems: 'center' }}>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 800,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              whiteSpace: 'nowrap',
            }}
          >
            {isHindi ? 'साइज़:' : 'Size:'}
          </span>
          {['ALL', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'Free Size'].map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSelectedSize(sz)}
              className={`storefront-chip ${selectedSize === sz ? 'is-active' : ''}`}
              style={{ borderRadius: '8px', padding: '3px 9px' }}
            >
              {sz === 'ALL' ? (isHindi ? 'सभी साइज़' : 'All Sizes') : sz}
            </button>
          ))}
        </div>
      )}

      {/* 5. Dynamic Category Filter Chips */}
      {availableCategories.length > 0 && (
        <div className="storefront-scroll-row">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`storefront-chip ${selectedCategory === 'ALL' ? 'is-active' : ''}`}
          >
            ⚡ {isHindi ? 'सभी' : 'All'} ({products.length})
          </button>
          {availableCategories.map((cat) => {
            const count = products.filter((p) => isProductInCategory(p, cat)).length;
            const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(isSelected ? 'ALL' : cat)}
                className={`storefront-chip ${isSelected ? 'is-active' : ''}`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* 6. Active Filters Summary + 1-Tap Reset */}
      {hasActiveFilter && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '6px 10px',
            marginTop: '2px',
            backgroundColor: 'var(--bg-surface)',
            border: '1px dashed var(--border-strong)',
            borderRadius: '8px',
            fontSize: '0.73rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span>
            {t('products.showing_items_count', 'Showing {{count}} products').replace('{{count}}', filteredCount)}
          </span>
          <button
            type="button"
            onClick={() => {
              setQuickFilter('ALL');
              setSelectedCategory('ALL');
              setSelectedSize('ALL');
              setSearchTerm('');
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--color-primary)',
              fontWeight: 750,
              fontSize: '0.73rem',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            ✕ {t('products.reset_filters', 'Reset all')}
          </button>
        </div>
      )}
    </div>
  );
};

export default StorefrontCatalogToolbar;
