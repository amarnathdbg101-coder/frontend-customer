import React, { useContext, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Heart,
  BookOpen,
  User,
  Store,
  LogOut,
  ChevronRight,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { SavedContext } from '../../context/SavedContext';
import { getImageUrl } from '../../utils/imageUrl';

/**
 * Clean, minimal Customer Navigation Drawer.
 * Follows industry-standard monochrome iconography, concise labels,
 * grouped sections (Browse / Account), and compact Preferences.
 */
export const SideDrawer = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme, setThemeMode } = useTheme();
  const { isHindi, setLanguage } = useLanguage();
  const { cartCount, openCart } = useCart();

  const saved = useContext(SavedContext);
  const savedCount = saved
    ? (saved.savedProducts?.length || 0) + (saved.savedShops?.length || 0)
    : 0;

  // Bulletproof mobile + desktop background scroll lock while drawer is open
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined' || typeof window === 'undefined') return undefined;
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const { body, documentElement } = document;
    const prev = {
      bodyOverflow: body.style.overflow,
      htmlOverflow: documentElement.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
    };

    documentElement.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';

    return () => {
      documentElement.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.left = prev.left;
      body.style.right = prev.right;
      body.style.width = prev.width;
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNavigate = (path) => {
    onClose();
    navigate(path);
  };

  const handleOpenCart = () => {
    onClose();
    openCart();
  };

  const handleLogout = async () => {
    onClose();
    await logout();
    navigate('/login');
  };

  const currentThemeMode = theme || 'system';
  const handleThemeChange = (mode) => {
    if (setThemeMode) {
      setThemeMode(mode);
    } else {
      toggleTheme();
    }
  };

  const browseItems = [
    {
      label: isHindi ? 'एक्सप्लोर' : 'Explore',
      path: '/',
      onClick: () => handleNavigate('/'),
      icon: Home,
    },
    {
      label: isHindi ? 'डील्स' : 'Deals',
      path: '/deals',
      onClick: () => handleNavigate('/deals'),
      icon: Tag,
    },
    {
      label: isHindi ? 'कार्ट' : 'Cart',
      path: null,
      onClick: handleOpenCart,
      icon: ShoppingCart,
      badge: cartCount > 0 ? (cartCount > 9 ? '9+' : String(cartCount)) : null,
    },
  ];

  const accountItems = [
    {
      label: isHindi ? 'पिकअप' : 'Pickups',
      path: '/reservations',
      onClick: () => handleNavigate('/reservations'),
      icon: ShoppingBag,
    },
    {
      label: isHindi ? 'सेव्ड' : 'Saved',
      path: '/saved',
      onClick: () => handleNavigate('/saved'),
      icon: Heart,
      badge: savedCount > 0 ? String(savedCount) : null,
    },
    {
      label: isHindi ? 'खाता' : 'Khata',
      path: '/khata',
      onClick: () => handleNavigate('/khata'),
      icon: BookOpen,
    },
    {
      label: isHindi ? 'प्रोफ़ाइल' : 'Profile',
      path: '/profile',
      onClick: () => handleNavigate('/profile'),
      icon: User,
    },
  ];

  const renderSection = (title, items) => (
    <div style={{ marginBottom: '14px' }}>
      <div
        style={{
          fontSize: '0.68rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--text-muted, #94a3b8)',
          padding: '0 10px 6px',
        }}
      >
        {title}
      </div>
      {items.map((item) => {
        const IconComp = item.icon;
        const isActive = item.path
          ? item.path === '/'
            ? location.pathname === '/' || location.pathname === '/explore'
            : location.pathname.startsWith(item.path)
          : false;

        return (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '9px 10px',
              borderRadius: '10px',
              border: 'none',
              cursor: 'pointer',
              backgroundColor: isActive
                ? 'var(--bg-surface-subtle, #f1f5f9)'
                : 'transparent',
              color: isActive
                ? 'var(--text-primary, #0f172a)'
                : 'var(--text-secondary, #475569)',
              textAlign: 'left',
              transition: 'background-color 0.15s ease',
              marginBottom: '2px',
            }}
          >
            <IconComp
              size={18}
              strokeWidth={isActive ? 2.2 : 1.8}
              style={{
                flexShrink: 0,
                color: isActive
                  ? 'var(--color-primary, #4f46e5)'
                  : 'var(--text-secondary, #64748b)',
              }}
            />
            <span
              style={{
                flex: 1,
                fontSize: '0.86rem',
                fontWeight: isActive ? 700 : 500,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {item.label}
            </span>
            {item.badge && (
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: '9999px',
                  backgroundColor: 'var(--bg-surface-subtle, #f1f5f9)',
                  border: '1px solid var(--border-subtle, #e2e8f0)',
                  color: 'var(--text-primary, #0f172a)',
                }}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const drawerMarkup = (
    <>
      {/* Backdrop (blocks all background touch/wheel scroll) */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100dvh',
          backgroundColor: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          touchAction: 'none',
          overscrollBehavior: 'none',
          zIndex: 99998,
        }}
        onTouchMove={(e) => e.preventDefault()}
        onWheel={(e) => e.preventDefault()}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Minimal Slide-out Drawer */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          height: '100dvh',
          width: '82vw',
          maxWidth: '304px',
          backgroundColor: 'var(--bg-surface, #ffffff)',
          zIndex: 99999,
          display: 'flex',
          flexDirection: 'column',
          overscrollBehavior: 'contain',
          boxShadow: '0 20px 45px rgba(15, 23, 42, 0.28)',
          borderRight: '1px solid var(--border-subtle, #e2e8f0)',
        }}
        role="dialog"
        aria-modal="true"
        aria-label="Customer Navigation Menu"
      >
        {/* Compact Account Strip (Starts cleanly at top, no redundant logo/close bar) */}
        <div
          style={{
            padding: '16px',
            paddingTop: 'max(16px, env(safe-area-inset-top))',
            borderBottom: '1px solid var(--border-subtle, #f1f5f9)',
          }}
        >
          {isAuthenticated && user ? (
            <button
              type="button"
              onClick={() => handleNavigate('/profile')}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: 'transparent',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg-surface-subtle, #f1f5f9)',
                  border: '1px solid var(--border-subtle, #e2e8f0)',
                  color: 'var(--text-primary, #0f172a)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  flexShrink: 0,
                  overflow: 'hidden',
                }}
              >
                {user?.avatar_url ? (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={getImageUrl(user.avatar_url)}
                    alt={user.name || user.full_name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  (user?.name || user?.full_name)?.charAt(0)?.toUpperCase() || 'U'
                )}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    color: 'var(--text-primary, #0f172a)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user?.name || user?.full_name || (isHindi ? 'उपयोगकर्ता' : 'User')}
                </div>
                <div
                  style={{
                    fontSize: '0.72rem',
                    color: 'var(--text-secondary, #64748b)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user?.email || user?.phone || ''}
                </div>
              </div>
              <ChevronRight size={16} color="var(--text-muted, #94a3b8)" />
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary, #0f172a)' }}>
                  {isHindi ? 'नमस्ते, अतिथि' : 'Guest Account'}
                </div>
                <div style={{ fontSize: '0.71rem', color: 'var(--text-secondary, #64748b)' }}>
                  {isHindi ? 'ऑर्डर और खाते के लिए लॉग इन करें' : 'Sign in for pickups & khata'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleNavigate('/login')}
                style={{
                  backgroundColor: 'var(--text-primary, #0f172a)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {isHindi ? 'लॉग इन' : 'Sign In'}
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Navigation Sections */}
        <div style={{ flex: 1, overflowY: 'auto', overscrollBehavior: 'contain', WebkitOverflowScrolling: 'touch', padding: '14px 10px' }}>
          {renderSection(isHindi ? 'ब्राउज़ करें' : 'Browse', browseItems)}
          {renderSection(isHindi ? 'अकाउंट' : 'Account', accountItems)}
        </div>

        {/* Compact Preferences & Footer */}
        <div
          style={{
            padding: '12px 14px 16px',
            borderTop: '1px solid var(--border-subtle, #f1f5f9)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {/* Language & Theme in a clean 2-row compact block */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                flex: 1,
                display: 'flex',
                borderRadius: '8px',
                padding: '2px',
                border: '1px solid var(--border-subtle, #e2e8f0)',
                backgroundColor: 'var(--bg-surface-subtle, #f8fafc)',
              }}
            >
              {[
                { label: 'हिंदी', value: 'hi' },
                { label: 'EN', value: 'en' },
              ].map((opt) => {
                const active = (isHindi && opt.value === 'hi') || (!isHindi && opt.value === 'en');
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setLanguage(opt.value)}
                    style={{
                      flex: 1,
                      padding: '5px 0',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: active ? 'var(--bg-surface, #ffffff)' : 'transparent',
                      color: active ? 'var(--text-primary, #0f172a)' : 'var(--text-secondary, #64748b)',
                      fontSize: '0.74rem',
                      fontWeight: active ? 700 : 500,
                      boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                borderRadius: '8px',
                padding: '2px',
                border: '1px solid var(--border-subtle, #e2e8f0)',
                backgroundColor: 'var(--bg-surface-subtle, #f8fafc)',
              }}
            >
              {[
                { label: 'Light', value: 'light', icon: Sun },
                { label: 'Dark', value: 'dark', icon: Moon },
                { label: 'System', value: 'system', icon: Monitor },
              ].map((opt) => {
                const active = currentThemeMode === opt.value;
                const IconComp = opt.icon;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-label={opt.label}
                    onClick={() => handleThemeChange(opt.value)}
                    style={{
                      padding: '5px 8px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: active ? 'var(--bg-surface, #ffffff)' : 'transparent',
                      color: active ? 'var(--text-primary, #0f172a)' : 'var(--text-secondary, #64748b)',
                      boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <IconComp size={14} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Merchant Link + Sign Out */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '2px' }}>
            <a
              href="https://shop.shopsilo.in"
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.76rem',
                fontWeight: 600,
                color: 'var(--text-secondary, #475569)',
                textDecoration: 'none',
              }}
            >
              <Store size={14} />
              <span>{isHindi ? 'दुकानदार ऐप ↗' : 'Merchant App ↗'}</span>
            </a>

            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: 'transparent',
                  border: 'none',
                  color: '#dc2626',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  padding: '4px 6px',
                }}
              >
                <LogOut size={14} />
                <span>{isHindi ? 'लॉग आउट' : 'Sign Out'}</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(drawerMarkup, document.body);
  }
  return drawerMarkup;
};

export default SideDrawer;
