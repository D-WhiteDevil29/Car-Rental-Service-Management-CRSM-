/* eslint-disable no-unused-vars */
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import '../assets/styles/admin-dashboard.css';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUserAlt, faBars, faCar, faTh, faList, faChartLine, faCog, faUsers, faUserFriends } from '@fortawesome/free-solid-svg-icons';
import CarCard from './CarCard';
import CarListingTable from './CarListingTable';
import AdminOrderList from './AdminOrderList';
import AdminUserManagement from './AdminUserManagement';
import { toast } from 'react-toastify';

const AdminPanel = ({ user }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [cars, setCars] = useState([]);
  const [orders, setOrders] = useState([]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const fetchCars = async () => {
    try {
      const response = await fetch('http://localhost:3000/admin/cars');
      const data = await response.json();
      setCars(data.cars || []);
    } catch (error) {
      console.error('Error fetching cars:', error);
      setCars([]);
    }
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/orders/admin', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setOrders(data || []);
      // console.log('Fetched orders:', data);

    } catch (error) {
      // console.error('Error fetching orders:', error);
      toast.error('Error fetching orders. Please try again later.');
      setOrders([]);
    }
  };

  useEffect(() => {
    fetchCars();
    fetchOrders();
  },[]);

  // Calculate new dashboard stats
  const pendingOrConfirmedOrders = orders.filter((order) => ['Pending', 'Confirmed'].includes(order.orderStatus)).length;
  const totalCarsAvailable = cars.filter((car) => car.available).length;
  const cancelledOrders = orders.filter((order) => order.orderStatus === 'Cancelled').length;

  return (
    <div className="flex fixed w-screen h-screen bg-gray-100">
      {/* Sidebar */}
      <div
        className={`fixed mt-28 md:-mt-2 inset-y-0 left-0 w-64 bg-gray-900 text-white transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform duration-300 ease-in-out z-40 md:relative md:translate-x-0`}
      >
        <div className="flex justify-between items-center px-4 py-4 border-b border-gray-700">
          <span className="text-2xl font-bold">Admin Menu</span>
          <button onClick={toggleSidebar} className="md:hidden">
            <FontAwesomeIcon icon={faBars} className="text-2xl" />
          </button>
        </div>
        <ul className="mt-6">
          {[
            { icon: faTh, text: 'Dashboard', to: '/admin-dashboard' },
            { icon: faUserAlt, text: 'Add car', to: '/add-car' },
            { icon: faCar, text: 'All Orders', to: '#order-listing-table' },
            { icon: faList, text: 'Car Listing', to: '#car-listing-table' },
            { icon: faUsers, text: 'User Listing', to: '#user-listing-table' },
            { icon: faCog, text: 'Settings', to: '/settings' },
          ].map((item, index) => (
            <li key={index} className="flex items-center p-3 hover:bg-gray-800 transition-colors duration-200">
              <FontAwesomeIcon icon={item.icon} className="mr-3" />
              {item.text === 'Car Listing' || item.text === 'All Orders' || item.text === 'User Listing' ? (
                <a href={item.to} className="text-sm font-medium" onClick={toggleSidebar}>
                  {item.text}
                </a>
              ) : (
                <Link to={item.to} className="text-sm font-medium" onClick={toggleSidebar}>
                  {item.text}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden" onClick={toggleSidebar}></div>
      )}

      {/* Main Content */}
      <div className="flex-1 p-6 -mt-2 lg:p-8 overflow-y-auto">
        <button onClick={toggleSidebar} className="text-3xl text-gray-900 mb-6 md:hidden">
          <FontAwesomeIcon icon={faBars} />
        </button>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { icon: faUsers, title: 'Pending or Confirmed Orders', value: pendingOrConfirmedOrders, subtitle: 'Active bookings' },
            { icon: faUserFriends, title: 'Total Cars Available', value: totalCarsAvailable, subtitle: 'Ready for booking' },
            { icon: faCar, title: 'Cancelled Orders', value: cancelledOrders, subtitle: 'All cancellations' },
          ].map((box, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-xl shadow-md flex items-center transition-shadow duration-200 hover:shadow-lg"
            >
              <FontAwesomeIcon icon={box.icon} className="text-4xl text-gray-700 mr-4" />
              <div>
                <h2 className="text-lg font-semibold text-gray-800">{box.title}</h2>
                <p className="text-3xl font-bold text-gray-900">{box.value}</p>
                <p className="text-sm text-gray-500">{box.subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Available Cars Section */}
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Available Cars</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {cars.map((car) => (
            <CarCard key={car._id} car={car} />
          ))}
        </div>

        {/* Car Listing Table */}
        <div id="car-listing-table" className="pt-4 pb-32">
          <CarListingTable cars={cars} />
        </div>

        {/* Order Listing Table */}
        <div id="order-listing-table" className="pt-4 pb-32">
          <AdminOrderList refreshCars={fetchCars} refreshOrders={fetchOrders} />
        </div>

        {/* User Listing Table */}
        <div id="user-listing-table" className="pt-4 pb-32">
          <AdminUserManagement/>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;

AdminPanel.propTypes = {
  user: PropTypes.object,
};