import { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import PropTypes from 'prop-types';

// ─── Component ────────────────────────────────────────────────────────────────
const Input = forwardRef(({
  label,
  error,
  hint,
  iconLeft,
  iconRight,
  type       = 'text',
  size       = 'md',
  disabled   = false,
  required   = false,
  className  = '',
  wrapClass  = '',
  id,
  ...rest
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType  = isPassword ? (showPassword ? 'text' : 'password') : type;

  const hasLeftIcon  = !!iconLeft;
  const hasRightIcon = !!iconRight || isPassword || !!error;

  const SIZE_CLASSES = {
    sm: 'h-8  text-xs  px-3   py-1.5',
    md: 'h-10 text-sm  px-3.5 py-2.5',
    lg: 'h-12 text-base px-4  py-3',
  };

  return (
    <div className={`flex flex-col gap-1.5 ${wrapClass}`}>

      {/* Label */}
      {label && (
        <label
          htmlFor={id}
          className="label-base"
        >
          {label}
          {required && (
            <span className="text-theme-error ml-0.5" aria-hidden>*</span>
          )}
        </label>
      )}

      {/* Input wrapper */}
      <div className="relative flex items-center">

        {/* Left icon */}
        {hasLeftIcon && (
          <span
            className="absolute left-3 text-theme-text-disabled pointer-events-none"
            aria-hidden
          >
            {iconLeft}
          </span>
        )}

        <input
          ref={ref}
          id={id}
          type={inputType}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={[
            'input-base',
            SIZE_CLASSES[size] || SIZE_CLASSES.md,
            hasLeftIcon  ? 'pl-10'  : '',
            hasRightIcon ? 'pr-10'  : '',
            error ? '!border-theme-error !ring-theme-error/25' : '',
            className,
          ].join(' ')}
          {...rest}
        />

        {/* Right icon — password toggle, custom icon, or error indicator */}
        {(isPassword || iconRight || error) && (
          <span className="absolute right-3 flex items-center gap-1">
            {isPassword ? (
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword(p => !p)}
                className="text-theme-text-muted hover:text-theme-text transition-colors p-0.5"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword
                  ? <EyeOff size={16} />
                  : <Eye     size={16} />
                }
              </button>
            ) : error ? (
              <AlertCircle size={16} className="text-theme-error" aria-hidden />
            ) : (
              <span className="text-theme-text-disabled">{iconRight}</span>
            )}
          </span>
        )}
      </div>

      {/* Error message */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            key="error"
            id={`${id}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y:  0, height: 'auto' }}
            exit={{    opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.18 }}
            className="text-xs text-theme-error flex items-center gap-1"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Hint (shown when no error) */}
      {hint && !error && (
        <p
          id={`${id}-hint`}
          className="text-xs text-theme-text-disabled"
        >
          {hint}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

Input.propTypes = {
  label:     PropTypes.string,
  error:     PropTypes.string,
  hint:      PropTypes.string,
  iconLeft:  PropTypes.node,
  iconRight: PropTypes.node,
  type:      PropTypes.string,
  size:      PropTypes.oneOf(['sm', 'md', 'lg']),
  disabled:  PropTypes.bool,
  required:  PropTypes.bool,
  className: PropTypes.string,
  wrapClass: PropTypes.string,
  id:        PropTypes.string,
};

export default Input;
