import { useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import PropTypes from 'prop-types';
import Button from './Button.jsx';

// ─── Size map ─────────────────────────────────────────────────────────────────
const SIZES = {
  sm:   'max-w-sm',
  md:   'max-w-md',
  lg:   'max-w-lg',
  xl:   'max-w-xl',
  '2xl':'max-w-2xl',
  '3xl':'max-w-3xl',
  full: 'max-w-full mx-4',
};

// ─── Animations ───────────────────────────────────────────────────────────────
const backdropVariants = {
  hidden: { opacity: 0 },
  visible:{ opacity: 1, transition: { duration: 0.2 } },
  exit:   { opacity: 0, transition: { duration: 0.18 } },
};

// Desktop: scale + fade
const dialogVariantsDesktop = {
  hidden: { opacity: 0, scale: 0.94, y: -8 },
  visible:{
    opacity: 1, scale: 1, y: 0,
    transition: { type: 'spring', stiffness: 450, damping: 30 },
  },
  exit: {
    opacity: 0, scale: 0.96, y: -4,
    transition: { duration: 0.16 },
  },
};

// Mobile: slide up from bottom
const dialogVariantsMobile = {
  hidden: { opacity: 0, y: '100%' },
  visible:{
    opacity: 1, y: 0,
    transition: { type: 'spring', stiffness: 380, damping: 32 },
  },
  exit: {
    opacity: 0, y: '100%',
    transition: { duration: 0.2 },
  },
};

// ─── Component ────────────────────────────────────────────────────────────────
const Modal = ({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size          = 'md',
  closeOnBackdrop = true,
  showClose     = true,
  mobileSheet   = true,   // slide-up on mobile
  className     = '',
}) => {
  // Close on Escape key
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape' && open) onClose?.();
  }, [open, onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          {/* ── Backdrop ── */}
          <motion.div
            key="backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={closeOnBackdrop ? onClose : undefined}
            aria-hidden
          />

          {/* ── Dialog — desktop centred, mobile bottom-sheet ── */}
          {/* Mobile sheet */}
          {mobileSheet && (
            <motion.div
              key="dialog-mobile"
              variants={dialogVariantsMobile}
              initial="hidden"
              animate="visible"
              exit="exit"
              role="dialog"
              aria-modal
              aria-labelledby={title ? 'modal-title' : undefined}
              className={[
                'fixed bottom-0 left-0 right-0 z-50 sm:hidden',
                'bg-theme-surface border-t border-theme-border',
                'rounded-t-3xl shadow-modal',
                'max-h-[90dvh] overflow-hidden flex flex-col',
                'theme-transition',
                className,
              ].join(' ')}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag handle pill */}
              <div className="flex justify-center pt-3 pb-1 shrink-0">
                <div className="w-10 h-1 rounded-full bg-theme-border" />
              </div>
              <ModalInner
                title={title}
                description={description}
                footer={footer}
                showClose={showClose}
                onClose={onClose}
              >
                {children}
              </ModalInner>
            </motion.div>
          )}

          {/* Desktop centered dialog */}
          <motion.div
            key="dialog-desktop"
            variants={dialogVariantsDesktop}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal
            aria-labelledby={title ? 'modal-title' : undefined}
            className={[
              mobileSheet ? 'hidden sm:flex' : 'flex',
              'fixed inset-0 z-50 items-center justify-center p-4',
              'pointer-events-none',
            ].join(' ')}
          >
            <div
              className={[
                'pointer-events-auto w-full',
                'bg-theme-surface border border-theme-border',
                'rounded-3xl shadow-modal',
                'max-h-[90dvh] overflow-hidden flex flex-col',
                'theme-transition',
                SIZES[size] || SIZES.md,
                className,
              ].join(' ')}
              onClick={(e) => e.stopPropagation()}
            >
              <ModalInner
                title={title}
                description={description}
                footer={footer}
                showClose={showClose}
                onClose={onClose}
              >
                {children}
              </ModalInner>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

// ─── Inner layout (shared between mobile / desktop) ───────────────────────────
const ModalInner = ({ title, description, footer, showClose, onClose, children }) => (
  <>
    {/* Header */}
    {(title || showClose) && (
      <div className="flex items-start justify-between px-6 pt-5 pb-4 shrink-0 border-b border-theme-border">
        <div>
          {title && (
            <h2
              id="modal-title"
              className="text-lg font-semibold text-theme-text leading-tight"
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-1 text-sm text-theme-text-muted">{description}</p>
          )}
        </div>
        {showClose && (
          <Button
            variant="ghost"
            size="xs"
            onClick={onClose}
            aria-label="Close"
            className="ml-4 shrink-0 -mr-1"
            iconLeft={<X size={18} />}
          />
        )}
      </div>
    )}

    {/* Body — scrollable */}
    <div className="flex-1 overflow-y-auto px-6 py-5">
      {children}
    </div>

    {/* Footer */}
    {footer && (
      <div className="shrink-0 px-6 py-4 border-t border-theme-border flex items-center justify-end gap-3">
        {footer}
      </div>
    )}
  </>
);

Modal.propTypes = {
  open:            PropTypes.bool.isRequired,
  onClose:         PropTypes.func,
  title:           PropTypes.string,
  description:     PropTypes.string,
  children:        PropTypes.node,
  footer:          PropTypes.node,
  size:            PropTypes.oneOf(Object.keys(SIZES)),
  closeOnBackdrop: PropTypes.bool,
  showClose:       PropTypes.bool,
  mobileSheet:     PropTypes.bool,
  className:       PropTypes.string,
};

ModalInner.propTypes = {
  title:       PropTypes.string,
  description: PropTypes.string,
  footer:      PropTypes.node,
  showClose:   PropTypes.bool,
  onClose:     PropTypes.func,
  children:    PropTypes.node,
};

export default Modal;
