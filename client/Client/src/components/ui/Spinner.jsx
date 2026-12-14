import PropTypes from 'prop-types';

// ─── Size map ─────────────────────────────────────────────────────────────────
const SIZES = {
  xs:  { ring: 'w-3   h-3',   border: 'border-[1.5px]' },
  sm:  { ring: 'w-4   h-4',   border: 'border-2' },
  md:  { ring: 'w-6   h-6',   border: 'border-2' },
  lg:  { ring: 'w-9   h-9',   border: 'border-[3px]' },
  xl:  { ring: 'w-12  h-12',  border: 'border-4' },
  '2xl':{ ring: 'w-16 h-16',  border: 'border-4' },
};

// ─── Component ────────────────────────────────────────────────────────────────
const Spinner = ({
  size      = 'md',
  color     = 'primary',  // 'primary' | 'accent' | 'white' | 'muted'
  label     = 'Loading…',
  className = '',
}) => {
  const { ring, border } = SIZES[size] || SIZES.md;

  const colorClass = {
    primary: 'border-theme-primary/25 border-t-theme-primary',
    accent:  'border-theme-accent/25  border-t-theme-accent',
    white:   'border-white/30         border-t-white',
    muted:   'border-theme-border     border-t-theme-text-muted',
  }[color] || 'border-theme-primary/25 border-t-theme-primary';

  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-block ${className}`}
    >
      <span
        className={[
          'block rounded-full animate-spin',
          ring,
          border,
          colorClass,
        ].join(' ')}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
};

Spinner.propTypes = {
  size:      PropTypes.oneOf(Object.keys(SIZES)),
  color:     PropTypes.oneOf(['primary', 'accent', 'white', 'muted']),
  label:     PropTypes.string,
  className: PropTypes.string,
};

// ─── Full-page loading overlay ────────────────────────────────────────────────
export const PageLoader = ({ label = 'Loading…' }) => (
  <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-theme-bg/80 backdrop-blur-sm">
    <Spinner size="xl" />
    <p className="text-sm font-medium text-theme-text-muted animate-pulse">{label}</p>
  </div>
);

PageLoader.propTypes = { label: PropTypes.string };

// ─── Inline loading row ───────────────────────────────────────────────────────
export const InlineLoader = ({ label = 'Loading…', className = '' }) => (
  <div className={`flex items-center justify-center gap-3 py-12 ${className}`}>
    <Spinner size="lg" />
    <p className="text-sm text-theme-text-muted">{label}</p>
  </div>
);

InlineLoader.propTypes = { label: PropTypes.string, className: PropTypes.string };

export default Spinner;
