import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'danger' | 'success' | 'whatsapp' | 'ghost' | 'subtle'
  size = 'md', // 'sm' | 'md' | 'lg'
  children,
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  disabled = false,
  onClick,
  fullWidth = false,
  type = 'button',
  style = {},
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: {
      padding: '7px 12px',
      fontSize: '0.82rem',
      borderRadius: 'var(--radius-sm)',
      gap: '6px',
      minHeight: 'var(--touch-target-min)',
    },
    md: {
      padding: '10px 16px',
      fontSize: '0.92rem',
      borderRadius: 'var(--radius-md)',
      gap: '8px',
      minHeight: 'var(--touch-target-min)',
    },
    lg: {
      padding: '13px 22px',
      fontSize: '1rem',
      borderRadius: 'var(--radius-md)',
      gap: '10px',
      minHeight: '48px',
    },
  }[size] || {
    padding: '10px 16px',
    fontSize: '0.92rem',
    borderRadius: '10px',
    gap: '8px',
    minHeight: '40px',
  };

  const variantStyles = {
    primary: {
      background: 'var(--color-primary)',
      color: '#ffffff',
      border: '1px solid var(--color-primary)',
      boxShadow: 'none',
    },
    secondary: {
      backgroundColor: 'var(--bg-surface, #ffffff)',
      color: 'var(--text-primary, #0f172a)',
      border: '1px solid var(--border-strong, #cbd5e1)',
    },
    outline: {
      backgroundColor: 'transparent',
      color: 'var(--color-primary, #2563eb)',
      border: '1px solid var(--color-primary, #2563eb)',
    },
    danger: {
      backgroundColor: 'var(--color-danger, #dc2626)',
      color: '#ffffff',
      border: '1px solid var(--color-danger, #dc2626)',
    },
    success: {
      backgroundColor: 'var(--color-success, #15803d)',
      color: '#ffffff',
      border: '1px solid var(--color-success, #15803d)',
    },
    whatsapp: {
      backgroundColor: '#16a34a',
      color: '#ffffff',
      border: '1px solid #16a34a',
      boxShadow: 'none',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'var(--text-secondary, #475569)',
      border: '1px solid transparent',
    },
    subtle: {
      backgroundColor: 'var(--bg-surface-subtle, #f1f5f9)',
      color: 'var(--text-secondary, #475569)',
      border: '1px solid transparent',
    },
  }[variant] || {
    background: 'var(--color-primary)',
    color: '#ffffff',
    border: '1px solid var(--color-primary)',
    boxShadow: 'none',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`btn btn-${variant} ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 600,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition: 'background-color var(--transition-fast), border-color var(--transition-fast), box-shadow var(--transition-fast), transform var(--transition-fast)',
        width: fullWidth ? '100%' : 'auto',
        userSelect: 'none',
        textDecoration: 'none',
        ...sizeStyles,
        ...variantStyles,
        ...style,
      }}
      {...props}
    >
      {loading ? (
        <Loader2 size={size === 'sm' ? 14 : 18} style={{ animation: 'spin 1s linear infinite' }} />
      ) : Icon ? (
        <Icon size={size === 'sm' ? 14 : 18} />
      ) : null}
      {children}
      {!loading && IconRight && <IconRight size={size === 'sm' ? 14 : 18} />}
    </button>
  );
};
