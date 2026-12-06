import { useEffect, useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';
import Dashboard from './Dashboard.jsx';
import Loading from '../components/Loading.jsx';

const DashboardView = () => {
  const [cars, setCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const response = await fetch('http://localhost:3000/admin/cars/');
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.json();
        if (Array.isArray(data.cars)) {
          setCars(data.cars);
          setFilteredCars(data.cars);
        } else {
          throw new Error('Fetched data is not an array');
        }
      } catch (error) {
        console.error('Error fetching cars:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, []);

  const handleSearch = (searchTerm) => {
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    const filtered = cars.filter(
      (car) =>
        car.company.toLowerCase().includes(lowerCaseSearchTerm) ||
        car.model.toLowerCase().includes(lowerCaseSearchTerm)
    );
    setFilteredCars(filtered);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen w-screen bg-slate-950 flex">
      <Sidebar isOpen={isSidebarOpen} closeSidebar={closeSidebar} />
      <div className="flex-1 flex flex-col">
        <Header onSearch={handleSearch} toggleSidebar={toggleSidebar} />
        {/* Overlay for mobile when sidebar is open */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-10 md:hidden"
            onClick={closeSidebar}
          ></div>
        )}
        {loading ? (
          <Loading />
        ) : error ? (
          <div className="p-6 text-red-500">Error: {error}</div>
        ) : filteredCars.length === 0 ? (
          <div className="p-6 mt-20 text-center">
            <h2 className="text-2xl text-white mb-4">No cars found</h2>
            <p className="text-gray-400">Try adjusting your search criteria.</p>
            <div className="mt-6">
              <svg
                className="w-24 h-24 mx-auto text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 20l-5.447-2.724A2 2 0 013 15.382V8.618a2 2 0 011.553-1.947L9 4m6 0l5.447 2.724A2 2 0 0121 8.618v6.764a2 2 0 01-1.553 1.947L15 20M9 4v16m6-16v16"
                ></path>
              </svg>
            </div>
          </div>
        ) : (
          <Dashboard cars={filteredCars} />
        )}
      </div>
    </div>
  );
};

export default DashboardView;