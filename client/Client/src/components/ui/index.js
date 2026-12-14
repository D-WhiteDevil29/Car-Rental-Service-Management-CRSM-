/**
 * CRSM UI Primitives — barrel export.
 *
 * Import any primitive from this single path:
 *   import { Button, Card, Modal, Badge, Skeleton, Spinner, toast } from '../components/ui';
 */

export { default as Button }   from './Button.jsx';
export { default as Input }    from './Input.jsx';
export { default as Badge, orderStatusVariant } from './Badge.jsx';
export { default as Card }     from './Card.jsx';
export { default as Modal }    from './Modal.jsx';
export { default as Skeleton } from './Skeleton.jsx';
export { default as Spinner, PageLoader, InlineLoader } from './Spinner.jsx';
export { Toaster, toast }      from './Toaster.jsx';
