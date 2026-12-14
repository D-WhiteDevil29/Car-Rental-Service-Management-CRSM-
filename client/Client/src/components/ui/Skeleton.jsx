import PropTypes from 'prop-types';

// ─── Base shimmer block ───────────────────────────────────────────────────────
const SkeletonBlock = ({ className = '' }) => (
  <div
    className={`skeleton rounded-xl ${className}`}
    aria-hidden="true"
  />
);

SkeletonBlock.propTypes = { className: PropTypes.string };

// ─── Composed skeletons ───────────────────────────────────────────────────────

/** Single line of text */
const SkeletonText = ({ lines = 1, className = '' }) => (
  <div className={`space-y-2 ${className}`} aria-hidden>
    {Array.from({ length: lines }).map((_, i) => (
      <SkeletonBlock
        key={i}
        className={[
          'h-4',
          i === lines - 1 && lines > 1 ? 'w-4/5' : 'w-full',
        ].join(' ')}
      />
    ))}
  </div>
);

SkeletonText.propTypes = { lines: PropTypes.number, className: PropTypes.string };

/** Circle — avatar / icon placeholder */
const SkeletonCircle = ({ size = 40, className = '' }) => (
  <SkeletonBlock
    className={`rounded-full shrink-0 ${className}`}
    style={{ width: size, height: size }}
  />
);

SkeletonCircle.propTypes = { size: PropTypes.number, className: PropTypes.string };

/** Car card skeleton */
const SkeletonCarCard = () => (
  <div className="bg-theme-surface border border-theme-border rounded-3xl overflow-hidden shadow-card" aria-hidden>
    {/* Image */}
    <SkeletonBlock className="h-48 w-full rounded-none" />
    {/* Body */}
    <div className="p-5 space-y-4">
      <SkeletonBlock className="h-6 w-3/4" />
      <div className="flex gap-3">
        <SkeletonBlock className="h-4 w-1/4" />
        <SkeletonBlock className="h-4 w-1/4" />
      </div>
      <div className="flex justify-between items-center pt-2">
        <SkeletonBlock className="h-8 w-1/3" />
        <SkeletonBlock className="h-9 w-1/3 rounded-full" />
      </div>
    </div>
  </div>
);

/** Order card skeleton */
const SkeletonOrderCard = () => (
  <div className="bg-theme-surface border border-theme-border rounded-3xl overflow-hidden shadow-card" aria-hidden>
    <SkeletonBlock className="h-36 w-full rounded-none" />
    <div className="p-5 space-y-4">
      <div className="flex justify-between">
        <SkeletonBlock className="h-5 w-2/5" />
        <SkeletonBlock className="h-5 w-1/4 rounded-full" />
      </div>
      <SkeletonText lines={3} />
      <SkeletonText lines={2} />
      <div className="flex gap-2 pt-1">
        <SkeletonBlock className="h-9 flex-1 rounded-xl" />
        <SkeletonBlock className="h-9 flex-1 rounded-xl" />
      </div>
    </div>
  </div>
);

/** Table row skeleton */
const SkeletonTableRow = ({ cols = 5 }) => (
  <tr aria-hidden>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <SkeletonBlock className={`h-4 ${i === 0 ? 'w-3/4' : 'w-full'}`} />
      </td>
    ))}
  </tr>
);

SkeletonTableRow.propTypes = { cols: PropTypes.number };

/** Stat card skeleton */
const SkeletonStatCard = () => (
  <div className="bg-theme-surface border border-theme-border rounded-2xl p-6 space-y-3" aria-hidden>
    <div className="flex justify-between items-start">
      <SkeletonBlock className="h-4 w-2/5" />
      <SkeletonCircle size={36} />
    </div>
    <SkeletonBlock className="h-9 w-1/3" />
    <SkeletonBlock className="h-3 w-1/2" />
  </div>
);

/** Profile header skeleton */
const SkeletonProfile = () => (
  <div className="flex flex-col sm:flex-row items-start gap-6" aria-hidden>
    <SkeletonCircle size={96} />
    <div className="flex-1 space-y-3">
      <SkeletonBlock className="h-7 w-2/5" />
      <SkeletonBlock className="h-4 w-1/3" />
      <SkeletonBlock className="h-4 w-1/4" />
    </div>
  </div>
);

// ─── Grid helpers ─────────────────────────────────────────────────────────────

/** n car-card skeletons in a responsive grid */
const SkeletonCarGrid = ({ count = 6 }) => (
  <div
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
    aria-label="Loading cars..."
  >
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCarCard key={i} />
    ))}
  </div>
);

SkeletonCarGrid.propTypes = { count: PropTypes.number };

/** n order-card skeletons in a responsive grid */
const SkeletonOrderGrid = ({ count = 3 }) => (
  <div
    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
    aria-label="Loading orders..."
  >
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonOrderCard key={i} />
    ))}
  </div>
);

SkeletonOrderGrid.propTypes = { count: PropTypes.number };

/** n stat-card skeletons */
const SkeletonStatGrid = ({ count = 3 }) => (
  <div
    className="grid grid-cols-1 sm:grid-cols-3 gap-6"
    aria-label="Loading stats..."
  >
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonStatCard key={i} />
    ))}
  </div>
);

SkeletonStatGrid.propTypes = { count: PropTypes.number };

// ─── Exports ──────────────────────────────────────────────────────────────────
const Skeleton = {
  Block:      SkeletonBlock,
  Text:       SkeletonText,
  Circle:     SkeletonCircle,
  CarCard:    SkeletonCarCard,
  OrderCard:  SkeletonOrderCard,
  TableRow:   SkeletonTableRow,
  StatCard:   SkeletonStatCard,
  Profile:    SkeletonProfile,
  CarGrid:    SkeletonCarGrid,
  OrderGrid:  SkeletonOrderGrid,
  StatGrid:   SkeletonStatGrid,
};

export default Skeleton;
