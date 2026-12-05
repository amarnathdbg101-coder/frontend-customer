import React, { useRef, useState, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { AppHeader } from './AppHeader';
import { BottomNav } from './BottomNav';
import { DesktopNavbar } from './DesktopNavbar';
import { AppFooter } from './AppFooter';
import { useLanguage } from '../../context/LanguageContext';

const PULL_THRESHOLD = 64;
const MAX_PULL = 96;

export const AppLayout = ({
  children,
  title,
  subtitle,
  showBack = false,
  hideNav = false,
  showFooter = true,
  rightAction = null,
  customHeader = null,
  hideDesktopNav = false,
  onRefresh = null,
}) => {
  const { isHindi } = useLanguage();
  const touchStartYRef = useRef(null);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleTouchStart = useCallback((e) => {
    if (isRefreshing) return;
    const scrollTop = window.scrollY ?? document.documentElement.scrollTop ?? 0;
    if (scrollTop <= 2 && e.touches && e.touches.length === 1) {
      touchStartYRef.current = e.touches[0].clientY;
    } else {
      touchStartYRef.current = null;
    }
  }, [isRefreshing]);

  const handleTouchMove = useCallback((e) => {
    if (touchStartYRef.current == null || isRefreshing) return;
    const scrollTop = window.scrollY ?? document.documentElement.scrollTop ?? 0;
    if (scrollTop > 2) {
      touchStartYRef.current = null;
      setPullDistance(0);
      return;
    }
    const delta = e.touches[0].clientY - touchStartYRef.current;
    if (delta > 8) {
      const damped = Math.min(MAX_PULL, (delta - 8) * 0.55);
      setPullDistance(damped);
    } else {
      setPullDistance(0);
    }
  }, [isRefreshing]);

  const handleTouchEnd = useCallback(async () => {
    if (touchStartYRef.current == null || isRefreshing) {
      setPullDistance(0);
      return;
    }
    const triggered = pullDistance >= PULL_THRESHOLD;
    touchStartYRef.current = null;
    if (!triggered) {
      setPullDistance(0);
      return;
    }

    setIsRefreshing(true);
    setPullDistance(44);
    try {
      if (typeof onRefresh === 'function') {
        await Promise.resolve(onRefresh());
      } else {
        window.location.reload();
      }
    } catch (err) {
      console.warn('Pull-to-refresh error:', err);
    } finally {
      setIsRefreshing(false);
      setPullDistance(0);
    }
  }, [isRefreshing, onRefresh, pullDistance]);

  const showIndicator = pullDistance > 6 || isRefreshing;
  const isReady = pullDistance >= PULL_THRESHOLD;

  return (
    <div className="app-container">
      {!hideNav && !hideDesktopNav && <DesktopNavbar />}
      {customHeader ? (
        customHeader
      ) : (
        <AppHeader title={title} subtitle={subtitle} showBack={showBack} rightAction={rightAction} />
      )}
      <main
        className={`app-content ${hideNav ? 'no-bottom-nav' : ''}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStartYRef.current = null;
          setPullDistance(0);
        }}
      >
        {showIndicator && (
          <div
            role="status"
            aria-live="polite"
            style={{
              height: `${Math.max(pullDistance, isRefreshing ? 40 : 0)}px`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              overflow: 'hidden',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: isReady || isRefreshing ? 'var(--color-primary, #2563eb)' : 'var(--text-secondary, #475569)',
              transition: touchStartYRef.current == null ? 'height 0.18s ease' : 'none',
            }}
          >
            <RefreshCw
              size={15}
              className={isRefreshing ? 'animate-spin' : ''}
              style={{
                transform: isRefreshing ? undefined : `rotate(${Math.min(180, Math.round((pullDistance / PULL_THRESHOLD) * 180))}deg)`,
              }}
            />
            <span>
              {isRefreshing
                ? (isHindi ? 'अपडेट हो रहा है...' : 'Refreshing...')
                : isReady
                ? (isHindi ? 'छोड़ें रीफ्रेश करने के लिए' : 'Release to refresh')
                : (isHindi ? 'रीफ्रेश करने के लिए नीचे खींचें' : 'Pull down to refresh')}
            </span>
          </div>
        )}
        {children}
        {showFooter && <AppFooter />}
      </main>

      {!hideNav && <BottomNav />}
    </div>
  );
};
