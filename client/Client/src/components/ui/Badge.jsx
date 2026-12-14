import PropTypes from 'prop-types';

// ─── Variant map ──────────────────────────────────────────────────────────────
const VARIANTS = {
  success:   'bg-theme-success/15  text-theme-success  border-theme-success/30',
  warning:   'bg-theme-warning/15  text-theme-warning  border-theme-warning/30',
  error:     'bg-theme-error/15    text-theme-error    border-theme-error/30',
  info:      'bg-theme-info/15     text-theme-info     border-theme-info/30',
  primary:   'bg-theme-primary/15  text-theme-primary  border-theme-primary/30',
  accent:    'bg-theme-accent/15   text-theme-accent   border-theme-accent/30',
  neutral:   'bg-theme-surface-alt text-theme-text-muted border-theme-border',
  pending:   'bg-theme-warning/15  text-theme-warning  border-theme-warning/30',
  confirmed: 'bg-theme-info/15     text-theme-info     border-theme-info/30',
  completed: 'bg-theme-success/15  text-theme-success  border-theme-success/30',
  cancelled: 'bg-theme-error/15    text-theme-error    border-theme-error/30',
};

// ─── Dot variant color ────────────────────────────────────────────────────────
const DOT_COLOR = {
  success:   'bg-theme-success',
  warning:   'bg-theme-warning',
  error:     'bg-theme-error',
  info:      'bg-theme-info',
  primary:   'bg-theme-primary',
  accent:    'bg-theme-accent',
  neutral:   'bg-theme-text-muted',
  pending:   'bg-theme-warning',
  confirmed: 'bg-theme-info',
  completed: 'bg-theme-success',
  cancelled: 'bg-theme-error',
};

// ─── Size map ─────────────────────────────────────────────────────────────────
const SIZES = {
  sm: 'text-2xs px-1.5 py-0.5 gap-1',
  md: 'text-xs  px-2.5 py-1   gap-1.5',
  lg: 'text-sm  px-3   py-1.5 gap-2',
};

const DOT_SIZES = {
  sm: 'w-1.5 h-1.5',
  md: 'w-2   h-2',
  lg: 'w-2.5 h-2.5',
};

// ─── Component ────────────────────────────────────────────────────────────────
const Badge = ({
  children,
  variant   = 'neutral',
  size      = 'md',
  dot       = false,
  pulseDot  = false,
  pill      = true,
  className = '',
}) => {
  const dotColorClass = DOT_COLOR[variant] || DOT_COLOR.neutral;

  return (
    <span
      className={[
        'inline-flex items-center font-medium border',
        'theme-transition',
        pill ? 'rounded-full' : 'rounded-md',
        VARIANTS[variant] || VARIANTS.neutral,
        SIZES[size]        || SIZES.md,
        className,
      ].join(' ')}
    >
      {dot && (
        <span
          className={[
            'shrink-0 rounded-full',
            dotColorClass,
            DOT_SIZES[size],
            pulseDot ? 'animate-pulse' : '',
          ].join(' ')}
          aria-hidden
        />
      )}
      {children}
    </span>
  );
};

Badge.propTypes = {
  children:  PropTypes.node.isRequired,
  variant:   PropTypes.oneOf(Object.keys(VARIANTS)),
  size:      PropTypes.oneOf(['sm', 'md', 'lg']),
  dot:       PropTypes.bool,
  pulseDot:  PropTypes.bool,
  pill:      PropTypes.bool,
  className: PropTypes.string,
};

// ─── Convenience helper: order status → badge variant ────────────────────────
export const orderStatusVariant = (status) => {
  const map = {
    Pending:   'pending',
    Confirmed: 'confirmed',
    Completed: 'completed',
    Cancelled: 'cancelled',
  };
  return map[status] || 'neutral';
};

export default Badge;
