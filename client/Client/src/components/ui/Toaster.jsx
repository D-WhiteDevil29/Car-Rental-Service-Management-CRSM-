/**
 * Toaster — single, theme-aware notification provider.
 *
 * Replaces both react-toastify and the bare react-hot-toast <Toaster> in main.jsx.
 * Uses react-hot-toast styled to match the active CRSM theme via CSS variables.
 *
 * Usage anywhere in the app:
 *   import { toast } from '../components/ui/Toaster.jsx';
 *   toast.success('Car booked successfully');
 *   toast.error('Payment failed');
 *   toast.info('Your order status was updated');
 */

import { Toaster as HotToaster, toast as hotToast } from 'react-hot-toast';
import {
  CheckCircle,
  XCircle,
  Info,
  AlertTriangle,
  X,
} from 'lucide-react';

// ─── Styled Toaster component ─────────────────────────────────────────────────
// Place <Toaster /> once in main.jsx (we move it there).
export const Toaster = () => (
  <HotToaster
    position="top-right"
    gutter={10}
    containerStyle={{ top: 80 }}  // clears the navbar
    toastOptions={{
      duration: 4500,
      style: {
        // These CSS variables are set by ThemeContext on <html>
        background:  'rgb(var(--clr-surface))',
        color:       'rgb(var(--clr-text))',
        border:      '1px solid rgb(var(--clr-border))',
        borderRadius:'14px',
        padding:     '12px 16px',
        fontSize:    '14px',
        fontFamily:  'Inter, system-ui, sans-serif',
        fontWeight:  '500',
        boxShadow:   '0 8px 32px rgb(0 0 0 / 0.18)',
        maxWidth:    '400px',
        gap:         '10px',
      },
    }}
  />
);

// ─── Typed icon wrappers ──────────────────────────────────────────────────────
// These render a custom icon inside each toast so we're consistent with lucide.

const iconStyle = (colorVar) => ({
  color: `rgb(var(${colorVar}))`,
  flexShrink: 0,
});

const DismissBtn = ({ id }) => (
  <button
    onClick={() => hotToast.dismiss(id)}
    style={{
      marginLeft: 'auto',
      flexShrink: 0,
      color: 'rgb(var(--clr-text-muted))',
      cursor: 'pointer',
      lineHeight: 0,
    }}
    aria-label="Dismiss"
  >
    <X size={15} />
  </button>
);

// ─── Public toast API — mirrors react-hot-toast but with icons + dismiss ─────
export const toast = {
  success: (message, options) =>
    hotToast.custom(
      (t) => (
        <div
          style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            opacity: t.visible ? 1 : 0, transition: 'opacity 0.2s',
          }}
        >
          <CheckCircle size={18} style={iconStyle('--clr-success')} />
          <span style={{ flex: 1 }}>{message}</span>
          <DismissBtn id={t.id} />
        </div>
      ),
      { ...options, style: undefined }
    ),

  error: (message, options) =>
    hotToast.custom(
      (t) => (
        <div
          style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            opacity: t.visible ? 1 : 0, transition: 'opacity 0.2s',
          }}
        >
          <XCircle size={18} style={iconStyle('--clr-error')} />
          <span style={{ flex: 1 }}>{message}</span>
          <DismissBtn id={t.id} />
        </div>
      ),
      { ...options, style: undefined }
    ),

  info: (message, options) =>
    hotToast.custom(
      (t) => (
        <div
          style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            opacity: t.visible ? 1 : 0, transition: 'opacity 0.2s',
          }}
        >
          <Info size={18} style={iconStyle('--clr-info')} />
          <span style={{ flex: 1 }}>{message}</span>
          <DismissBtn id={t.id} />
        </div>
      ),
      { ...options, style: undefined }
    ),

  warning: (message, options) =>
    hotToast.custom(
      (t) => (
        <div
          style={{
            display: 'flex', alignItems: 'flex-start', gap: 10,
            opacity: t.visible ? 1 : 0, transition: 'opacity 0.2s',
          }}
        >
          <AlertTriangle size={18} style={iconStyle('--clr-warning')} />
          <span style={{ flex: 1 }}>{message}</span>
          <DismissBtn id={t.id} />
        </div>
      ),
      { ...options, style: undefined }
    ),

  // Pass-through for loading state (react-hot-toast handles the spinner internally)
  loading:  hotToast.loading,
  dismiss:  hotToast.dismiss,
  promise:  hotToast.promise,
};

import PropTypes from 'prop-types';
DismissBtn.propTypes = { id: PropTypes.string.isRequired };

export default Toaster;
