import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Pencil,
  CheckCircle2,
  Phone,
  Mail,
  Settings,
  Sun,
  Moon,
  Globe,
  MapPin,
  Bell,
  HelpCircle,
  ChevronRight,
  LogOut,
  Plus,
} from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useSaved } from '../../context/SavedContext';

export const ProfileScreen = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isHindi, setLanguage } = useLanguage();
  const { savedShops = [], savedProducts = [] } = useSaved?.() || {};

  const [isDarkMode, setIsDarkMode] = useState(false);

  const displayName = user?.full_name || user?.name || 'Saket Kumar 24-CS-61';
  const displayEmail = user?.email || 'amarnath@gmail.com';
  const displayPhone = user?.phone || user?.mobile || null;
  const savedCount = (savedShops?.length || 0) + (savedProducts?.length || 0);
  const pickupsCount = String(user?.pickups_count ?? 4).padStart(2, '0');
  const khataBalance = user?.khata_balance ?? 0;

  const handleSignOut = async () => {
    try {
      if (logout) await logout();
      navigate('/login');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  return (
    <AppLayout
      title={isHindi ? 'मेरा अकाउंट और सेटिंग्स' : 'My Account & Settings'}
      subtitle={isHindi ? 'व्यक्तिगत विवरण और प्राथमिकताएँ' : 'Personal Details & Preferences'}
      showBack={true}
    >
      <div
        style={{
          minHeight: 'calc(100dvh - 130px)',
          background: '#f8fafc',
          padding: '14px 16px 96px',
          fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
          color: '#0f172a',
        }}
      >
        <div style={{ maxWidth: '520px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* 1. Profile Hero Card */}
          <div
            style={{
              background: 'linear-gradient(160deg, #fff8ed 0%, #ffffff 55%, #f0fdfa 100%)',
              borderRadius: '22px',
              border: '1px solid #f1e6d2',
              padding: '22px 16px 18px',
              textAlign: 'center',
              boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
            }}
          >
            {/* Avatar with Camera Badge */}
            <div style={{ position: 'relative', width: '92px', height: '92px', margin: '0 auto 14px' }}>
              <div
                style={{
                  width: '92px',
                  height: '92px',
                  borderRadius: '9999px',
                  background: '#0f172a',
                  border: '3px solid #ffffff',
                  boxShadow: '0 6px 16px rgba(15, 23, 42, 0.14)',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontSize: '34px',
                  fontWeight: 800,
                }}
              >
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={displayName}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  (displayName[0] || 'S').toUpperCase()
                )}
              </div>

              <button
                type="button"
                aria-label="Change profile photo"
                style={{
                  position: 'absolute',
                  right: '0',
                  bottom: '0',
                  width: '30px',
                  height: '30px',
                  borderRadius: '9999px',
                  background: '#d97706',
                  border: '2px solid #ffffff',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(217, 119, 6, 0.35)',
                }}
              >
                <Camera size={14} />
              </button>
            </div>

            {/* Name + Edit Profile */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '10px',
              }}
            >
              <h2 style={{ fontSize: '19px', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
                {displayName}
              </h2>
              <button
                type="button"
                onClick={() => navigate('/profile/edit')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '5px 11px',
                  borderRadius: '9999px',
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  color: '#334155',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <Pencil size={12} />
                <span>{isHindi ? 'एडिट' : 'Edit Profile'}</span>
              </button>
            </div>

            {/* Verified Customer Badge */}
            <div style={{ marginBottom: '16px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 14px',
                  borderRadius: '9999px',
                  background: '#dcfce7',
                  border: '1px solid #86efac',
                  color: '#166534',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                <CheckCircle2 size={14} />
                <span>{isHindi ? 'वेरीफाइड ग्राहक (Shopper)' : 'Verified Customer (Shopper)'}</span>
              </span>
            </div>

            {/* 3 Stat Pills */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => navigate('/pickups')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '9999px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  fontSize: '12px',
                  color: '#475569',
                  cursor: 'pointer',
                }}
              >
                <strong style={{ color: '#0f172a' }}>{pickupsCount}</strong> {isHindi ? 'पिकअप' : 'Pickups'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/saved')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '9999px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  fontSize: '12px',
                  color: '#475569',
                  cursor: 'pointer',
                }}
              >
                <strong style={{ color: '#0f172a' }}>{savedCount}</strong> {isHindi ? 'सेव्ड शॉप्स' : 'Saved Shops'}
              </button>

              <div
                style={{
                  padding: '6px 12px',
                  borderRadius: '9999px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  fontSize: '12px',
                  color: '#475569',
                }}
              >
                <strong style={{ color: '#0f172a' }}>₹{khataBalance}</strong> {isHindi ? 'खाता' : 'Khata'}
              </div>
            </div>
          </div>

          {/* 2. Contact Information Card */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1px solid #e2e8f0',
              padding: '16px',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '11.5px',
                fontWeight: 800,
                color: '#334155',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                marginBottom: '14px',
              }}
            >
              <Phone size={14} color="#475569" />
              <span>{isHindi ? 'संपर्क जानकारी' : 'Contact Information'}</span>
            </div>

            {/* Mobile Number Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                paddingBottom: '12px',
                borderBottom: '1px solid #f1f5f9',
                marginBottom: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <Phone size={16} color="#64748b" />
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: displayPhone ? '#0f172a' : '#b45309',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {displayPhone || (isHindi ? 'कोई मोबाइल नंबर लिंक नहीं है' : 'No mobile number linked')}
                </span>
              </div>

              {!displayPhone && (
                <button
                  type="button"
                  onClick={() => navigate('/profile/link-phone')}
                  style={{
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '7px 12px',
                    borderRadius: '10px',
                    background: '#115e59',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={13} />
                  <span>{isHindi ? 'नंबर लिंक करें' : 'Link Mobile Number'}</span>
                </button>
              )}
            </div>

            {/* Email Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <Mail size={16} color="#64748b" />
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>{displayEmail}</span>
              <span
                style={{
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  background: '#dcfce7',
                  color: '#166534',
                  fontSize: '10.5px',
                  fontWeight: 700,
                }}
              >
                {isHindi ? 'वेरीफाइड' : 'Verified'}
              </span>
            </div>
          </div>

          {/* 3. App Preferences Card */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1px solid #e2e8f0',
              padding: '16px',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                fontSize: '11.5px',
                fontWeight: 800,
                color: '#334155',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                marginBottom: '14px',
              }}
            >
              <Settings size={14} color="#475569" />
              <span>{isHindi ? 'ऐप प्राथमिकताएँ' : 'App Preferences'}</span>
            </div>

            {/* Display Theme Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                paddingBottom: '14px',
                borderBottom: '1px solid #f1f5f9',
                marginBottom: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#fef3c7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#d97706',
                  }}
                >
                  <Sun size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a' }}>
                    {isHindi ? 'डिस्प्ले थीम' : 'Display Theme'}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                    {isDarkMode
                      ? isHindi ? 'डार्क मोड सक्रिय है' : 'Dark mode active'
                      : isHindi ? 'लाइट मोड सक्रिय है' : 'Light mode active'}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  padding: '3px',
                  borderRadius: '10px',
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsDarkMode(false)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 9px',
                    borderRadius: '7px',
                    border: 'none',
                    background: !isDarkMode ? '#ffffff' : 'transparent',
                    color: !isDarkMode ? '#0f172a' : '#64748b',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    boxShadow: !isDarkMode ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  }}
                >
                  <Sun size={12} />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsDarkMode(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '5px 9px',
                    borderRadius: '7px',
                    border: 'none',
                    background: isDarkMode ? '#115e59' : 'transparent',
                    color: isDarkMode ? '#ffffff' : '#64748b',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Moon size={12} />
                  <span>Dark</span>
                </button>
              </div>
            </div>

            {/* App Language Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                paddingBottom: '14px',
                borderBottom: '1px solid #f1f5f9',
                marginBottom: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#eff6ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#2563eb',
                  }}
                >
                  <Globe size={18} />
                </div>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a' }}>
                    {isHindi ? 'ऐप भाषा' : 'App Language'}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                    {isHindi ? 'हिन्दी या English चुनें' : 'Choose Hindi or English'}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  padding: '3px',
                  borderRadius: '10px',
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                }}
              >
                <button
                  type="button"
                  onClick={() => setLanguage('hi')}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '7px',
                    border: 'none',
                    background: isHindi ? '#115e59' : 'transparent',
                    color: isHindi ? '#ffffff' : '#475569',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '7px',
                    border: 'none',
                    background: !isHindi ? '#115e59' : 'transparent',
                    color: !isHindi ? '#ffffff' : '#475569',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  English
                </button>
              </div>
            </div>

            {/* Quick Action Links */}
            {[
              { icon: MapPin, label: isHindi ? 'सेव किए गए पते' : 'Saved Addresses', path: '/addresses' },
              { icon: Bell, label: isHindi ? 'नोटिफिकेशन सेटिंग्स' : 'Notification Settings', path: '/notifications' },
              { icon: HelpCircle, label: isHindi ? 'मदद और सहायता' : 'Help & Support', path: '/support' },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigate(item.path)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 4px',
                    background: 'none',
                    border: 'none',
                    borderBottom: idx < 2 ? '1px solid #f1f5f9' : 'none',
                    cursor: 'pointer',
                    color: '#0f172a',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Icon size={17} color="#475569" />
                    <span style={{ fontSize: '13.5px', fontWeight: 600 }}>{item.label}</span>
                  </div>
                  <ChevronRight size={16} color="#94a3b8" />
                </button>
              );
            })}
          </div>

          {/* 4. Sign Out Button */}
          <button
            type="button"
            onClick={handleSignOut}
            style={{
              width: '100%',
              height: '48px',
              borderRadius: '14px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#dc2626',
              fontSize: '14px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
            }}
          >
            <LogOut size={16} />
            <span>{isHindi ? 'साइन आउट' : 'Sign Out'}</span>
          </button>
        </div>
      </div>
    </AppLayout>
  );
};

export default ProfileScreen;
