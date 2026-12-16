import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { sessionState } from '../../utils/sessionState';
import { GoogleLoginButton } from '../../components/auth/GoogleLoginButton';

export const LoginScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithGoogle, login, register } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({ name: '', email: '', password: '' });
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  // Reset Password Modal state
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isResetOpen) setIsResetOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isResetOpen]);

  const clearFeedback = () => {
    setErrors({ name: '', email: '', password: '' });
    setStatus(null);
  };

  const triggerShake = () => {
    setShake(false);
    setTimeout(() => setShake(true), 10);
  };

  const handleAuthSuccess = useCallback((res) => {
    const user = res?.user || res?.data?.user;
    if (user && (user.role === 'merchant' || user.role === 'shop')) {
      setStatus({ type: 'error', message: 'Please use the Merchant Portal for shop accounts.' });
      return;
    }
    const targetRoute = sessionState.getRedirectAfterLogin() || location.state?.from?.pathname || '/';
    navigate(targetRoute, { replace: true });
  }, [location, navigate]);

  const handleGoogleSuccess = useCallback(async (idToken) => {
    clearFeedback();
    try {
      const res = await loginWithGoogle(idToken);
      handleAuthSuccess(res);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Google sign-in failed.' });
      triggerShake();
    }
  }, [loginWithGoogle, handleAuthSuccess]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearFeedback();

    const nextErrors = { name: '', email: '', password: '' };
    let valid = true;

    if (isSignUp && fullName.trim().length < 2) {
      nextErrors.name = 'Please enter your full name.';
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
      valid = false;
    }

    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
      valid = false;
    }

    if (!valid) {
      setErrors(nextErrors);
      triggerShake();
      return;
    }

    setLoading(true);
    try {
      let res;
      if (isSignUp) {
        res = await register({
          full_name: fullName.trim(),
          email: email.trim(),
          password,
        });
      } else {
        res = await login(email.trim(), password);
      }
      handleAuthSuccess(res);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Authentication failed.' });
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const openResetModal = () => {
    setResetError('');
    setResetEmail(email.trim());
    setIsResetOpen(true);
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!resetEmail.trim() || !emailRegex.test(resetEmail.trim())) {
      setResetError('Please enter a valid email address.');
      return;
    }
    setResetError('');
    setIsResetOpen(false);
    setStatus({
      type: 'success',
      message: `Password reset link sent to ${resetEmail.trim()}.`,
    });
  };

  return (
    <>
      <style>{`
        .ss-login-root {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          background-color: #f8fafc;
          background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
          background-size: 20px 20px;
          color: #1e293b;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          overflow: hidden;
        }
        .ss-orb-sky {
          position: fixed;
          top: -96px;
          left: -96px;
          width: 384px;
          height: 384px;
          border-radius: 9999px;
          background: rgba(125, 211, 252, 0.25);
          filter: blur(64px);
          pointer-events: none;
        }
        .ss-orb-teal {
          position: fixed;
          bottom: -112px;
          right: -80px;
          width: 448px;
          height: 448px;
          border-radius: 9999px;
          background: rgba(94, 234, 212, 0.20);
          filter: blur(64px);
          pointer-events: none;
        }
        .ss-card-wrap {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 410px;
        }
        @keyframes ssShake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-6px); }
          40%, 80% { transform: translateX(6px); }
        }
        .ss-animate-shake { animation: ssShake 0.35s ease-in-out; }
        .ss-glass {
          background: rgba(255, 255, 255, 0.86);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(255, 255, 255, 0.9);
          box-shadow: 0 20px 50px -12px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(226, 232, 240, 0.7);
          border-radius: 24px;
          padding: 36px 32px;
        }
        .ss-emblem-box {
          position: relative;
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #082f49 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(255, 255, 255, 0.15);
          box-shadow: 0 12px 24px -6px rgba(2, 132, 199, 0.35);
          margin: 0 auto 20px;
        }
        .ss-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 28px;
          text-align: center;
          letter-spacing: -0.02em;
        }
        .ss-divider {
          display: flex;
          align-items: center;
          margin: 24px 0;
        }
        .ss-divider-line {
          flex-grow: 1;
          height: 1px;
          background: rgba(226, 232, 240, 0.9);
        }
        .ss-divider-text {
          margin: 0 14px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #94a3b8;
        }
        .ss-label {
          display: block;
          font-size: 12px;
          font-weight: 500;
          color: #334155;
          margin-bottom: 6px;
        }
        .ss-input {
          width: 100%;
          height: 44px;
          padding: 0 14px;
          border-radius: 12px;
          border: 1px solid #cbd5e1;
          background: rgba(255, 255, 255, 0.92);
          font-size: 14px;
          color: #0f172a;
          box-sizing: border-box;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .ss-input:focus {
          outline: none;
          border-color: #0284c7;
          box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.14);
        }
        .ss-input-error { border-color: #fb7185 !important; }
        .ss-err-text { margin-top: 6px; font-size: 12px; color: #e11d48; }
        .ss-btn-submit {
          width: 100%;
          height: 44px;
          border-radius: 12px;
          border: none;
          background: linear-gradient(135deg, #0f172a 0%, #0369a1 100%);
          color: #ffffff;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 8px 20px -4px rgba(3, 105, 161, 0.35);
          transition: opacity 0.15s, transform 0.1s;
        }
        .ss-btn-submit:hover { opacity: 0.95; }
        .ss-btn-submit:disabled { opacity: 0.65; cursor: not-allowed; }
        .ss-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          background: rgba(15, 23, 42, 0.35);
          backdrop-filter: blur(4px);
        }
        .ss-modal-box {
          width: 100%;
          max-width: 370px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.96);
          padding: 24px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          border: 1px solid #e2e8f0;
        }
      `}</style>

      <div className="ss-login-root">
        <div className="ss-orb-sky" />
        <div className="ss-orb-teal" />

        <main className="ss-card-wrap">
          <div className={shake ? 'ss-animate-shake' : ''}>
            <div className="ss-glass">
              {/* Medium Geometric "S" Brand Emblem */}
              <div className="ss-emblem-box">
                <svg width="32" height="32" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="sRibbonTop" x1="10" y1="8" x2="36" y2="26" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#7dd3fc" />
                      <stop offset="55%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#0284c7" />
                    </linearGradient>
                    <linearGradient id="sRibbonBottom" x1="12" y1="22" x2="38" y2="40" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#5eead4" />
                      <stop offset="55%" stopColor="#14b8a6" />
                      <stop offset="100%" stopColor="#0ea5e9" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M34 13.5C34 10.4624 31.5376 8 28.5 8H19.5C15.3579 8 12 11.3579 12 15.5C12 19.6421 15.3579 23 19.5 23H28.5C30.433 23 32 24.567 32 26.5"
                    stroke="url(#sRibbonTop)"
                    strokeWidth="5.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M14 34.5C14 37.5376 16.4624 40 19.5 40H28.5C32.6421 40 36 36.6421 36 32.5C36 28.3579 32.6421 25 28.5 25H19.5C17.567 25 16 23.433 16 21.5"
                    stroke="url(#sRibbonBottom)"
                    strokeWidth="5.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <h1 className="ss-title">
                {isSignUp ? 'Create an account' : 'Welcome back'}
              </h1>

              {/* Status Banner */}
              {status && (
                <div
                  role="alert"
                  style={{
                    marginBottom: '20px',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 500,
                    background: status.type === 'success' ? '#ecfdf5' : '#fff1f2',
                    color: status.type === 'success' ? '#047857' : '#be123c',
                    border: `1px solid ${status.type === 'success' ? '#a7f3d0' : '#fecdd3'}`,
                  }}
                >
                  {status.message}
                </div>
              )}

              {/* Live Google Login Button */}
              <GoogleLoginButton
                text="continue_with"
                onSuccess={handleGoogleSuccess}
                onError={(err) => setStatus({ type: 'error', message: err.message || 'Google login failed' })}
              />

              {/* Minimal Divider */}
              <div className="ss-divider">
                <div className="ss-divider-line" />
                <span className="ss-divider-text">or</span>
                <div className="ss-divider-line" />
              </div>

              {/* Clean Placeholder-Free Auth Form */}
              <form onSubmit={handleSubmit} noValidate>
                {isSignUp && (
                  <div style={{ marginBottom: '18px' }}>
                    <label htmlFor="fullName" className="ss-label">Full name</label>
                    <input
                      id="fullName"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={`ss-input ${errors.name ? 'ss-input-error' : ''}`}
                    />
                    {errors.name && <p className="ss-err-text">{errors.name}</p>}
                  </div>
                )}

                <div style={{ marginBottom: '18px' }}>
                  <label htmlFor="email" className="ss-label">Email address</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`ss-input ${errors.email ? 'ss-input-error' : ''}`}
                  />
                  {errors.email && <p className="ss-err-text">{errors.email}</p>}
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label htmlFor="password" className="ss-label" style={{ marginBottom: 0 }}>Password</label>
                    {!isSignUp && (
                      <button
                        type="button"
                        onClick={openResetModal}
                        style={{ background: 'none', border: 'none', padding: 0, fontSize: '12px', fontWeight: 500, color: '#0369a1', cursor: 'pointer' }}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isSignUp ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`ss-input ${errors.password ? 'ss-input-error' : ''}`}
                      style={{ paddingRight: '42px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex' }}
                    >
                      {showPassword ? (
                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                        </svg>
                      ) : (
                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.password && <p className="ss-err-text">{errors.password}</p>}
                </div>

                {!isSignUp && (
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
                    <input
                      id="remember"
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      style={{ width: '16px', height: '16px', accentColor: '#0284c7', cursor: 'pointer' }}
                    />
                    <label htmlFor="remember" style={{ marginLeft: '8px', fontSize: '12px', color: '#475569', cursor: 'pointer' }}>
                      Keep me signed in
                    </label>
                  </div>
                )}

                <button type="submit" disabled={loading} className="ss-btn-submit">
                  <span>
                    {loading
                      ? (isSignUp ? 'Creating account...' : 'Signing in...')
                      : (isSignUp ? 'Create account' : 'Sign in')}
                  </span>
                </button>
              </form>

              <p style={{ marginTop: '24px', textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
                <span>{isSignUp ? 'Already have an account?' : 'Don’t have an account?'}</span>
                <button
                  type="button"
                  onClick={() => { setIsSignUp((prev) => !prev); clearFeedback(); }}
                  style={{ marginLeft: '4px', background: 'none', border: 'none', padding: 0, fontWeight: 600, color: '#0369a1', cursor: 'pointer' }}
                >
                  {isSignUp ? 'Sign in' : 'Sign up'}
                </button>
              </p>
            </div>
          </div>
        </main>

        {/* Reset Password Modal */}
        {isResetOpen && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.target === e.currentTarget && setIsResetOpen(false)}
            className="ss-modal-backdrop"
          >
            <div className="ss-modal-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', margin: 0 }}>Reset password</h2>
                <button
                  type="button"
                  onClick={() => setIsResetOpen(false)}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleResetSubmit} noValidate>
                <div style={{ marginBottom: '20px' }}>
                  <label htmlFor="resetEmail" className="ss-label">Email address</label>
                  <input
                    id="resetEmail"
                    type="email"
                    autoFocus
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="ss-input"
                  />
                  {resetError && <p className="ss-err-text">{resetError}</p>}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setIsResetOpen(false)}
                    style={{ height: '40px', padding: '0 16px', borderRadius: '12px', border: 'none', background: '#f1f5f9', color: '#475569', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="ss-btn-submit"
                    style={{ width: 'auto', height: '40px', padding: '0 20px', fontSize: '12px' }}
                  >
                    Send reset link
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default LoginScreen;
