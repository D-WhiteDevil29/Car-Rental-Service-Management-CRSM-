/**
 * Loading — full-page loading state.
 * Used by App.jsx's initial auth check and Suspense boundaries.
 * Renders a centered spinner on the themed background — no hardcoded colors.
 */

import { InlineLoader } from './ui/index.js';

const Loading = ({ label = 'Loading…' }) => (
  <div className="min-h-screen bg-theme-bg flex items-center justify-center">
    <InlineLoader label={label} />
  </div>
);

import PropTypes from 'prop-types';
Loading.propTypes = { label: PropTypes.string };

export default Loading;
