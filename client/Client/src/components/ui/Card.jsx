import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

// ─── Variant styles ───────────────────────────────────────────────────────────
const VARIANTS = {
  // Standard raised card
  default: 'bg-theme-surface border border-theme-border shadow-card',

  // Elevated — slightly more shadow, used for feature cards
  elevated: 'bg-theme-surface border border-theme-border shadow-card-hover',

  // Glass morphism — for overlays on hero/image backgrounds
  glass: 'glass',

  // Flat — no shadow, just border
  flat: 'bg-theme-surface border border-theme-border',

  // Surface alt — slightly different bg, for nested cards
  sunken: 'bg-theme-surface-alt border border-theme-border-subtle',

  // Highlighted — primary color border for selected/active state
  highlighted: 'bg-theme-surface border-2 border-theme-primary shadow-card',
};

// ─── Padding sizes ────────────────────────────────────────────────────────────
const PADDING = {
  none: '',
  xs:   'p-3',
  sm:   'p-4',
  md:   'p-5 sm:p-6',
  lg:   'p-6 sm:p-8',
  xl:   'p-8 sm:p-10',
};

// ─── Radius ───────────────────────────────────────────────────────────────────
const RADIUS = {
  md:   'rounded-2xl',
  lg:   'rounded-3xl',
  xl:   'rounded-4xl',
  none: 'rounded-none',
};

// ─── Base card ────────────────────────────────────────────────────────────────
const Card = forwardRef(({
  children,
  variant   = 'default',
  padding   = 'md',
  radius    = 'lg',
  hover     = false,
  className = '',
  onClick,
  as        = 'div',
  ...rest
}, ref) => {
  const Tag      = onClick ? motion.div : as;
  const isMotion = !!onClick;

  const classes = [
    'theme-transition overflow-hidden',
    VARIANTS[variant] || VARIANTS.default,
    PADDING[padding]  || PADDING.md,
    RADIUS[radius]    || RADIUS.lg,
    hover || onClick
      ? 'cursor-pointer hover:border-theme-primary/40 hover:shadow-card-hover'
      : '',
    className,
  ].join(' ');

  if (isMotion) {
    return (
      <motion.div
        ref={ref}
        className={classes}
        onClick={onClick}
        whileHover={{ y: -2, scale: 1.005 }}
        whileTap={{ scale: 0.998 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        {...rest}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <Tag ref={ref} className={classes} {...rest}>
      {children}
    </Tag>
  );
});

Card.displayName = 'Card';

// ─── Sub-components ───────────────────────────────────────────────────────────

// Card.Header — optional top section with separator
Card.Header = function CardHeader({ children, className = '', separator = false }) {
  return (
    <div
      className={[
        'flex items-center justify-between',
        separator ? 'pb-4 mb-4 border-b border-theme-border' : 'mb-4',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
};

// Card.Title
Card.Title = function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`text-base font-semibold text-theme-text ${className}`}>
      {children}
    </h3>
  );
};

// Card.Description
Card.Description = function CardDescription({ children, className = '' }) {
  return (
    <p className={`text-sm text-theme-text-muted ${className}`}>
      {children}
    </p>
  );
};

// Card.Footer
Card.Footer = function CardFooter({ children, className = '', separator = true }) {
  return (
    <div
      className={[
        'flex items-center gap-3',
        separator ? 'pt-4 mt-4 border-t border-theme-border' : 'mt-4',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
};

// PropTypes
Card.propTypes = {
  children:  PropTypes.node.isRequired,
  variant:   PropTypes.oneOf(Object.keys(VARIANTS)),
  padding:   PropTypes.oneOf(Object.keys(PADDING)),
  radius:    PropTypes.oneOf(Object.keys(RADIUS)),
  hover:     PropTypes.bool,
  className: PropTypes.string,
  onClick:   PropTypes.func,
  as:        PropTypes.string,
};

Card.Header.propTypes      = { children: PropTypes.node, className: PropTypes.string, separator: PropTypes.bool };
Card.Title.propTypes       = { children: PropTypes.node, className: PropTypes.string };
Card.Description.propTypes = { children: PropTypes.node, className: PropTypes.string };
Card.Footer.propTypes      = { children: PropTypes.node, className: PropTypes.string, separator: PropTypes.bool };

export default Card;
