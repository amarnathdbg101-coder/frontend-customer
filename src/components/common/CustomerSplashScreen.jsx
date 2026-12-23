import React, { useEffect, useState } from 'react';
import { Store, Tag, ShoppingBag, BookOpen } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const SPLASH_SESSION_KEY = 'shopsilo_customer_splash_seen';

/**
 * Animated Splash Screen matching the Flutter ShopSilo Splash choreography:
 * 1. Dark Aurora backdrop (#090D1A) with breathing Indigo & Emerald glow
 * 2. Elastic ShopSilo logo badge drop with expanding shockwave rings & laser sweep
 * 3. 4 orbiting Customer capability nodes (Explore, Deals, Pickups, Khata)
 * 4. Bold "ShopSilo" metallic shimmer reveal + tagline pill + 2s progress bar
 */
export const CustomerSplashScreen = ({ onComplete }) => {
  const { isHindi } = useLanguage();
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = setTimeout(() => setExiting(true), 2000);
    const doneTimer = setTimeout(() => {
      try {
        sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }
      onComplete?.();
    }, 2300);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const nodes = [
    {
      id: 'explore',
      label: isHindi ? 'दुकानें' : 'Explore',
      Icon: Store,
      posStyle: { top: '6px', left: '6px' },
      color: '#60a5fa',
      delay: '0.32s',
    },
    {
      id: 'deals',
      label: isHindi ? 'डील्स' : 'Deals',
      Icon: Tag,
      posStyle: { top: '6px', right: '6px' },
      color: '#34d399',
      delay: '0.42s',
    },
    {
      id: 'pickups',
      label: isHindi ? 'पिकअप' : 'Pickups',
      Icon: ShoppingBag,
      posStyle: { bottom: '6px', left: '6px' },
      color: '#fbbf24',
      delay: '0.52s',
    },
    {
      id: 'khata',
      label: isHindi ? 'खाता' : 'Khata',
      Icon: BookOpen,
      posStyle: { bottom: '6px', right: '6px' },
      color: '#a78bfa',
      delay: '0.62s',
    },
  ];

  return (
    <div
      role="status"
      aria-label="ShopSilo Loading"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'linear-gradient(180deg, #0b1120 0%, #0f172a 50%, #090d1a 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'scale(1.06)' : 'scale(1)',
        transition: 'opacity 0.28s ease-out, transform 0.28s ease-in',
        pointerEvents: exiting ? 'none' : 'auto',
      }}
    >
      <style>{`
        @keyframes ssPulseIndigo {
          0%, 100% { transform: translate(-24px, -18px) scale(1); }
          50% { transform: translate(16px, 10px) scale(1.08); }
        }
        @keyframes ssPulseEmerald {
          0%, 100% { transform: translate(28px, 22px) scale(1); }
          50% { transform: translate(-12px, -10px) scale(1.06); }
        }
        @keyframes ssBadgeDrop {
          0% { opacity: 0; transform: translateY(-38px) scale(0.35); }
          65% { opacity: 1; transform: translateY(4px) scale(1.06); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes ssRingExpand {
          0% { opacity: 0.55; transform: scale(0.65); }
          100% { opacity: 0; transform: scale(1.75); }
        }
        @keyframes ssLaserSweep {
          0% { top: 14%; opacity: 0; }
          20% { opacity: 0.95; }
          80% { opacity: 0.95; }
          100% { top: 84%; opacity: 0; }
        }
        @keyframes ssNodePop {
          0% { opacity: 0; transform: scale(0.5) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes ssTitleSlide {
          0% { opacity: 0; transform: translateY(18px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes ssShimmer {
          0% { background-position: -150% 0; }
          100% { background-position: 150% 0; }
        }
        @keyframes ssProgressFill {
          0% { width: 6%; }
          100% { width: 100%; }
        }
      `}</style>

      {/* Breathing Aurora Blobs */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: '360px',
          height: '360px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(79,70,229,0.28) 0%, transparent 70%)',
          animation: 'ssPulseIndigo 3.4s ease-in-out infinite',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: '320px',
          height: '320px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 70%)',
          animation: 'ssPulseEmerald 3.8s ease-in-out infinite',
          pointerEvents: 'none',
        }}
      />

      {/* Center Stage (220x220) */}
      <div
        style={{
          position: 'relative',
          width: '220px',
          height: '220px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Expanding Shockwave Rings */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            width: '108px',
            height: '108px',
            borderRadius: '50%',
            border: '2px solid rgba(99,102,241,0.5)',
            animation: 'ssRingExpand 1.1s cubic-bezier(0.22,1,0.36,1) 0.15s forwards',
            opacity: 0,
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            width: '108px',
            height: '108px',
            borderRadius: '50%',
            border: '2px solid rgba(52,211,153,0.45)',
            animation: 'ssRingExpand 1.2s cubic-bezier(0.22,1,0.36,1) 0.35s forwards',
            opacity: 0,
          }}
        />

        {/* 4 Customer Capability Orbit Nodes */}
        {nodes.map(({ id, label, Icon, posStyle, color, delay }) => (
          <div
            key={id}
            style={{
              position: 'absolute',
              ...posStyle,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '5px 9px',
              borderRadius: '9999px',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.14)',
              backdropFilter: 'blur(8px)',
              color: '#f8fafc',
              fontSize: '11px',
              fontWeight: 700,
              opacity: 0,
              animation: `ssNodePop 0.45s cubic-bezier(0.34,1.56,0.64,1) ${delay} forwards`,
            }}
          >
            <Icon size={12} color={color} />
            <span>{label}</span>
          </div>
        ))}

        {/* Hero Glassmorphic Storefront Bag Emblem (Exact 1:1 Flutter Splash Design) */}
        <div
          style={{
            position: 'relative',
            width: '86px',
            height: '86px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 55%, #312e81 100%)',
            border: '1.4px solid rgba(255,255,255,0.28)',
            boxShadow: '0 0 28px rgba(99,102,241,0.45), 0 14px 32px rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            animation: 'ssBadgeDrop 0.65s cubic-bezier(0.34,1.56,0.64,1) forwards',
          }}
        >
          {/* Storefront Handle + 3 Receipt Lines + Emerald ₹ Badge */}
          <svg width="58" height="58" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path
              d="M18 22C18 14.5 24 10 32 10C40 10 46 14.5 46 22"
              stroke="rgba(255,255,255,0.92)"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <line x1="15" y1="30" x2="49" y2="30" stroke="rgba(255,255,255,0.94)" strokeWidth="4.4" strokeLinecap="round" />
            <line x1="15" y1="40" x2="39" y2="40" stroke="rgba(255,255,255,0.68)" strokeWidth="4.4" strokeLinecap="round" />
            <line x1="15" y1="50" x2="45" y2="50" stroke="rgba(255,255,255,0.94)" strokeWidth="4.4" strokeLinecap="round" />
            <circle cx="49" cy="50" r="10.5" fill="#10b981" />
            <text
              x="49"
              y="54"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="12"
              fontWeight="900"
              fontFamily="system-ui, sans-serif"
            >
              ₹
            </text>
          </svg>

          {/* Emerald Laser Scan Line */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '8px',
              right: '8px',
              height: '2px',
              borderRadius: '2px',
              background: 'linear-gradient(90deg, transparent, #34d399, transparent)',
              boxShadow: '0 0 8px #34d399',
              animation: 'ssLaserSweep 1.1s ease-in-out 0.35s forwards',
              opacity: 0,
            }}
          />
        </div>
      </div>

      {/* Brand Title with Shimmer */}
      <h1
        style={{
          margin: '14px 0 8px',
          fontSize: '30px',
          fontWeight: 900,
          letterSpacing: '-0.02em',
          background: 'linear-gradient(110deg, #ffffff 35%, #a7f3d0 50%, #ffffff 65%)',
          backgroundSize: '250% 100%',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          animation: 'ssTitleSlide 0.55s ease-out 0.45s both, ssShimmer 1.3s ease-in-out 0.7s 1',
        }}
      >
        ShopSilo
      </h1>

      {/* Tagline Pill */}
      <div
        style={{
          padding: '6px 14px',
          borderRadius: '20px',
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(129,140,248,0.28)',
          color: 'rgba(255,255,255,0.88)',
          fontSize: '12px',
          fontWeight: 600,
          letterSpacing: '0.3px',
          animation: 'ssTitleSlide 0.5s ease-out 0.65s both',
        }}
      >
        {isHindi
          ? 'आसपास की दुकानें • डील्स • पिकअप • खाता'
          : 'Local Shops • Live Deals • Pickups • Khata'}
      </div>

      {/* Bottom Progress Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: '36px',
          width: '112px',
          height: '3.5px',
          borderRadius: '4px',
          background: 'rgba(255,255,255,0.12)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            borderRadius: '4px',
            background: 'linear-gradient(90deg, #6366f1, #34d399)',
            animation: 'ssProgressFill 2.0s ease-out forwards',
          }}
        />
      </div>
    </div>
  );
};

export const shouldShowCustomerSplash = () => {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.MODE === 'test') return false;
  try {
    return !sessionStorage.getItem(SPLASH_SESSION_KEY);
  } catch {
    return false;
  }
};

export default CustomerSplashScreen;
