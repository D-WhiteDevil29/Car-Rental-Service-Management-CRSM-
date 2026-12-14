import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Car, ClipboardList, User } from 'lucide-react';

const NAV_ITEMS = [
  { icon: Home,          label: 'Home',    to: '/',                    end: true },
  { icon: Car,           label: 'Cars',    to: '/dashboard' },
  { icon: ClipboardList, label: 'Trips',   to: '/user-dashboard' },
  { icon: User,          label: 'Account', to: '/user-dashboard' },
];

const MobileBottomNav = () => (
  <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-nav border-t border-theme-border safe-area-pb">
    <div className="flex items-stretch h-16">
      {NAV_ITEMS.map(({ icon: Icon, label, to, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => [
            'flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors duration-150 relative',
            isActive ? 'text-theme-primary' : 'text-theme-text-disabled',
          ].join(' ')}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-indicator"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-theme-primary"
                  transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                />
              )}
              <Icon size={20} />
              <span>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </div>
  </nav>
);

export default MobileBottomNav;
