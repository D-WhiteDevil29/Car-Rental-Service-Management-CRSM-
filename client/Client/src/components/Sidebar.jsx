import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faCalendar, faSearch, faCog, faChartLine, faClockRotateLeft, faIndianRupeeSign } from '@fortawesome/free-solid-svg-icons';
import { NavLink } from 'react-router-dom';
import PropTypes from 'prop-types';

const Sidebar = ({ isOpen, closeSidebar }) => {
  return (
    <div
      className={`fixed top-28 left-0 h-full w-48 bg-slate-800 text-slate-50 shadow-lg px-2 py-2 pt-6 xl:p-5 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out z-20 md:static md:flex md:translate-x-0 md:rounded-lg md:-mt-4`}
    >
      <div className="flex items-center justify-between mb-4 xl:mb-10 md:hidden">
        <h1 className="text-2xl font-bold">Menu</h1>
        <button className="md:hidden text-slate-50" onClick={closeSidebar} aria-label="Close sidebar">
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
              d="M6 18L18 6M6 6l12 12"
            ></path>
          </svg>
        </button>
      </div>
      <nav>
        <ul>
          <li>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `flex items-center cursor-pointer p-2 rounded-lg transition ${
                  isActive ? 'bg-gray-50 text-slate-950' : 'hover:bg-gray-50 hover:text-slate-950'
                }`
              }
              onClick={closeSidebar}
            >
              <FontAwesomeIcon icon={faHome} className="h-6 w-6 mr-3" />
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/calendar"
              className={({ isActive }) =>
                `flex items-center cursor-pointer p-2 rounded-lg transition ${
                  isActive ? 'bg-gray-50 text-slate-950' : 'hover:bg-gray-50 hover:text-slate-950'
                }`
              }
              onClick={closeSidebar}
            >
              <FontAwesomeIcon icon={faCalendar} className="h-6 w-6 mr-3" />
              <span>Calendar</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/filters"
              className={({ isActive }) =>
                `flex items-center cursor-pointer p-2 rounded-lg transition ${
                  isActive ? 'bg-gray-50 text-slate-950' : 'hover:bg-gray-50 hover:text-slate-950'
                }`
              }
              onClick={closeSidebar}
            >
              <FontAwesomeIcon icon={faSearch} className="h-6 w-6 mr-3" />
              <span>Add Filters</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `flex items-center cursor-pointer p-2 rounded-lg transition ${
                  isActive ? 'bg-gray-50 text-slate-950' : 'hover:bg-gray-50 hover:text-slate-950'
                }`
              }
              onClick={closeSidebar}
            >
              <FontAwesomeIcon icon={faCog} className="h-6 w-6 mr-3" />
              <span>Settings</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/dashboard/my-orders"
              className={({ isActive }) =>
                `flex items-center cursor-pointer p-2 rounded-lg transition ${
                  isActive ? 'bg-gray-50 text-slate-950' : 'hover:bg-gray-50 hover:text-slate-950'
                }`
              }
              onClick={closeSidebar}
            >
              <FontAwesomeIcon icon={faClockRotateLeft} className="h-6 w-6 mr-3" />
              <span>My Orders</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/statistics"
              className={({ isActive }) =>
                `flex items-center cursor-pointer p-2 rounded-lg transition ${
                  isActive ? 'bg-gray-50 text-slate-950' : 'hover:bg-gray-50 hover:text-slate-950'
                }`
              }
              onClick={closeSidebar}
            >
              <FontAwesomeIcon icon={faChartLine} className="h-6 w-6 mr-3" />
              <span>Statistics</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/transaction"
              className={({ isActive }) =>
                `flex items-center cursor-pointer p-2 rounded-lg transition ${
                  isActive ? 'bg-gray-50 text-slate-950' : 'hover:bg-gray-50 hover:text-slate-950'
                }`
              }
              onClick={closeSidebar}
            >
              <FontAwesomeIcon icon={faIndianRupeeSign} className="h-6 w-6 mr-3" />
              <span>Transaction</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
};
Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  closeSidebar: PropTypes.func.isRequired,
};


export default Sidebar;