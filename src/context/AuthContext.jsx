import { sessionState } from '../utils/sessionState';
/**
 * Customer Authentication Context
 * 
 * Features:
 * 1. Synchronous instant local storage hydration (zero flicker on page load / refresh).
 * 2. Cross-tab session sync with window storage events.
 * 3. Silent background profile verification.
 * 4. Resilient login, registration, and clean logout.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/auth.api';
import { shopApi } from '../api/shop.api';
import { localCache } from '../utils/localCache';
import { cacheEvents, CACHE_EVENTS } from '../utils/cacheEvents';

const AuthContext = createContext(null);

// One-time legacy migration from deprecated 'shopme_*' to standard 'shopsilo_*'
if (typeof window !== 'undefined') {
  try {
    const legacyToken = localStorage.getItem('shopme_token');
    if (legacyToken && !localStorage.getItem('shopsilo_token')) {
      localStorage.setItem('shopsilo_token', legacyToken);
    }
    const legacyUser = localStorage.getItem('shopme_user');
    if (legacyUser && !localStorage.getItem('shopsilo_user')) {
      localStorage.setItem('shopsilo_user', legacyUser);
    }
    localStorage.removeItem('shopme_token');
    localStorage.removeItem('shopme_user');
  } catch (_) {}
}

const safeGetStorage = (key) => {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(key) || null;
  } catch {
    return null;
  }
};

const safeSetStorage = (key, value) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, value);
  } catch (_) {}
};

const safeRemoveStorage = (key) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(key);
  } catch (_) {}
};

const getStoredToken = () => safeGetStorage('shopsilo_token');

const getStoredUser = () => {
  try {
    const saved = safeGetStorage('shopsilo_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(getStoredToken);
  const [user, setUser] = useState(getStoredUser);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(false); // Initial state is instantly hydrated from storage

  // Fetch shop details if user is a merchant/staff
  const fetchShopDetails = useCallback(async () => {
    try {
      const shopData = await shopApi.getMyShop();
      setShop(shopData);
    } catch {
      setShop(null);
    }
  }, []);

  // Logout handler
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setShop(null);
    safeRemoveStorage('shopsilo_token');
    safeRemoveStorage('shopsilo_user');
    sessionState.clearAll();
    localCache.clearPrefix('shopsilo_cache_khata_');
    localCache.clearPrefix('shopsilo_cache_reservations_');
    cacheEvents.emit(CACHE_EVENTS.AUTH_LOGOUT);
  }, []);

  // Synchronize auth state across browser tabs & listen for 401 expiry events
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'shopsilo_token' || e.key === 'shopsilo_user') {
        setToken(getStoredToken());
        setUser(getStoredUser());
      }
    };

    const handleAuthExpired = () => {
      logout();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('shopsilo:auth_expired', handleAuthExpired);

    // Initial background verification
    const activeToken = getStoredToken();
    const activeUser = getStoredUser();
    if (activeToken && activeUser) {
      if (activeUser.role === 'shop' || activeUser.role === 'merchant' || activeUser.role === 'admin') {
        fetchShopDetails();
      } else {
        // Silently verify customer session validity with backend
        if (typeof authApi?.getProfile === 'function') {
          authApi.getProfile().catch((err) => {
            const msg = (err?.message || '').toLowerCase();
            if (msg.includes('user not found') || msg.includes('unauthorized') || msg.includes('session expired')) {
              logout();
            }
          });
        }
      }
    }

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('shopsilo:auth_expired', handleAuthExpired);
    };
  }, [logout, fetchShopDetails]);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await authApi.login(email, password);
      const accessToken = res.access_token || res.data?.access_token;
      const userData = res.user || res.data?.user;

      if (accessToken && userData) {
        setToken(accessToken);
        setUser(userData);
        safeSetStorage('shopsilo_token', accessToken);
        safeSetStorage('shopsilo_user', JSON.stringify(userData));

        if (userData.role === 'shop' || userData.role === 'merchant' || userData.role === 'admin') {
          fetchShopDetails();
        }
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  // Google Login handler for Customers
  const loginWithGoogle = async (idToken) => {
    setLoading(true);
    try {
      const res = await authApi.googleLogin(idToken, 'customer');
      const accessToken = res.access_token || res.data?.access_token;
      const userData = res.user || res.data?.user;

      if (accessToken && userData) {
        setToken(accessToken);
        setUser(userData);
        safeSetStorage('shopsilo_token', accessToken);
        safeSetStorage('shopsilo_user', JSON.stringify(userData));
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await authApi.register(userData);
      const accessToken = res.access_token || res.data?.access_token;
      const userObj = res.user || res.data?.user;

      if (accessToken && userObj) {
        setToken(accessToken);
        setUser(userObj);
        safeSetStorage('shopsilo_token', accessToken);
        safeSetStorage('shopsilo_user', JSON.stringify(userObj));
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  // Update local user state
  const updateUser = (updatedFields) => {
    setUser((prev) => {
      const updated = { ...(prev || {}), ...updatedFields };
      safeSetStorage('shopsilo_user', JSON.stringify(updated));
      return updated;
    });
  };

  // Update local shop state
  const updateShopState = (updatedFields) => {
    setShop((prev) => (prev ? { ...prev, ...updatedFields } : updatedFields));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        shop,
        token,
        loading,
        isAuthenticated: !!token,
        isMerchant: Boolean(user && (user.role === 'shop' || user.role === 'merchant' || user.role === 'admin')),
        login,
        loginWithGoogle,
        register,
        logout,
        updateUser,
        updateShopState,
        refreshShop: fetchShopDetails,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
