import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  TruckIcon,
  DocumentTextIcon,
  CalendarIcon,
  ArrowPathIcon,
  SparklesIcon,
  TrashIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  PencilIcon,
  XMarkIcon,
  ForwardIcon,
} from '@heroicons/react/24/outline';

const accessoriesOptions = [
  'Jack', 'Spare Wheel', 'Toolkit', 'Emergency Reflector', 'Perfume', 'Car Charger',
  'Mud Cap Front Wheel', 'Mud Cap Rear Wheel', 'Sun Visor', 'External Armrest',
  'Mobile Stand', 'Mobile Charging Cable', 'Cigarette Lighter', 'Pillow', 'Car Body Cover',
  'Neck Cushion', 'Music System', 'Pendrive', 'CD', 'AUX Cable', 'Dashboard Accessories',
  'Tissue Paper Box', 'Tyre Pressure Machine', 'Amresh Supporter', 'Mattress', 'Fire Extinguisher',
];

function AdminOrderList() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [editFormErrors, setEditFormErrors] = useState({});
  const [extendFormData, setExtendFormData] = useState({ newTripEndDate: '', newTripEndTime: '' });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('token');
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

        if (!token) {
          setError('Please log in as admin to view orders');
          navigate('/login');
          return;
        }

        if (!loggedInUser || !loggedInUser.isAdmin) {
          setError('Forbidden: Admin access required');
          navigate('/login');
          return;
        }

        const response = await axios.get('http://localhost:3000/api/orders/admin', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(response.data);
        // console.log('Fetched orders:', response.data);
        
      } catch (err) {
        const errorMessage =
          err.response?.status === 403
            ? 'Forbidden: Admin access required'
            : err.response?.data?.message || 'Failed to fetch orders';
        setError(errorMessage);
        console.error('Fetch orders error:', err);
        if (err.response?.status === 403) {
          navigate('/login');
        }
      }
    };
    fetchOrders();
  });

  const handleDelete = async (orderId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in as admin to delete orders');
        navigate('/login');
        return;
      }
      await axios.delete(`http://localhost:3000/api/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(orders.filter((order) => order._id !== orderId));
      setSuccess('Order deleted successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMessage =
        err.response?.status === 403
          ? 'Forbidden: Admin access required'
          : err.response?.data?.message || 'Failed to delete order';
      setError(errorMessage);
      console.error('Delete order error:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in as admin to update orders');
        navigate('/login');
        return;
      }
      const response = await axios.patch(
        `http://localhost:3000/api/orders/${orderId}`,
        { orderStatus: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOrders(
        orders.map((order) =>
          order._id === orderId ? { ...order, orderStatus: response.data.orderStatus } : order
        )
      );
      setSuccess('Order status updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMessage =
        err.response?.status === 403
          ? 'Forbidden: Admin access required'
          : err.response?.data?.message || 'Failed to update order status';
      setError(errorMessage);
      console.error('Update order error:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleEdit = (order) => {
    setSelectedOrder(order);
    setEditFormData({
      contactNumber: order.contactNumber || '',
      city: order.city || '',
      leaseVehicleNumber: order.leaseVehicleNumber || '',
      tripStartDate: order.tripStartDate ? new Date(order.tripStartDate).toISOString().split('T')[0] : '',
      tripStartTime: order.tripStartTime || '',
      tripEndDate: order.tripEndDate ? new Date(order.tripEndDate).toISOString().split('T')[0] : '',
      tripEndTime: order.tripEndTime || '',
      kilometerReadings: order.kilometerReadings || 0,
      carReadings: order.carReadings || '',
      accessories: order.accessories || [],
    });
    setEditFormErrors({});
    setIsEditModalOpen(true);
  };

  const handleExtend = (order) => {
    setSelectedOrder(order);
    setExtendFormData({
      newTripEndDate: order.tripEndDate ? new Date(order.tripEndDate).toISOString().split('T')[0] : '',
      newTripEndTime: order.tripEndTime || '',
    });
    setIsExtendModalOpen(true);
  };

  const validateEditForm = (data) => {
    const errors = {};
    if (!data.contactNumber.match(/^[0-9]{10}$/)) {
      errors.contactNumber = 'Contact number must be 10 digits';
    }
    if (!data.city) {
      errors.city = 'City is required';
    }
    if (!data.leaseVehicleNumber) {
      errors.leaseVehicleNumber = 'Lease number is required';
    }
    if (!data.tripStartDate) {
      errors.tripStartDate = 'Start date is required';
    }
    if (data.tripStartTime && !data.tripStartTime.match(/^([01]\d|2[0-3]):[0-5]\d$/)) {
      errors.tripStartTime = 'Start time must be in HH:mm format';
    }
    if (!data.tripEndDate) {
      errors.tripEndDate = 'End date is required';
    }
    if (data.tripEndTime && !data.tripEndTime.match(/^([01]\d|2[0-3]):[0-5]\d$/)) {
      errors.tripEndTime = 'End time must be in HH:mm format';
    }
    if (data.tripStartDate && data.tripStartTime && data.tripEndDate && data.tripEndTime) {
      const startDateTime = new Date(`${data.tripStartDate}T${data.tripStartTime}:00Z`);
      const endDateTime = new Date(`${data.tripEndDate}T${data.tripEndTime}:00Z`);
      if (endDateTime <= startDateTime) {
        errors.tripEndTime = 'End date and time must be after start date and time';
      }
    }
    if (!data.kilometerReadings || data.kilometerReadings <= 0) {
      errors.kilometerReadings = 'Kilometer readings must be a positive number';
    }
    if (!data.carReadings) {
      errors.carReadings = 'Car readings are required';
    }
    if (!data.accessories || data.accessories.length === 0) {
      errors.accessories = 'Select at least one accessory';
    }
    return errors;
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const errors = validateEditForm(editFormData);
    setEditFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      setError('Please fix the errors in the form');
      setTimeout(() => setError(''), 3000);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in as admin to update orders');
        navigate('/login');
        return;
      }

      const response = await axios.patch(`http://localhost:3000/api/orders/${selectedOrder._id}`, editFormData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setOrders(orders.map((order) => (order._id === selectedOrder._id ? response.data : order)));
      setSuccess('Order updated successfully');
      setIsEditModalOpen(false);
      setSelectedOrder(null);
      setEditFormData({});
      setEditFormErrors({});
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMessage =
        err.response?.status === 403
          ? 'Forbidden: Admin access required'
          : err.response?.data?.message || 'Failed to update order';
      setError(errorMessage);
      console.error('Update order error:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleExtendSubmit = async (e) => {
    e.preventDefault();
    if (!extendFormData.newTripEndTime.match(/^([01]\d|2[0-3]):[0-5]\d$/)) {
      setError('New end time must be in HH:mm format');
      setTimeout(() => setError(''), 3000);
      return;
    }

    const currentEndDateTime = new Date(`${new Date(selectedOrder.tripEndDate).toISOString().split('T')[0]}T${selectedOrder.tripEndTime}:00Z`);
    const newEndDateTime = new Date(`${extendFormData.newTripEndDate}T${extendFormData.newTripEndTime}:00Z`);
    if (newEndDateTime <= currentEndDateTime) {
      setError('New end date and time must be after current end date and time');
      setTimeout(() => setError(''), 3000);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in as admin to extend orders');
        navigate('/login');
        return;
      }

      const response = await axios.patch(
        `http://localhost:3000/api/orders/extend/${selectedOrder._id}`,
        extendFormData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setOrders(orders.map((order) => (order._id === selectedOrder._id ? response.data.order : order)));
      setSuccess('Order extended successfully');
      setIsExtendModalOpen(false);
      setSelectedOrder(null);
      setExtendFormData({ newTripEndDate: '', newTripEndTime: '' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMessage =
        err.response?.status === 403
          ? 'Forbidden: Admin access required'
          : err.response?.data?.message || 'Failed to extend order';
      setError(errorMessage);
      console.error('Extend order error:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
    setEditFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleExtendInputChange = (e) => {
    const { name, value } = e.target;
    setExtendFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAccessoriesChange = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions).map((option) => option.value);
    setEditFormData((prev) => ({ ...prev, accessories: selectedOptions }));
    setEditFormErrors((prev) => ({ ...prev, accessories: '' }));
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedOrder(null);
    setEditFormData({});
    setEditFormErrors({});
  };

  const closeExtendModal = () => {
    setIsExtendModalOpen(false);
    setSelectedOrder(null);
    setExtendFormData({ newTripEndDate: '', newTripEndTime: '' });
  };

  const formatTime = (time) => {
    if (!time || !time.match(/^([01]\d|2[0-3]):[0-5]\d$/)) return 'N/A';
    const [hours, minutes] = time.split(':');
    const date = new Date();
    date.setHours(parseInt(hours, 10), parseInt(minutes, 10));
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusStyles = (status) => {
    switch (status) {
      case 'Pending':
        return { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', icon: ClockIcon };
      case 'Confirmed':
        return { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200', icon: ExclamationTriangleIcon };
      case 'Completed':
        return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', icon: CheckCircleIcon };
      case 'Cancelled':
        return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', icon: XCircleIcon };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200', icon: null };
    }
  };

  return (
    <div className="min-h-screen py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="text-4xl font-extrabold text-gray-900 font-inter">Admin: All Orders</h2>
            <p className="mt-2 text-sm text-gray-500 font-inter">
              {orders.length} {orders.length === 1 ? 'order' : 'orders'} found
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-md hover:from-indigo-700 hover:to-purple-700 transition-colors duration-300 font-inter text-sm font-semibold shadow-sm"
          >
            Create New Order
          </button>
        </div>

        {/* Alerts */}
        {success && (
          <div className="mb-8 p-4 bg-green-50 text-green-800 rounded-md shadow-md font-inter flex items-center animate-fade">
            <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess('')}
              className="ml-auto text-green-600 hover:text-green-800"
              aria-label="Close success message"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-800 rounded-md shadow-md font-inter flex items-center animate-fade">
            <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              className="ml-auto text-red-600 hover:text-red-800"
              aria-label="Close error message"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Orders or Empty State */}
        {orders.length === 0 ? (
          <div className="text-center py-16 bg-white/95 backdrop-blur-sm rounded-3xl shadow-lg animate-fade">
            <svg
              className="mx-auto h-20 w-20 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <h3 className="mt-4 text-xl font-semibold text-gray-900 font-inter">No Orders Found</h3>
            <p className="mt-2 text-gray-500 font-inter max-w-md mx-auto">
              It looks like there are no orders yet. Start by creating a new one!
            </p>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="mt-6 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-md hover:from-indigo-700 hover:to-purple-700 transition-colors duration-300 font-inter text-sm font-semibold shadow-sm"
            >
              Create New Order
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {orders.map((order, index) => {
              const { bg, text, border, icon: StatusIcon } = getStatusStyles(order.orderStatus);
              return (
                <div
                  key={order._id}
                  className="relative bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 transform hover:scale-[1.02] p-6 animate-cardFadeIn"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-indigo-400 to-purple-400 opacity-20 -z-10" />
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center space-x-2">
                      <UserIcon className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                      <h3 className="text-xl font-semibold text-gray-900 font-inter">{order.clientName}</h3>
                    </div>
                    <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-opacity-80 border shadow-sm animate-bounceIn">
                      {StatusIcon && <StatusIcon className={`w-4 h-4 ${text} transform hover:scale-110 transition-transform`} aria-hidden="true" />}
                      <span className={`text-xs font-semibold uppercase ${bg} ${text} ${border}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-6 text-sm text-gray-700 font-inter">
                    <div>
                      <h4 className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-3 flex items-center">
                        <UserIcon className="w-4 h-4 mr-1" aria-hidden="true" />
                        Client Info
                      </h4>
                      <div className="space-y-2 pl-5">
                        <p className="flex items-center">
                          <UserIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">User:</span>
                          <span className="ml-1">{order?.clientName || 'N/A'}</span>
                        </p>
                        <p className="flex items-center">
                          <EnvelopeIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">Email:</span>
                          <span className="ml-1">{order.emailId}</span>
                        </p>
                        <p className="flex items-center">
                          <PhoneIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">Contact:</span>
                          <span className="ml-1">{order.contactNumber}</span>
                        </p>
                        <p className="flex items-center">
                          <MapPinIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">City:</span>
                          <span className="ml-1">{order.city}</span>
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-3 flex items-center">
                        <TruckIcon className="w-4 h-4 mr-1" aria-hidden="true" />
                        Car Details
                      </h4>
                      <div className="mb-4">
                        <img
                          src={order.bannerImage || 'https://via.placeholder.com/600x200?text=Car+Image'}
                          alt={`${order.carName} ${order.carModel}`}
                          className="w-full h-40 object-cover rounded-md shadow-sm border border-gray-200"
                          onError={(e) => { e.target.src = 'https://via.placeholder.com/600x200?text=Car+Image'; }}
                        />
                      </div>
                      <div className="space-y-2 pl-5">
                        <p className="flex items-center">
                          <TruckIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">Car:</span>
                          <span className="ml-1">{order.carName} {order.carModel}</span>
                        </p>
                        <p className="flex items-center">
                          <DocumentTextIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">Registration:</span>
                          <span className="ml-1">{order.carRegistrationNumber} ({order.carRegistrationYear})</span>
                        </p>
                        <p className="flex items-center">
                          <DocumentTextIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">Lease Number:</span>
                          <span className="ml-1">{order.leaseVehicleNumber}</span>
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-3 flex items-center">
                        <CalendarIcon className="w-4 h-4 mr-1" aria-hidden="true" />
                        Trip Info
                      </h4>
                      <div className="space-y-2 pl-5">
                        <p className="flex items-center">
                          <CalendarIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">Start:</span>
                          <span className="ml-1">
                            {order.tripStartDate ? new Date(order.tripStartDate).toLocaleDateString() : 'N/A'} {formatTime(order.tripStartTime)}
                          </span>
                        </p>
                        <p className="flex items-center">
                          <CalendarIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">End:</span>
                          <span className="ml-1">
                            {order.tripEndDate ? new Date(order.tripEndDate).toLocaleDateString() : 'N/A'} {formatTime(order.tripEndTime)}
                          </span>
                        </p>
                        <p className="flex items-center">
                          <ArrowPathIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">Kilometers:</span>
                          <span className="ml-1">{order.kilometerReadings || 'N/A'}</span>
                        </p>
                        <p className="flex items-center">
                          <ArrowPathIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                          <span className="font-medium">Car Readings:</span>
                          <span className="ml-1">{order.carReadings || 'N/A'}</span>
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-3 flex items-center">
                        <SparklesIcon className="w-4 h-4 mr-1" aria-hidden="true" />
                        Accessories
                      </h4>
                      <p className="pl-5 flex items-center">
                        <SparklesIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                        <span>{order.accessories?.length > 0 ? order.accessories.join(', ') : 'None'}</span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 flex flex-col sm:flex-row gap-3 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleEdit(order)}
                      className="w-full sm:w-auto px-4 py-2 rounded-md text-sm font-inter font-semibold flex items-center justify-center space-x-2 transition-all duration-300 bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 hover:animate-pulse"
                      aria-label={`Edit order for ${order.clientName}`}
                    >
                      <PencilIcon className="w-4 h-4" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExtend(order)}
                      className="w-full sm:w-auto px-4 py-2 rounded-md text-sm font-inter font-semibold flex items-center justify-center space-x-2 transition-all duration-300 bg-gradient-to-r from-green-600 to-teal-600 text-white hover:from-green-700 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 hover:animate-pulse"
                      aria-label={`Extend order for ${order.clientName}`}
                    >
                      <ForwardIcon className="w-4 h-4" aria-hidden="true" />
                      <span>Extend</span>
                    </button>
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                      className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter text-sm"
                      aria-label={`Update status for order ${order._id}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDelete(order._id)}
                      className="w-full sm:w-auto px-4 py-2 rounded-md text-sm font-inter font-semibold flex items-center justify-center space-x-2 transition-all duration-300 bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 hover:animate-pulse"
                      aria-label={`Delete order for ${order.clientName}`}
                    >
                      <TrashIcon className="w-4 h-4" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Edit Modal */}
        {isEditModalOpen && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-slideIn p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-semibold text-gray-900 font-inter">Edit Order</h3>
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="p-1 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
                  aria-label="Close edit modal"
                >
                  <XMarkIcon className="w-6 h-6" aria-hidden="true" />
                </button>
              </div>
              <form onSubmit={handleUpdate} className="space-y-6">
                <div>
                  <h4 className="text-sm font-semibold text-indigo-600 mb-4 font-inter">Client Info</h4>
                  <div className="space-y-4">
                    <p className="flex items-center text-sm text-gray-600">
                      <UserIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                      <span className="font-medium">Client Name:</span>
                      <span className="ml-1">{selectedOrder.clientName}</span>
                    </p>
                    <p className="flex items-center text-sm text-gray-600">
                      <EnvelopeIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                      <span className="font-medium">Email:</span>
                      <span className="ml-1">{selectedOrder.emailId}</span>
                    </p>
                    <p className="flex items-center text-sm text-gray-600">
                      <UserIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                      <span className="font-medium">User:</span>
                      <span className="ml-1">{selectedOrder.user?.name || 'N/A'} ({selectedOrder.user?.email || 'N/A'})</span>
                    </p>
                    <div>
                      <label htmlFor="contactNumber" className="block text-sm font-medium text-gray-700 font-inter">
                        Contact Number
                      </label>
                      <div className="mt-1 flex items-center">
                        <PhoneIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                        <input
                          type="tel"
                          id="contactNumber"
                          name="contactNumber"
                          value={editFormData.contactNumber}
                          onChange={handleEditInputChange}
                          required
                          className={`flex-1 px-4 py-2 border ${editFormErrors.contactNumber ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter`}
                          aria-describedby={editFormErrors.contactNumber ? 'error-contactNumber' : undefined}
                        />
                      </div>
                      {editFormErrors.contactNumber && (
                        <p id="error-contactNumber" className="mt-1 text-sm text-red-600">
                          {editFormErrors.contactNumber}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="city" className="block text-sm font-medium text-gray-700 font-inter">
                        City
                      </label>
                      <div className="mt-1 flex items-center">
                        <MapPinIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                        <input
                          type="text"
                          id="city"
                          name="city"
                          value={editFormData.city}
                          onChange={handleEditInputChange}
                          required
                          className={`flex-1 px-4 py-2 border ${editFormErrors.city ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter`}
                          aria-describedby={editFormErrors.city ? 'error-city' : undefined}
                        />
                      </div>
                      {editFormErrors.city && (
                        <p id="error-city" className="mt-1 text-sm text-red-600">{editFormErrors.city}</p>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-indigo-600 mb-4 font-inter">Car Details</h4>
                  <div className="space-y-4">
                    <div>
                      <img
                        src={selectedOrder.bannerImage || 'https://via.placeholder.com/600x200?text=Car+Image'}
                        alt={`${selectedOrder.carName} ${selectedOrder.carModel}`}
                        className="w-full h-48 object-cover rounded-md shadow-sm border border-gray-200"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/600x200?text=Car+Image'; }}
                      />
                    </div>
                    <p className="flex items-center text-sm text-gray-600">
                      <TruckIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                      <span className="font-medium">Car:</span>
                      <span className="ml-1">{selectedOrder.carName} {selectedOrder.carModel}</span>
                    </p>
                    <p className="flex items-center text-sm text-gray-600">
                      <DocumentTextIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                      <span className="font-medium">Registration:</span>
                      <span className="ml-1">{selectedOrder.carRegistrationNumber} ({selectedOrder.carRegistrationYear})</span>
                    </p>
                    <div>
                      <label htmlFor="leaseVehicleNumber" className="block text-sm font-medium text-gray-700 font-inter">
                        Lease Number
                      </label>
                      <div className="mt-1 flex items-center">
                        <DocumentTextIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                        <input
                          type="text"
                          id="leaseVehicleNumber"
                          name="leaseVehicleNumber"
                          value={editFormData.leaseVehicleNumber}
                          onChange={handleEditInputChange}
                          required
                          className={`flex-1 px-4 py-2 border ${editFormErrors.leaseVehicleNumber ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter`}
                          aria-describedby={editFormErrors.leaseVehicleNumber ? 'error-leaseVehicleNumber' : undefined}
                        />
                      </div>
                      {editFormErrors.leaseVehicleNumber && (
                        <p id="error-leaseVehicleNumber" className="mt-1 text-sm text-red-600">
                          {editFormErrors.leaseVehicleNumber}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-indigo-600 mb-4 font-inter">Trip Info</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="tripStartDate" className="block text-sm font-medium text-gray-700 font-inter">
                        Trip Start Date
                      </label>
                      <div className="mt-1 flex items-center">
                        <CalendarIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                        <input
                          type="date"
                          id="tripStartDate"
                          name="tripStartDate"
                          value={editFormData.tripStartDate}
                          onChange={handleEditInputChange}
                          required
                          className={`flex-1 px-4 py-2 border ${editFormErrors.tripStartDate ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter`}
                          aria-describedby={editFormErrors.tripStartDate ? 'error-tripStartDate' : undefined}
                        />
                      </div>
                      {editFormErrors.tripStartDate && (
                        <p id="error-tripStartDate" className="mt-1 text-sm text-red-600">
                          {editFormErrors.tripStartDate}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="tripStartTime" className="block text-sm font-medium text-gray-700 font-inter">
                        Trip Start Time
                      </label>
                      <div className="mt-1 flex items-center">
                        <ClockIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                        <input
                          type="time"
                          id="tripStartTime"
                          name="tripStartTime"
                          value={editFormData.tripStartTime}
                          onChange={handleEditInputChange}
                          required
                          className={`flex-1 px-4 py-2 border ${editFormErrors.tripStartTime ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter`}
                          aria-describedby={editFormErrors.tripStartTime ? 'error-tripStartTime' : undefined}
                        />
                      </div>
                      {editFormErrors.tripStartTime && (
                        <p id="error-tripStartTime" className="mt-1 text-sm text-red-600">
                          {editFormErrors.tripStartTime}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="tripEndDate" className="block text-sm font-medium text-gray-700 font-inter">
                        Trip End Date
                      </label>
                      <div className="mt-1 flex items-center">
                        <CalendarIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                        <input
                          type="date"
                          id="tripEndDate"
                          name="tripEndDate"
                          value={editFormData.tripEndDate}
                          onChange={handleEditInputChange}
                          required
                          className={`flex-1 px-4 py-2 border ${editFormErrors.tripEndDate ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter`}
                          aria-describedby={editFormErrors.tripEndDate ? 'error-tripEndDate' : undefined}
                        />
                      </div>
                      {editFormErrors.tripEndDate && (
                        <p id="error-tripEndDate" className="mt-1 text-sm text-red-600">
                          {editFormErrors.tripEndDate}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="tripEndTime" className="block text-sm font-medium text-gray-700 font-inter">
                        Trip End Time
                      </label>
                      <div className="mt-1 flex items-center">
                        <ClockIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                        <input
                          type="time"
                          id="tripEndTime"
                          name="tripEndTime"
                          value={editFormData.tripEndTime}
                          onChange={handleEditInputChange}
                          required
                          className={`flex-1 px-4 py-2 border ${editFormErrors.tripEndTime ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter`}
                          aria-describedby={editFormErrors.tripEndTime ? 'error-tripEndTime' : undefined}
                        />
                      </div>
                      {editFormErrors.tripEndTime && (
                        <p id="error-tripEndTime" className="mt-1 text-sm text-red-600">
                          {editFormErrors.tripEndTime}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="kilometerReadings" className="block text-sm font-medium text-gray-700 font-inter">
                        Kilometer Readings
                      </label>
                      <div className="mt-1 flex items-center">
                        <ArrowPathIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                        <input
                          type="number"
                          id="kilometerReadings"
                          name="kilometerReadings"
                          value={editFormData.kilometerReadings}
                          onChange={handleEditInputChange}
                          required
                          min="0"
                          className={`flex-1 px-4 py-2 border ${editFormErrors.kilometerReadings ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter`}
                          aria-describedby={editFormErrors.kilometerReadings ? 'error-kilometerReadings' : undefined}
                        />
                      </div>
                      {editFormErrors.kilometerReadings && (
                        <p id="error-kilometerReadings" className="mt-1 text-sm text-red-600">
                          {editFormErrors.kilometerReadings}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="carReadings" className="block text-sm font-medium text-gray-700 font-inter">
                        Car Readings
                      </label>
                      <div className="mt-1 flex items-center">
                        <ArrowPathIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                        <input
                          type="text"
                          id="carReadings"
                          name="carReadings"
                          value={editFormData.carReadings}
                          onChange={handleEditInputChange}
                          required
                          className={`flex-1 px-4 py-2 border ${editFormErrors.carReadings ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter`}
                          aria-describedby={editFormErrors.carReadings ? 'error-carReadings' : undefined}
                        />
                      </div>
                      {editFormErrors.carReadings && (
                        <p id="error-carReadings" className="mt-1 text-sm text-red-600">
                          {editFormErrors.carReadings}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <label htmlFor="accessories" className="block text-sm font-medium text-gray-700 font-inter">
                    Accessories
                  </label>
                  <div className="mt-2 flex items-start">
                    <SparklesIcon className="w-5 h-5 text-gray-400 mr-2 mt-3" aria-hidden="true" />
                    <select
                      id="accessories"
                      name="accessories"
                      multiple
                      value={editFormData.accessories}
                      onChange={handleAccessoriesChange}
                      className={`flex-1 px-4 py-2 border ${editFormErrors.accessories ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter max-h-40`}
                      aria-label="Select multiple accessories"
                      aria-multiselectable="true"
                    >
                      {accessoriesOptions.map((accessory) => (
                        <option key={accessory} value={accessory}>
                          {accessory}
                        </option>
                      ))}
                    </select>
                  </div>
                  {editFormErrors.accessories && (
                    <p id="error-accessories" className="mt-1 text-sm text-red-600">
                      {editFormErrors.accessories}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-gray-500 font-inter">
                    Hold Ctrl (Windows) or Cmd (Mac) to select multiple accessories
                  </p>
                </div>
                <div className="mt-6 flex justify-between gap-3">
                  <button
                    type="button"
                    onClick={closeEditModal}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-800 transition-colors duration-200 font-inter"
                    aria-label="Cancel editing order"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-md text-sm font-medium hover:from-indigo-700 hover:to-purple-700 transition-colors duration-200 font-inter"
                    aria-label="Save order changes"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Extend Modal */}
        {isExtendModalOpen && selectedOrder && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-slideIn p-4">
            <div className="bg-white rounded-md p-6 w-full max-w-md shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 font-inter">Extend Order</h3>
                <button
                  type="button"
                  onClick={closeExtendModal}
                  className="p-1 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100"
                  aria-label="Close extend modal"
                >
                  <XMarkIcon className="w-6 h-6" aria-hidden="true" />
                </button>
              </div>
              <form onSubmit={handleExtendSubmit} className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-semibold">Current End:</span>
                    <span className="ml-1">
                      {selectedOrder.tripEndDate ? new Date(selectedOrder.tripEndDate).toLocaleDateString() : 'N/A'} {formatTime(selectedOrder.tripEndTime)}
                    </span>
                  </p>
                </div>
                <div>
                  <label htmlFor="newTripEndDate" className="block text-sm font-medium text-gray-700 font-inter">
                    New Trip End Date
                  </label>
                  <div className="mt-1 flex items-center">
                    <CalendarIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                    <input
                      type="date"
                      id="newTripEndDate"
                      name="newTripEndDate"
                      value={extendFormData.newTripEndDate}
                      onChange={handleExtendInputChange}
                      required
                      min={new Date(selectedOrder.tripEndDate).toISOString().split('T')[0]}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="newTripEndTime" className="block text-sm font-medium text-gray-700 font-inter">
                    New Trip End Time
                  </label>
                  <div className="mt-1 flex items-center">
                    <ClockIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                    <input
                      type="time"
                      id="newTripEndTime"
                      name="newTripEndTime"
                      value={extendFormData.newTripEndTime}
                      onChange={handleExtendInputChange}
                      required
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter"
                    />
                  </div>
                </div>
                <div className="mt-6 flex justify-between gap-3">
                  <button
                    type="button"
                    onClick={closeExtendModal}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-800 transition-colors duration-200 font-inter"
                    aria-label="Cancel extending order"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-md text-sm font-medium hover:from-green-700 hover:to-teal-700 transition-colors duration-200 font-inter"
                    aria-label="Confirm order extension"
                  >
                    Extend Order
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOrderList;