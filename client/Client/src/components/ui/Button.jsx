import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import { Loader2 } from 'lucide-react';

// ─── Variant styles ───────────────────────────────────────────────────────────
const VARIANTS = {
  primary: [
    'bg-theme-primary text-theme-primary-fg',
    'hover:bg-theme-primary-hover',
    'focus-visible:ring-theme-ring/50',
    'shadow-sm hover:shadow-glow-primary',
  ].join(' '),

  secondary: [
    'bg-theme-surface text-theme-text',
    'border border-theme-border',
    'hover:bg-theme-surface-hover',
    'focus-visible:ring-theme-ring/40',
  ].join(' '),

  ghost: [
    'bg-transparent text-theme-text',
    'hover:bg-theme-surface-alt',
    'focus-visible:ring-theme-ring/40',
  ].join(' '),

  outline: [
    'bg-transparent text-theme-primary',
    'border border-theme-primary',
    'hover:bg-theme-primary/10',
    'focus-visible:ring-theme-ring/50',
  ].join(' '),

  accent: [
    'bg-theme-accent text-theme-accent-fg',
    'hover:bg-theme-accent-hover',
    'focus-visible:ring-theme-accent/50',
    'shadow-sm hover:shadow-glow-accent',
  ].join(' '),

  danger: [
    'bg-theme-error text-white',
    'hover:opacity-90',
    'focus-visible:ring-theme-error/50',
    'shadow-sm',
  ].join(' '),

  'ghost-danger': [
    'bg-transparent text-theme-error',
    'hover:bg-theme-error/10',
    'focus-visible:ring-theme-error/40',
  ].join(' '),
};

// ─── Size styles ──────────────────────────────────────────────────────────────
const SIZES = {
  xs: 'h-7  px-2.5 text-xs  gap-1.5 rounded-lg',
  sm: 'h-8  px-3   text-sm  gap-2   rounded-xl',
  md: 'h-10 px-4   text-sm  gap-2   rounded-xl',
  lg: 'h-11 px-5   text-base gap-2.5 rounded-xl',
  xl: 'h-13 px-6   text-base gap-3   rounded-2xl',
};

// ─── Component ────────────────────────────────────────────────────────────────
const Button = forwardRef(({
  children,
  variant  = 'primary',
  size     = 'md',
  loading  = false,
  disabled = false,
  iconLeft,
  iconRight,
  fullWidth = false,
  className = '',
  onClick,
  type      = 'button',
  ...rest
}, ref) => {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      whileHover={isDisabled ? {} : { scale: 1.02 }}
      whileTap={isDisabled   ? {} : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={[
        // Base
        'relative inline-flex items-center justify-center',
        'font-medium leading-none',
        'select-none cursor-pointer',
        'outline-none focus-visible:ring-2',
        'transition-all duration-200',
        'theme-transition',
        // Variant
        VARIANTS[variant] || VARIANTS.primary,
        // Size
        SIZES[size]        || SIZES.md,
        // Width
        fullWidth ? 'w-full' : '',
        // Disabled
        isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
        // Custom
        className,
      ].join(' ')}
      {...rest}
    >
      {/* Loading spinner replaces left icon */}
      {loading ? (
        <Loader2 className="animate-spin shrink-0" size={16} />
      ) : iconLeft ? (
        <span className="shrink-0">{iconLeft}</span>
      ) : null}

      {children && (
        <span className={loading ? 'opacity-70' : ''}>
          {children}
        </span>
      )}

      {iconRight && !loading && (
        <span className="shrink-0">{iconRight}</span>
      )}
    </motion.button>
  );
});

Button.displayName = 'Button';

Button.propTypes = {
  children:  PropTypes.node,
  variant:   PropTypes.oneOf(['primary', 'secondary', 'ghost', 'outline', 'accent', 'danger', 'ghost-danger']),
  size:      PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  loading:   PropTypes.bool,
  disabled:  PropTypes.bool,
  iconLeft:  PropTypes.node,
  iconRight: PropTypes.node,
  fullWidth: PropTypes.bool,
  className: PropTypes.string,
  onClick:   PropTypes.func,
  type:      PropTypes.oneOf(['button', 'submit', 'reset']),
};

export default Button;
