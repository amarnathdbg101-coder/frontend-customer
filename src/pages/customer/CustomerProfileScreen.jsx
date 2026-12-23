import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Globe,
  MapPin,
  Bell,
  HelpCircle,
  ChevronRight,
  LogOut,
  Plus,
  Mail,
  Phone,
  Moon,
  Sun,
  Store,
  Heart,
  ShieldCheck,
} from 'lucide-react';
import { AppLayout}  from '../../components/layout/AppLayout';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useSaved } from '../../context/SavedContext';

export const ProfileScreen = () => {
  const navigate = useNavigate();

const [profilePic, setProfilePic] = useState(
  () => localStorage.getItem('user_profile_pic') || ''
);

const handlePhotoChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onloadend = () => {
    setProfilePic(reader.result);
    localStorage.setItem('user_profile_pic', reader.result);
  };
  reader.readAsDataURL(file);
};

  // Safe context destructuring (crash se bachne ke liye)
  const auth = useAuth?.() || {};
  const { user = null, logout } = auth;

  const lang = useLanguage?.() || {};
  const { isHindi = false, setLanguage } = lang;

  let savedShops = [];
  let savedProducts = [];
  try {
    const saved = useSaved?.();
    if (saved) {
      savedShops = Array.isArray(saved.savedShops) ? saved.savedShops : [];
      savedProducts = Array.isArray(saved.savedProducts) ? saved.savedProducts : [];
    }
  } catch (err) {
    savedShops = [];
    savedProducts = [];
  }

  const [isDarkMode, setIsDarkMode] = useState(false);

  const displayName = user?.full_name || user?.name || 'Guest User';
  const displayEmail = user?.email || 'Not added';
  const displayPhone = user?.phone || 'Not added';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleToggleLanguage = () => {
    if (typeof setLanguage === 'function') {
      setLanguage(isHindi ? 'en' : 'hi');
    }
  };

  const handleLogout = async () => {
    try {
      if (typeof logout === 'function') {
        await logout();
      }
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
      navigate('/login');
    }
  };

  const menuRowStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 16px',
    background: 'transparent',
    border: 'none',
    width: '100%',
    cursor: 'pointer',
    textAlign: 'left',
    borderBottom: '1px solid #f1f5f9',
  };

  const iconBoxStyle = {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: '#eff6ff',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  };

  return (
    <AppLayout>
      <div
        style={{
          minHeight: '100vh',
          background: isDarkMode ? '#0f172a' : '#f8fafc',
          color: isDarkMode ? '#f8fafc' : '#0f172a',
          padding: '16px',
          paddingBottom: '96px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        {/* Profile Header Card */}
        <div
          style={{
             background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 50%, #93c5fd 100%)',

            borderRadius: '20px',
            padding: '20px',
            color: '#ffffff',
            boxShadow: '0 10px 25px rgba(37, 99, 235, 0.25)',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <label style={{ position: 'relative', cursor: 'pointer', flexShrink: 0 }}>
  <div
    style={{
      width: '58px',
      height: '58px',
      borderRadius: '50%',
      background: 'rgba(255,255,255,0.2)',
      border: '2px solid rgba(255,255,255,0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '20px',
      fontWeight: '700',
      overflow: 'hidden',
    }}
  >
    {profilePic ? (
      <img
        src={profilePic}
        alt="Profile"
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    ) : (
      initials || 'U'
    )}
  </div>
  <span
    style={{
      position: 'absolute',
      bottom: '-2px',
      right: '-2px',
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      background: '#ffffff',
      color: '#372872',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '11px',
      boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
    }}
  >
    📷
  </span>
  <input
    type="file"
    accept="image/*"
    onChange={handlePhotoChange}
    style={{ display: 'none' }}
  />
</label>

            
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: '18px',
                  fontWeight: '700',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {displayName}
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '13px', opacity: 0.9 }}>
                {isHindi ? 'सत्यापित ग्राहक खाता' : 'Verified Customer Account'}
              </p>
            </div>
            <ShieldCheck size={22} />
          </div>

          {/* Stats Pills */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              marginTop: '18px',
            }}
          >
            <div
              onClick={() => navigate('/saved')}
              style={{
                background: 'rgba(255,255,255,0.16)',
                borderRadius: '14px',
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
              }}
            >
              <Store size={18} />
              <div>
                <div style={{ fontSize: '18px', fontWeight: '700', lineHeight: 1.1 }}>
                  {savedShops.length}
                </div>
                <div style={{ fontSize: '12px', opacity: 0.9 }}>
                  {isHindi ? 'सेव्ड दुकानें' : 'Saved Shops'}
                </div>
              </div>
            </div>

            <div
              onClick={() => navigate('/saved')}
              style={{
                background: 'rgba(255,255,255,0.16)',
                borderRadius: '14px',
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
              }}
            >
              <Heart size={18} />
              <div>
                <div style={{ fontSize: '18px', fontWeight: '700', lineHeight: 1.1 }}>
                  {savedProducts.length}
                </div>
                <div style={{ fontSize: '12px', opacity: 0.9 }}>
                  {isHindi ? 'सेव्ड प्रोडक्ट्स' : 'Saved Products'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Info Card */}
        <div
          style={{
            background: isDarkMode ? '#1e293b' : '#ffffff',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '16px',
            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#64748b', marginBottom: '12px' }}>
            {isHindi ? 'संपर्क जानकारी' : 'Contact Information'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={iconBoxStyle}>
              <Mail size={16} />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>
                {isHindi ? 'ईमेल' : 'Email'}
              </div>
              <div style={{ fontSize: '14px', fontWeight: '500' }}>{displayEmail}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={iconBoxStyle}>
              <Phone size={16} />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>
                {isHindi ? 'फ़ोन नंबर' : 'Phone'}
              </div>
              <div style={{ fontSize: '14px', fontWeight: '500' }}>{displayPhone}</div>
            </div>
          </div>
        </div>

        {/* Preferences & Menu */}
        <div
          style={{
            background: isDarkMode ? '#1e293b' : '#ffffff',
            borderRadius: '16px',
            overflow: 'hidden',
            marginBottom: '16px',
            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
          }}
        >
          <button type="button" onClick={handleToggleLanguage} style={menuRowStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={iconBoxStyle}>
                <Globe size={18} />
              </div>
              <span style={{ fontSize: '14px', fontWeight: '500', color: isDarkMode ? '#f8fafc' : '#0f172a' }}>
                {isHindi ? 'भाषा बदलें (English)' : 'Language (हिंदी)'}
              </span>
            </div>
            <ChevronRight size={18} color="#94a3b8" />
          </button>

          <button type="button" onClick={() => setIsDarkMode((prev) => !prev)} style={menuRowStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={iconBoxStyle}>
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </div>
              <span style={{ fontSize: '14px', fontWeight: '500', color: isDarkMode ? '#f8fafc' : '#0f172a' }}>
                {isHindi ? 'डार्क मोड' : 'Dark Mode'}
              </span>
            </div>
            <span style={{ fontSize: '12px', color: '#2563eb', fontWeight: '600' }}>
              {isDarkMode ? 'ON' : 'OFF'}
            </span>
          </button>

          <button type="button" onClick={() => navigate('/addresses')} style={menuRowStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={iconBoxStyle}>
                <MapPin size={18} />
              </div>
              <span style={{ fontSize: '14px', fontWeight: '500', color: isDarkMode ? '#f8fafc' : '#0f172a' }}>
                {isHindi ? 'मेरा पता' : 'Saved Addresses'}
              </span>
            </div>
            <ChevronRight size={18} color="#94a3b8" />
          </button>

          <button type="button" onClick={() => navigate('/notifications')} style={menuRowStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={iconBoxStyle}>
                <Bell size={18} />
              </div>
              <span style={{ fontSize: '14px', fontWeight: '500', color: isDarkMode ? '#f8fafc' : '#0f172a' }}>
                {isHindi ? 'नोटिफिकेशन' : 'Notifications'}
              </span>
            </div>
            <ChevronRight size={18} color="#94a3b8" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/help')}
            style={{ ...menuRowStyle, borderBottom: 'none' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={iconBoxStyle}>
                <HelpCircle size={18} />
              </div>
              <span style={{ fontSize: '14px', fontWeight: '500', color: isDarkMode ? '#f8fafc' : '#0f172a' }}>
                {isHindi ? 'सहायता और सपोर्ट' : 'Help & Support'}
              </span>
            </div>
            <ChevronRight size={18} color="#94a3b8" />
          </button>
        </div>

        {/* Sign Out Button */}
        <button
          type="button"
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: '14px',
            border: '1px solid #fee2e2',
            background: '#fef2f2',
            color: '#dc2626',
            fontSize: '14px',
            fontWeight: '600',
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
    </AppLayout>
  );
};

export default ProfileScreen;
