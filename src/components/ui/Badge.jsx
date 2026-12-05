import React from 'react';

export const Badge = ({
  variant = 'neutral', // 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'
  size = 'md', // 'sm' | 'md'
  icon: Icon,
  children,
  pill = true,
  onClick,
  style = {},
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: {
      padding: '2px 8px',
      fontSize: '0.72rem',
      gap: '4px',
    },
    md: {
      padding: '4px 10px',
      fontSize: '0.8rem',
      gap: '6px',
    },
  }[size] || {
    padding: '4px 10px',
    fontSize: '0.8rem',
    gap: '6px',
  };

  const variantStyles = {
    primary: {
      backgroundColor: 'var(--color-primary-light, #eff6ff)',
      color: 'var(--color-primary, #2563eb)',
      border: '1px solid rgba(37, 99, 235, 0.2)',
    },
    success: {
      backgroundColor: 'var(--color-success-light, #f0fdf4)',
      color: 'var(--color-success-text, #15803d)',
      border: '1px solid #bbf7d0',
    },
    warning: {
      backgroundColor: 'var(--color-warning-light, #fffbeb)',
      color: 'var(--color-warning-text, #92400e)',
      border: '1px solid #fde68a',
    },
    danger: {
      backgroundColor: 'var(--color-danger-light, #fef2f2)',
      color: 'var(--color-danger-text, #991b1b)',
      border: '1px solid #fecaca',
    },
    info: {
      backgroundColor: 'var(--color-info-light, #f0f9ff)',
      color: 'var(--color-info, #0369a1)',
      border: '1px solid #bae6fd',
    },
    neutral: {
      backgroundColor: 'var(--bg-surface-subtle, #f1f5f9)',
      color: 'var(--text-secondary, #475569)',
      border: '1px solid var(--border-subtle, #e2e8f0)',
    },
  }[variant] || {
    backgroundColor: 'var(--bg-surface-subtle, #f1f5f9)',
    color: 'var(--text-secondary, #475569)',
    border: '1px solid var(--border-subtle, #e2e8f0)',
  };

  return (
    <span
      className={`badge badge-${variant} ${className}`}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontWeight: 600,
        borderRadius: pill ? '9999px' : '6px',
        lineHeight: 1.2,
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
        ...sizeStyles,
        ...variantStyles,
        ...style,
      }}
      {...props}
    >
      {Icon && <Icon size={size === 'sm' ? 12 : 14} style={{ flexShrink: 0 }} />}
      {children}
    </span>
  );
};
