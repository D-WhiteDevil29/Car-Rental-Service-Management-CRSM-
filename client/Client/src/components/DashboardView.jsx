import { API_URL } from '../App.jsx';
import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Sidebar     from './Sidebar.jsx';
import Header      from './Header.jsx';
import Dashboard   from './Dashboard.jsx';
import { Skeleton } from './ui/index.js';

const DashboardView = () => {
  const [cars,          setCars]          = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm,    setSearchTerm]    = useState('');

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const res = await fetch(`${API_URL}/admin/cars/`);
        if (!res.ok) throw new Error('Failed to load cars');
        const data = await res.json();
        if (Array.isArray(data.cars)) {
          setCars(data.cars);
        } else {
          throw new Error('Unexpected data format');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCars();
  }, []);

  const filteredCars = useMemo(() => {
    let result = [...cars];

    const urlCity = searchParams.get('city');
    const urlType = searchParams.get('type');

    if (urlType) {
      result = result.filter((c) =>
        c.type?.toLowerCase() === urlType.toLowerCase()
      );
    }
    if (urlCity) {
      result = result.filter((c) =>
        c.company?.toLowerCase().includes(urlCity.toLowerCase()) ||
        c.model?.toLowerCase().includes(urlCity.toLowerCase())
      );
    }
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (c) =>
          c.company?.toLowerCase().includes(q) ||
          c.model?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [cars, searchParams, searchTerm]);

  return (
    <div className="min-h-screen bg-theme-bg flex theme-transition">
      <Sidebar isOpen={isSidebarOpen} closeSidebar={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onSearch={setSearchTerm}
          toggleSidebar={() => setIsSidebarOpen((p) => !p)}
        />

        {loading ? (
          <div className="p-4 sm:p-6">
            <Skeleton.CarGrid count={6} />
          </div>
        ) : error ? (
          <div className="p-6 text-sm text-theme-error">{error}</div>
        ) : (
          <Dashboard cars={filteredCars} />
        )}
      </div>
    </div>
  );
};

export default DashboardView;
