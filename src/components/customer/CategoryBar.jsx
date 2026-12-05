import React, { useState, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  X,
  Check,
} from 'lucide-react';
import { ALL_CATEGORIES, CATEGORY_DEPARTMENTS, getCategoryMeta } from '../../constants/categoryData';
import { CategoryExplorerModal } from './CategoryExplorerModal';
import { useLanguage } from '../../context/LanguageContext';

export function CategoryBar({ selectedCategoryId, onSelectCategory }) {
  const { isHindi } = useLanguage();
  const [isExplorerOpen, setIsExplorerOpen] = useState(false);
  const [activeDepartment, setActiveDepartment] = useState('all');
  const scrollContainerRef = useRef(null);

  const activeMeta = selectedCategoryId ? getCategoryMeta(selectedCategoryId) : null;

  // Filter categories shown in quick horizontal carousel
  const railCategories = React.useMemo(() => {
    if (activeDepartment === 'all') {
      return ALL_CATEGORIES;
    }
    return ALL_CATEGORIES.filter((c) => c.department === activeDepartment);
  }, [activeDepartment]);

  const handleScroll = (direction) => {
    if (scrollContainerRef.current) {
      const offset = direction === 'left' ? -320 : 320;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  return (
    <div style={{ marginBottom: '18px' }}>
      {/* 1. Header with Title and "View All Categories" Modal Trigger */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {isHindi ? 'श्रेणियां' : 'Categories'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsExplorerOpen(true)}
          className="btn btn-sm btn-secondary"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.78rem',
            fontWeight: 600,
            padding: '5px 12px',
            color: 'var(--text-primary)',
          }}
          title={isHindi ? 'सभी श्रेणियां देखें' : 'View all categories'}
        >
          <LayoutGrid size={14} />
          <span>{isHindi ? 'सभी देखें' : 'View All'}</span>
        </button>
      </div>

      {/* 2. Department Quick Switcher Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          overflowX: 'auto',
          scrollbarWidth: 'none',
          paddingBottom: '8px',
        }}
      >
        {CATEGORY_DEPARTMENTS.slice(0, 7).map((dept) => {
          const isActive = activeDepartment === dept.id;
          return (
            <button
              key={dept.id}
              onClick={() => setActiveDepartment(dept.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 12px',
                borderRadius: 'var(--radius-md)',
                border: isActive ? '1px solid var(--color-primary)' : '1px solid var(--border-subtle)',
                backgroundColor: isActive ? 'var(--color-primary-light)' : 'var(--bg-surface)',
                color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                fontSize: '0.76rem',
                fontWeight: isActive ? 600 : 500,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                transition: 'border-color 0.15s ease, background-color 0.15s ease',
              }}
            >
              <span>{isHindi ? dept.nameHi : dept.nameEn}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Horizontal Visual Category Rail with Desktop Left/Right Controls */}
      <div style={{ position: 'relative', marginTop: '2px' }}>
        {/* Desktop Left Scroll Button */}
        <button
          type="button"
          onClick={() => handleScroll('left')}
          style={{
            position: 'absolute',
            left: '2px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 10,
            color: 'var(--text-primary)',
          }}
          className="desktop-only-btn"
          aria-label="Scroll left"
        >
          <ChevronLeft size={18} />
        </button>

        {/* Carousel Scroll Container */}
        <div
          ref={scrollContainerRef}
          style={{
            display: 'flex',
            alignItems: 'stretch',
            gap: '10px',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            padding: '4px 2px 8px 2px',
          }}
        >
          {/* "All" Chip */}
          <button
            type="button"
            onClick={() => onSelectCategory(undefined)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: 'var(--radius-md)',
              border: !selectedCategoryId ? '1.5px solid var(--color-primary)' : '1px solid var(--border-subtle)',
              backgroundColor: !selectedCategoryId ? 'var(--color-primary-light)' : 'var(--bg-surface)',
              color: !selectedCategoryId ? 'var(--color-primary)' : 'var(--text-primary)',
              fontSize: '0.8rem',
              fontWeight: !selectedCategoryId ? 600 : 500,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
              transition: 'border-color 0.15s ease, background-color 0.15s ease',
              flexShrink: 0,
            }}
          >
            {!selectedCategoryId && <Check size={13} strokeWidth={2.5} />}
            <span>{isHindi ? 'सभी' : 'All'}</span>
          </button>

          {/* Dynamic Category Chips (Clean Monochrome, Zero Rainbow/Emojis) */}
          {railCategories.map((cat) => {
            const isSelected =
              selectedCategoryId === cat.id ||
              selectedCategoryId === cat.slug ||
              selectedCategoryId === cat.nameEn ||
              selectedCategoryId === cat.nameHi;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(isSelected ? undefined : cat.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: isSelected ? '1.5px solid var(--color-primary)' : '1px solid var(--border-subtle)',
                  backgroundColor: isSelected ? 'var(--color-primary-light)' : 'var(--bg-surface)',
                  color: isSelected ? 'var(--color-primary)' : 'var(--text-primary)',
                  fontSize: '0.8rem',
                  fontWeight: isSelected ? 600 : 500,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease, background-color 0.15s ease',
                  flexShrink: 0,
                }}
              >
                {isSelected && <Check size={13} strokeWidth={2.5} />}
                <span>{isHindi ? cat.nameHi : cat.nameEn}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop Right Scroll Button */}
        <button
          type="button"
          onClick={() => handleScroll('right')}
          style={{
            position: 'absolute',
            right: '2px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 10,
            color: 'var(--text-primary)',
          }}
          className="desktop-only-btn"
          aria-label="Scroll right"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* 4. Active Category Filter Banner */}
      {activeMeta && (
        <div
          style={{
            marginTop: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: 'rgba(79, 70, 229, 0.08)',
            border: '1px solid rgba(79, 70, 229, 0.25)',
            borderRadius: '14px',
            padding: '8px 14px',
            fontSize: '0.8rem',
            color: 'var(--text-primary)',
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.2rem' }}>{activeMeta.icon}</span>
            <span>
              {isHindi ? 'दिखा रहे हैं' : 'Filtered by'}:{' '}
              <strong style={{ color: 'var(--color-primary)', fontWeight: 800 }}>
                {isHindi ? activeMeta.nameHi : activeMeta.nameEn}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectCategory(undefined)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              border: 'none',
              backgroundColor: 'rgba(79, 70, 229, 0.15)',
              color: 'var(--color-primary)',
              borderRadius: '8px',
              padding: '4px 10px',
              fontSize: '0.74rem',
              fontWeight: 800,
              cursor: 'pointer',
              transition: 'background 0.15s ease',
            }}
          >
            <X size={13} />
            <span>{isHindi ? 'फ़िल्टर हटाएं' : 'Clear'}</span>
          </button>
        </div>
      )}

      {/* 5. Full Searchable Category Explorer Modal */}
      <CategoryExplorerModal
        isOpen={isExplorerOpen}
        onClose={() => setIsExplorerOpen(false)}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={onSelectCategory}
      />
    </div>
  );
}
