import { useState } from 'react';
import { Search, SlidersHorizontal, Menu } from 'lucide-react';
import PropTypes from 'prop-types';

const Header = ({ onSearch, toggleSidebar }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleChange = (e) => {
    setSearchTerm(e.target.value);
    onSearch(e.target.value);
  };

  return (
    <header className="sticky top-[72px] z-10 bg-theme-surface/90 backdrop-blur-md border-b border-theme-border px-4 py-3 flex items-center gap-3 theme-transition">
      <button
        className="md:hidden p-2 rounded-xl text-theme-text-muted hover:bg-theme-surface-alt transition-colors"
        onClick={toggleSidebar}
        aria-label="Toggle sidebar"
      >
        <Menu size={20} />
      </button>

      <div className="flex-1 relative max-w-md">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-text-disabled pointer-events-none"
        />
        <input
          type="text"
          placeholder="Search by brand or model…"
          value={searchTerm}
          autoComplete="off"
          onChange={handleChange}
          className="input-base pl-9 h-9 text-sm"
          aria-label="Search for cars"
        />
      </div>

      <button
        className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-theme-text-muted bg-theme-surface-alt border border-theme-border hover:border-theme-primary/50 hover:text-theme-text transition-all duration-200"
        aria-label="Advanced filters"
      >
        <SlidersHorizontal size={15} />
        Filters
      </button>
    </header>
  );
};

Header.propTypes = {
  onSearch:      PropTypes.func.isRequired,
  toggleSidebar: PropTypes.func,
};

export default Header;
