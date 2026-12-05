import React, { useRef } from 'react';
import {
  Search,
  X,
  Mic,
  MicOff,
  Loader2,
  Scale,
} from 'lucide-react';
import { SearchSuggestionsDropdown } from './SearchSuggestionsDropdown';

export const SearchHeroSection = ({
  searchTerm = '',
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  isSearchingServer = false,
  isSuggestionsOpen = false,
  onOpenSuggestions,
  onCloseSuggestions,
  searchSuggestions = [],
  isLoadingSuggestions = false,
  onSelectSuggestion,
  recentSearches = [],
  onSelectRecent,
  onRemoveRecent,
  onClearAllRecent,
  isVoiceListening = false,
  onToggleVoiceSearch,
  onOpenSmartSearch,
  isHindi = false,
}) => {
  const inputRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onCloseSuggestions?.();
      onSearchSubmit?.(searchTerm);
    }
  };

  return (
    <section
      className="search-hero-section"
      aria-label={isHindi ? 'सामान खोजें' : 'Product search'}
      style={{
        padding: '6px 0 2px 0',
        width: '100%',
        maxWidth: '100vw',
        boxSizing: 'border-box',
        overflow: 'visible',
        position: 'relative',
        zIndex: 60,
      }}
    >
      <div className="search-hero-inner" style={{ position: 'relative', overflow: 'visible' }}>
        {!searchTerm && (
          <div className="search-hero-heading" style={{ marginBottom: '10px' }}>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary, #0f172a)', margin: '0 0 3px 0', lineHeight: 1.25 }}>
              {isHindi ? 'अपने आसपास ज़रूरत का सामान खोजें' : 'Find what you need, close to home'}
            </h1>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary, #475569)', margin: 0, lineHeight: 1.4 }}>
              {isHindi ? 'स्थानीय दुकानों के सामान और उपलब्ध जानकारी देखें।' : 'Browse products and availability shared by local shops.'}
            </p>
          </div>
        )}

        <div
          className="hero-search-wrapper"
          role="search"
          style={{
            width: '100%',
            maxWidth: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
            position: 'relative',
            zIndex: 70,
          }}
        >
          <div
            className={`hero-search-box ${isSuggestionsOpen ? 'is-focused' : ''}`}
            onClick={() => inputRef.current?.focus()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 8px 6px 14px',
              backgroundColor: 'var(--bg-surface, #ffffff)',
              border: '1.5px solid var(--border-subtle, #e2e8f0)',
              borderRadius: '14px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
              boxSizing: 'border-box',
              width: '100%',
              maxWidth: '100%',
              minWidth: 0,
            }}
          >
            <div className="search-icon-slot" style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              {isSearchingServer ? (
                <Loader2 size={18} className="animate-spin text-primary" color="#0f172a" />
              ) : (
                <Search size={18} color="#0f172a" />
              )}
            </div>

            <input
              ref={inputRef}
              type="search"
              aria-label={isHindi ? 'दुकानों या सामान में खोजें' : 'Search for products or nearby shops'}
              placeholder={
                isVoiceListening
                  ? (isHindi ? 'सुन रहे हैं... बोलिए (जैसे: अमूल दूध)' : 'Listening... Speak now (e.g. Amul Milk)')
                  : (isHindi ? 'सामान, दुकान या ब्रांड खोजें...' : 'Search products, brands, shops...')
              }
              value={searchTerm}
              onFocus={() => onOpenSuggestions?.()}
              onChange={(e) => {
                onSearchChange?.(e.target.value);
                onOpenSuggestions?.();
              }}
              onKeyDown={handleKeyDown}
              style={{
                flex: 1,
                minWidth: '70px',
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                fontSize: '0.86rem',
                fontWeight: 600,
                color: isVoiceListening ? '#dc2626' : 'var(--text-primary, #0f172a)',
              }}
            />

            {/* Clear Input Button */}
            {searchTerm && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearSearch?.();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '6px',
                  minWidth: '32px',
                  minHeight: '32px',
                  cursor: 'pointer',
                  color: 'var(--text-muted, #64748b)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '6px',
                  flexShrink: 0,
                }}
                aria-label={isHindi ? 'खोज साफ़ करें' : 'Clear search'}
                title={isHindi ? 'साफ़ करें' : 'Clear search'}
              >
                <X size={16} />
              </button>
            )}

            {/* Voice Search Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleVoiceSearch?.();
              }}
              style={{
                background: isVoiceListening ? '#fef2f2' : 'var(--bg-surface-subtle, #f1f5f9)',
                border: isVoiceListening ? '1.5px solid #dc2626' : '1px solid var(--border-subtle, #e2e8f0)',
                borderRadius: '8px',
                padding: '7px',
                minWidth: '34px',
                minHeight: '34px',
                cursor: 'pointer',
                color: isVoiceListening ? '#dc2626' : 'var(--text-secondary, #475569)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transition: 'border-color 0.15s ease, background-color 0.15s ease',
              }}
              title={isVoiceListening ? (isHindi ? 'सुन रहे हैं... रोकें' : 'Listening... click to stop') : (isHindi ? 'बोलकर खोजें' : 'Voice search')}
              aria-label={isVoiceListening ? (isHindi ? 'सुन रहे हैं... रोकें' : 'Listening... click to stop') : (isHindi ? 'बोलकर खोजें' : 'Voice search')}
            >
              {isVoiceListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>

            {/* Search Submit Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCloseSuggestions?.();
                onSearchSubmit?.(searchTerm);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '8px 14px',
                minHeight: '36px',
                backgroundColor: 'var(--color-primary, #2563eb)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'background-color 0.15s ease',
              }}
              aria-label={isHindi ? 'सामान खोजें' : 'Search products'}
              title={isHindi ? 'खोजें' : 'Search'}
            >
              <Search size={14} />
              <span>{isHindi ? 'सर्च' : 'Search'}</span>
            </button>
          </div>

          {/* Live Autocomplete Suggestions Dropdown */}
          <SearchSuggestionsDropdown
            isOpen={isSuggestionsOpen}
            onClose={onCloseSuggestions}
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

        {onOpenSmartSearch && (
          <div className="search-hero-tools" style={{ marginTop: '8px', display: 'flex', justifyContent: 'flex-start' }}>
            <button
              type="button"
              className="search-hero-compare"
              onClick={onOpenSmartSearch}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'transparent',
                border: 'none',
                color: 'var(--color-primary, #2563eb)',
                padding: '6px 2px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
              title={isHindi ? 'आस-पास की दुकानों में तुलना करें' : 'Compare nearby stores'}
            >
              <Scale size={13} color="var(--color-primary, #2563eb)" aria-hidden="true" />
              <span>{isHindi ? 'दुकानों की कीमतें तुलना करें' : 'Compare nearby store prices'} →</span>
            </button>
          </div>
        )}
      </div>
      <style>{`
        @keyframes voiceInlinePulse {
          0% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.5);
          }
          50% {
            transform: scale(1.08);
            box-shadow: 0 0 0 6px rgba(239, 68, 68, 0.15);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
          }
        }
      `}</style>
    </section>
  );
};

export default SearchHeroSection;
