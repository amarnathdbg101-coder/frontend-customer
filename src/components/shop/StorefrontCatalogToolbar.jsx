import React, { useState } from 'react';
import { Barcode, LayoutGrid, Mic, MicOff, SlidersHorizontal, Sparkles } from 'lucide-react';
import { SearchInput } from '../ui';
import { SearchSuggestionsDropdown } from '../customer/SearchSuggestionsDropdown';

/**
 * StorefrontCatalogToolbar
 * Clean, progressive-disclosure toolbar:
 * - Default view: only Search (+ Barcode & Voice + Filters button) and Category chips.
 * - Advanced options (Sort, View Mode, Price/Deal Quick Filters, Apparel Sizes, Compare Nearby)
 *   stay neatly tucked inside the expandable Filters panel until tapped.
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
  onCompareNearby,
}) => {
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);

  const activeExtraCount =
    (quickFilter !== 'ALL' ? 1 : 0) +
    (selectedSize !== 'ALL' ? 1 : 0) +
    (sortBy !== 'relevant' ? 1 : 0);

  const hasAnyActiveFilter =
    activeExtraCount > 0 ||
    selectedCategory !== 'ALL' ||
    searchTerm.trim() !== '';

  return (
    <div id="shop-products-section" className="storefront-sticky-toolbar">
      {/* 1. Primary Clean Row: Search + Barcode + Voice + Filters Toggle */}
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
          onClick={onVoiceSearch}
          title={isListening ? (isHindi ? 'सुन रहे हैं... रोकें' : 'Listening... click to stop') : (isHindi ? 'बोलकर खोजें' : 'Voice Search')}
          className={`storefront-icon-btn ${isListening ? 'storefront-icon-btn--listening' : ''}`}
          aria-label="Voice search"
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <button
          type="button"
          onClick={() => setShowFiltersPanel((prev) => !prev)}
          aria-expanded={showFiltersPanel}
          aria-label={isHindi ? 'फ़िल्टर और सॉर्ट' : 'Filters & Sort'}
          className="storefront-icon-btn"
          style={{
            position: 'relative',
            borderColor: showFiltersPanel || activeExtraCount > 0 ? 'var(--color-primary)' : undefined,
            backgroundColor: showFiltersPanel || activeExtraCount > 0 ? 'var(--color-primary-light)' : undefined,
          }}
        >
          <SlidersHorizontal size={17} />
          {activeExtraCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                minWidth: '17px',
                height: '17px',
                borderRadius: '999px',
                backgroundColor: 'var(--color-primary)',
                color: '#ffffff',
                fontSize: '0.65rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 4px',
              }}
            >
              {activeExtraCount}
            </span>
          )}
        </button>
      </div>

      {/* 2. Expandable Filters, Sort, View Mode & Size Panel (Hidden by default) */}
      {showFiltersPanel && (
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '12px',
            marginBottom: '10px',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {/* Sort + View Mode + Item Count */}
          <div className="storefront-mode-row" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
            <div className="storefront-mode-segmented">
              <button
                type="button"
                onClick={() => setBrowseMode('aisles')}
                className={`storefront-mode-btn ${browseMode === 'aisles' ? 'is-active' : ''}`}
              >
                <Sparkles size={13} />
                <span>{isHindi ? 'शेल्व्स' : 'Aisles'}</span>
              </button>
              <button
                type="button"
                onClick={() => setBrowseMode('grid')}
                className={`storefront-mode-btn ${browseMode === 'grid' ? 'is-active' : ''}`}
              >
                <LayoutGrid size={13} />
                <span>{isHindi ? 'ग्रिड' : 'Grid'}</span>
              </button>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="storefront-sort-select"
              style={{ height: '34px', fontSize: '0.74rem' }}
            >
              <option value="relevant">⚡ {isHindi ? 'लोकप्रिय' : 'Relevant'}</option>
              <option value="price_low">💰 {isHindi ? 'कम कीमत' : 'Price: Low'}</option>
              <option value="price_high">💎 {isHindi ? 'अधिक कीमत' : 'Price: High'}</option>
              <option value="discount">🔥 {isHindi ? 'छूट % OFF' : 'Discount %'}</option>
            </select>
          </div>

          {/* Quick Price & Deal Filters */}
          <div className="storefront-scroll-row" style={{ marginBottom: 0, paddingBottom: '2px' }}>
            <button
              type="button"
              onClick={() => setQuickFilter('ALL')}
              className={`storefront-chip ${quickFilter === 'ALL' ? 'is-active' : ''}`}
            >
              {t('products.quick_filter_all', 'All')} ({totalItemsCount})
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

          {/* Apparel Sizes (Only when store has apparel) */}
          {hasApparelProducts && (
            <div className="storefront-scroll-row" style={{ alignItems: 'center', marginBottom: 0, paddingBottom: '2px' }}>
              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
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
                  {sz === 'ALL' ? (isHindi ? 'सभी' : 'All') : sz}
                </button>
              ))}
            </div>
          )}

          {/* Barcode & Compare with nearby stores subtle actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid var(--border-subtle)', gap: '8px', flexWrap: 'wrap' }}>
            {onBarcodePrompt && (
              <button
                type="button"
                onClick={onBarcodePrompt}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Barcode size={14} color="var(--color-primary)" />
                {isHindi ? 'बारकोड / SKU स्कैन' : 'Barcode / SKU Search'}
              </button>
            )}
            {onCompareNearby && (
              <button
                type="button"
                onClick={onCompareNearby}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-primary)',
                  fontSize: '0.75rem',
                  fontWeight: 750,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                {isHindi ? 'पास की दुकानों से तुलना ➔' : 'Compare nearby stores ➔'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3. Always-Visible Slim Category Filter Chips */}
      {availableCategories.length > 0 && (
        <div className="storefront-scroll-row" style={{ marginBottom: '2px' }}>
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`storefront-chip ${selectedCategory === 'ALL' ? 'is-active' : ''}`}
          >
            {isHindi ? 'सभी' : 'All'} ({products.length})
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

      {/* 4. Active Filters Summary + 1-Tap Reset (Only when a filter is active) */}
      {hasAnyActiveFilter && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '5px 10px',
            marginTop: '4px',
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
              setSortBy('relevant');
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
