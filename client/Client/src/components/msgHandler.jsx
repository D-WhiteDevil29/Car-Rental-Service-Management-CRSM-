// Thin wrappers over our unified toast system.
// Imported by legacy components that call handleSuccess / handleError.
import { toast } from './ui/index.js';

export const handleSuccess = (msg) => toast.success(msg);
export const handleError   = (msg) => toast.error(msg);
