import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { useState } from 'react';
import PropTypes from 'prop-types';

const Header = ({ onSearch, toggleSidebar }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    onSearch(e.target.value);
  };

  return (
    <header className="bg-slate-950 -mt-4 shadow p-4 flex items-center justify-between">
      <div className="flex items-center w-full md:w-1/3">
        <button
          className="md:hidden mr-4 text-white focus:outline-none"
          onClick={toggleSidebar}
          aria-label="Toggle sidebar"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16M4 18h16"
            ></path>
          </svg>
        </button>
        <div className="flex w-full relative items-center space-x-4">
          <button className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-slate-50 hover:bg-blue-100 p-2 rounded-md">
            <FontAwesomeIcon icon={faSearch} className="text-blue-600" />
          </button>
          <input
            type="text"
            placeholder="Search for cars"
            value={searchTerm}
            autoComplete="off"
            onChange={handleSearchChange}
            className="border w-full rounded-lg p-2 shadow-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            aria-label="Search for cars"
          />
        </div>
      </div>
    </header>
  );
};

Header.propTypes = {
  onSearch: PropTypes.func.isRequired,
  toggleSidebar: PropTypes.func,
};

export default Header;