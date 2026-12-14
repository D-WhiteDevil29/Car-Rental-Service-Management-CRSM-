import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, List, Settings, ClockArrowUp, X, IndianRupee } from 'lucide-react';
import PropTypes from 'prop-types';

const NAV_ITEMS = [
  { icon: Home,          label: 'Dashboard',  to: '/dashboard' },
  { icon: List,          label: 'My Orders',  to: '/dashboard/my-orders' },
  { icon: IndianRupee,   label: 'Pricing',    to: '/service' },
  { icon: ClockArrowUp,  label: 'History',    to: '/dashboard/my-orders' },
  { icon: Settings,      label: 'Settings',   to: '/profile' },
];

const sidebarVariants = {
  hidden:  { x: '-100%', opacity: 0 },
  visible: { x: 0,       opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 30 } },
  exit:    { x: '-100%', opacity: 0, transition: { duration: 0.2 } },
};

const Sidebar = ({ isOpen, closeSidebar }) => (
  <>
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="sidebar-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-20 md:hidden"
          onClick={closeSidebar}
        />
      )}
    </AnimatePresence>

    <motion.aside
      variants={sidebarVariants}
      initial={false}
      animate={isOpen ? 'visible' : 'hidden'}
      className="fixed top-[72px] left-0 h-[calc(100dvh-72px)] w-56 bg-theme-surface border-r border-theme-border z-30 flex flex-col py-6 px-3 md:static md:translate-x-0 md:flex md:h-auto theme-transition"
      style={{ transform: undefined }}
    >
      <div className="flex items-center justify-between mb-6 px-2 md:hidden">
        <span className="text-sm font-semibold text-theme-text">Menu</span>
        <button
          onClick={closeSidebar}
          className="p-1.5 rounded-lg text-theme-text-muted hover:bg-theme-surface-alt transition-colors"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ icon: Icon, label, to }) => (
            <li key={label}>
              <NavLink
                to={to}
                end={to === '/dashboard'}
                onClick={closeSidebar}
                className={({ isActive }) => [
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-theme-primary/10 text-theme-primary'
                    : 'text-theme-text-muted hover:bg-theme-surface-alt hover:text-theme-text',
                ].join(' ')}
              >
                <Icon size={17} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </motion.aside>
  </>
);

Sidebar.propTypes = {
  isOpen:      PropTypes.bool.isRequired,
  closeSidebar: PropTypes.func.isRequired,
};

export default Sidebar;
