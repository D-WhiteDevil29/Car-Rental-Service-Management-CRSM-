import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  UserIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
  TrashIcon,
  PencilIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  Squares2X2Icon,
  ListBulletIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

function AdminUserManagement() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({});
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    isAdmin: 'all', // 'all', 'admin', 'non-admin'
    avatar: 'all', // 'all', 'has-avatar', 'no-avatar'
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

        if (!token) {
          setError('Please log in as admin to view users');
          navigate('/login');
          return;
        }

        if (!loggedInUser || !loggedInUser.isAdmin) {
          setError('Forbidden: Admin access required');
          navigate('/login');
          return;
        }

        const res = await axios.get('http://localhost:3000/admin/user', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(res.data.users);
        setFilteredUsers(res.data.users);
      } catch (err) {
        const errorMessage =
          err.response?.status === 403
            ? 'Forbidden: Admin access required'
            : err.response?.data?.message || 'Failed to fetch users. Please check your network or server status.';
        setError(errorMessage);
        console.error('Fetch users error:', err);
        if (err.response?.status === 403) {
          navigate('/login');
        }
      }
    };
    fetchUsers();
  }, [navigate]);

  useEffect(() => {
    // Apply search and filters
    let result = [...users];

    // Search by username or email
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (user) =>
          user.username.toLowerCase().includes(query) || user.email.toLowerCase().includes(query)
      );
    }

    // Filter by isAdmin
    if (filters.isAdmin !== 'all') {
      result = result.filter((user) => user.isAdmin === (filters.isAdmin === 'admin'));
    }

    // Filter by avatar
    if (filters.avatar !== 'all') {
      result = result.filter((user) =>
        filters.avatar === 'has-avatar' ? !!user.avatar : !user.avatar
      );
    }

    setFilteredUsers(result);
  }, [searchQuery, filters, users]);

  const handleEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      avatar: user.avatar || '',
      isAdmin: user.isAdmin,
    });
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in as admin to update users');
        navigate('/login');
        return;
      }

      const updatedData = { ...formData };
      if (formData.password) {
        updatedData.password = formData.password;
      }

      const res = await axios.put(`http://localhost:3000/admin/user/${selectedUser._id}`, updatedData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers(users.map((user) => (user._id === selectedUser._id ? res.data.user : user)));
      setSuccess('User updated successfully!');
      setIsEditModalOpen(false);
      setSelectedUser(null);
      setFormData({});
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMessage =
        err.response?.status === 403
          ? 'Forbidden: Admin access required'
          : err.response?.data?.message || 'Failed to update user. Please check your network or server status.';
      setError(errorMessage);
      console.error('Update user error:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in as admin to delete users');
        navigate('/login');
        return;
      }

      await axios.delete(`http://localhost:3000/admin/user/${selectedUser._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers(users.filter((user) => user._id !== selectedUser._id));
      setSuccess('User deleted successfully!');
      setIsDeleteModalOpen(false);
      setSelectedUser(null);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMessage =
        err.response?.status === 403
          ? 'Forbidden: Admin access required'
          : err.response?.data?.message || 'Failed to delete user. Please check your network or server status.';
      setError(errorMessage);
      console.error('Delete user error:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeleteAll = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in as admin to delete users');
        navigate('/login');
        return;
      }

      await axios.delete('http://localhost:3000/admin/user', {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers([]);
      setSuccess('All users deleted successfully!');
      setIsDeleteAllModalOpen(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMessage =
        err.response?.status === 403
          ? 'Forbidden: Admin access required'
          : err.response?.data?.message || 'Failed to delete all users. Please check your network or server status.';
      setError(errorMessage);
      console.error('Delete all users error:', err);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAdminToggle = () => {
    setFormData((prev) => ({ ...prev, isAdmin: !prev.isAdmin }));
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedUser(null);
    setFormData({});
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSelectedUser(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="text-4xl font-extrabold text-gray-900 font-inter">Admin: User Management</h2>
            <p className="mt-2 text-sm text-gray-500 font-inter">
              {filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'} found
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
              className="p-2 text-gray-600 hover:text-gray-800 transition-colors duration-200"
              aria-label={`Switch to ${viewMode === 'cards' ? 'table' : 'cards'} view`}
            >
              {viewMode === 'cards' ? (
                <ListBulletIcon className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Squares2X2Icon className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
            <button
              onClick={() => setIsDeleteAllModalOpen(true)}
              className="px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-colors duration-200 font-inter text-sm font-semibold shadow-sm"
            >
              Delete All Users
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label htmlFor="search" className="sr-only">
              Search users
            </label>
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
              <input
                type="text"
                id="search"
                placeholder="Search by username or email"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter text-sm"
              />
            </div>
          </div>
          <div className="flex gap-4">
            <div>
              <label htmlFor="isAdmin" className="block text-sm font-medium text-gray-700 font-inter">
                Admin Status
              </label>
              <select
                id="isAdmin"
                name="isAdmin"
                value={filters.isAdmin}
                onChange={handleFilterChange}
                className="mt-1 w-full px-3 py-2 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter text-sm"
              >
                <option value="all">All</option>
                <option value="admin">Admin</option>
                <option value="non-admin">Non-Admin</option>
              </select>
            </div>
            <div>
              <label htmlFor="avatar" className="block text-sm font-medium text-gray-700 font-inter">
                Avatar
              </label>
              <select
                id="avatar"
                name="avatar"
                value={filters.avatar}
                onChange={handleFilterChange}
                className="mt-1 w-full px-3 py-2 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter text-sm"
              >
                <option value="all">All</option>
                <option value="has-avatar">Has Avatar</option>
                <option value="no-avatar">No Avatar</option>
              </select>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {success && (
          <div className="mb-8 p-4 bg-green-50 text-green-800 rounded-lg shadow-md font-inter flex items-center animate-fadeIn">
            <CheckCircleIcon className="w-6 h-6 mr-3" aria-hidden="true" />
            {success}
            <button
              onClick={() => setSuccess('')}
              className="ml-auto text-green-600 hover:text-green-800"
              aria-label="Close success message"
            >
              <XMarkIcon className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}
        {error && (
          <div className="mb-8 p-4 bg-red-50 text-red-800 rounded-lg shadow-md font-inter flex items-center animate-fadeIn">
            <ExclamationTriangleIcon className="w-6 h-6 mr-3" aria-hidden="true" />
            {error}
            <button
              onClick={() => setError('')}
              className="ml-auto text-red-600 hover:text-red-800"
              aria-label="Close error message"
            >
              <XMarkIcon className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Users or Empty State */}
        {filteredUsers.length === 0 ? (
          <div className="text-center py-16 bg-white/95 backdrop-blur-sm rounded-3xl shadow-lg">
            <svg
              className="mx-auto h-20 w-20 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
            <h3 className="mt-4 text-xl font-semibold text-gray-900 font-inter">No Users Found</h3>
            <p className="mt-2 text-gray-500 font-inter max-w-md mx-auto">
              It looks like there are no users matching your criteria.
            </p>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredUsers.map((user, index) => (
              <div
                key={user._id}
                className="relative bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 transform hover:scale-[1.03] p-6 animate-cardFadeIn"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-indigo-400 to-purple-400 opacity-20 -z-10" />
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center space-x-2">
                    <UserIcon className="w-5 h-5 text-indigo-600" aria-hidden="true" />
                    <h3 className="text-xl font-semibold text-gray-900 font-inter">{user.username}</h3>
                  </div>
                  <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-opacity-80 border shadow-sm animate-bounceIn">
                    <ShieldCheckIcon
                      className={`w-4 h-4 ${user.isAdmin ? 'text-green-700' : 'text-gray-400'} transform hover:scale-110 transition-transform`}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-xs font-semibold uppercase ${
                        user.isAdmin ? 'bg-green-100 text-green-700 border-green-200' : 'bg-gray-100 text-gray-700 border-gray-200'
                      }`}
                    >
                      {user.isAdmin ? 'Admin' : 'User'}
                    </span>
                  </div>
                </div>
                <div className="space-y-6 text-sm text-gray-700 font-inter">
                  <div>
                    <div className="mb-4">
                      <img
                        src={user.avatar || 'https://img.freepik.com/premium-vector/gold-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4191.jpg'}
                        alt={`${user.username}'s avatar`}
                        className="w-24 h-24 object-cover rounded-full shadow-md border border-indigo-200/50 mx-auto"
                        onError={(e) => (e.target.src = 'https://via.placeholder.com/150?text=Avatar')}
                      />
                    </div>
                    <div className="space-y-2 text-center">
                      <p className="flex items-center justify-center">
                        <EnvelopeIcon className="w-4 h-4 text-gray-400 mr-2" aria-hidden="true" />
                        <span className="font-medium">Email:</span> <span className="ml-1">{user.email}</span>
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
                  <button
                    onClick={() => handleEdit(user)}
                    className="w-full sm:w-auto px-4 py-2 rounded-lg text-sm font-inter font-semibold flex items-center justify-center space-x-2 transition-all duration-200 bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 hover:animate-pulse"
                    aria-label="Edit user"
                  >
                    <PencilIcon className="w-5 h-5" aria-hidden="true" />
                    <span>Edit User</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedUser(user);
                      setIsDeleteModalOpen(true);
                    }}
                    className="w-full sm:w-auto px-4 py-2 rounded-lg text-sm font-inter font-semibold flex items-center justify-center space-x-2 transition-all duration-200 bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 hover:animate-pulse"
                    aria-label="Delete user"
                  >
                    <TrashIcon className="w-5 h-5" aria-hidden="true" />
                    <span>Delete User</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-700 font-inter">
              <thead className="text-xs text-gray-900 uppercase bg-gray-50 sticky top-0">
                <tr>
                  <th scope="col" className="px-6 py-3 hidden sm:table-cell">Avatar</th>
                  <th scope="col" className="px-6 py-3">Username</th>
                  <th scope="col" className="px-6 py-3">Email</th>
                  <th scope="col" className="px-6 py-3 hidden md:table-cell">Admin</th>
                  <th scope="col" className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, index) => (
                  <tr
                    key={user._id}
                    className="border-b hover:bg-gray-50 animate-cardFadeIn"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {/* Mobile Stacked View */}
                    <td className="sm:hidden px-6 py-4">
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <img
                            src={user.avatar || 'https://img.freepik.com/premium-vector/gold-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4191.jpg'}
                            alt={`${user.username}'s avatar`}
                            className="w-12 h-12 object-cover rounded-full shadow-md border border-indigo-200/50 mr-3"
                            onError={(e) => (e.target.src = 'https://via.placeholder.com/150?text=Avatar')}
                          />
                          <div>
                            <div className="font-medium text-gray-900">{user.username}</div>
                            <div className="text-gray-500 text-xs">{user.email}</div>
                            <div
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                                user.isAdmin
                                  ? 'bg-green-100 text-green-700 border-green-200'
                                  : 'bg-gray-100 text-gray-700 border-gray-200'
                              }`}
                            >
                              <ShieldCheckIcon className="w-3 h-3 mr-1" aria-hidden="true" />
                              {user.isAdmin ? 'Admin' : 'User'}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(user)}
                            className="w-full px-3 py-1 rounded-lg text-xs font-inter font-semibold flex items-center justify-center space-x-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                            aria-label="Edit user"
                          >
                            <PencilIcon className="w-4 h-4" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setIsDeleteModalOpen(true);
                            }}
                            className="w-full px-3 py-1 rounded-lg text-xs font-inter font-semibold flex items-center justify-center space-x-1 bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                            aria-label="Delete user"
                          >
                            <TrashIcon className="w-4 h-4" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </td>
                    {/* Desktop/Tablet View */}
                    <td className="hidden sm:table-cell px-6 py-4">
                      <img
                        src={user.avatar || 'https://img.freepik.com/premium-vector/gold-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4191.jpg'}
                        alt={`${user.username}'s avatar`}
                        className="w-10 h-10 object-cover rounded-full shadow-md border border-indigo-200/50"
                        onError={(e) => (e.target.src = 'https://via.placeholder.com/150?text=Avatar')}
                      />
                    </td>
                    <td className="hidden sm:table-cell px-6 py-4 font-medium text-gray-900">{user.username}</td>
                    <td className="hidden sm:table-cell px-6 py-4 text-gray-500">{user.email}</td>
                    <td className="hidden md:table-cell px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                          user.isAdmin
                            ? 'bg-green-100 text-green-700 border-green-200'
                            : 'bg-gray-100 text-gray-700 border-gray-200'
                        }`}
                      >
                        <ShieldCheckIcon className="w-3 h-3 mr-1" aria-hidden="true" />
                        {user.isAdmin ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="hidden sm:table-cell px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="px-3 py-1 rounded-lg text-xs font-inter font-semibold flex items-center space-x-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                          aria-label="Edit user"
                        >
                          <PencilIcon className="w-4 h-4" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setIsDeleteModalOpen(true);
                          }}
                          className="px-3 py-1 rounded-lg text-xs font-inter font-semibold flex items-center space-x-1 bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                          aria-label="Delete user"
                        >
                          <TrashIcon className="w-4 h-4" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Edit Modal */}
        {isEditModalOpen && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-slideIn p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-semibold text-gray-900 font-inter">Edit User</h3>
                <button
                  onClick={closeEditModal}
                  className="text-gray-500 hover:text-gray-700"
                  aria-label="Close modal"
                >
                  <XMarkIcon className="w-6 h-6" aria-hidden="true" />
                </button>
              </div>
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 font-inter">Username</label>
                  <div className="mt-1 flex items-center">
                    <UserIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                    <input
                      type="text"
                      name="username"
                      value={formData.username || ''}
                      onChange={handleInputChange}
                      required
                      minLength={6}
                      className="flex-1 px-3 py-2 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 font-inter">Email</label>
                  <div className="mt-1 flex items-center">
                    <EnvelopeIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email || ''}
                      onChange={handleInputChange}
                      required
                      className="flex-1 px-3 py-2 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 font-inter">Password (leave blank to keep unchanged)</label>
                  <div className="mt-1 flex items-center">
                    <UserIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                    <input
                      type="password"
                      name="password"
                      value={formData.password || ''}
                      onChange={handleInputChange}
                      placeholder="New password"
                      className="flex-1 px-3 py-2 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 font-inter">Avatar URL</label>
                  <div className="mt-1 flex items-center">
                    <UserIcon className="w-5 h-5 text-gray-400 mr-2" aria-hidden="true" />
                    <input
                      type="url"
                      name="avatar"
                      value={formData.avatar || ''}
                      onChange={handleInputChange}
                      placeholder="https://example.com/avatar.jpg"
                      className="flex-1 px-3 py-2 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-inter"
                    />
                  </div>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isAdmin"
                    checked={formData.isAdmin || false}
                    onChange={handleAdminToggle}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm font-medium text-gray-700 font-inter">Is Admin</label>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeEditModal}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-inter text-sm font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-colors duration-200 font-inter text-sm font-semibold shadow-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete User Confirmation Modal */}
        {isDeleteModalOpen && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-slideIn p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900 font-inter">Confirm Delete</h3>
                <button
                  onClick={closeDeleteModal}
                  className="text-gray-500 hover:text-gray-700"
                  aria-label="Close modal"
                >
                  <XMarkIcon className="w-6 h-6" aria-hidden="true" />
                </button>
              </div>
              <p className="text-gray-700 font-inter mb-6">
                Are you sure you want to delete <span className="font-semibold">{selectedUser.username}</span>? This action
                cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={closeDeleteModal}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-inter text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-colors duration-200 font-inter text-sm font-semibold shadow-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete All Users Confirmation Modal */}
        {isDeleteAllModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-slideIn p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900 font-inter">Confirm Delete All Users</h3>
                <button
                  onClick={() => setIsDeleteAllModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                  aria-label="Close modal"
                >
                  <XMarkIcon className="w-6 h-6" aria-hidden="true" />
                </button>
              </div>
              <p className="text-gray-700 font-inter mb-6">
                Are you sure you want to delete <span className="font-semibold">all users</span>? This action cannot be
                undone and will remove all user accounts.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setIsDeleteAllModalOpen(false)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors duration-200 font-inter text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAll}
                  className="px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-colors duration-200 font-inter text-sm font-semibold shadow-sm"
                >
                  Delete All
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Custom Animation Styles */}
        <style>{`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes cardFadeIn {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes bounceIn {
            0%, 20%, 50%, 80%, 100% {
              transform: translateY(0);
            }
            40% {
              transform: translateY(-5px);
            }
            60% {
              transform: translateY(-3px);
            }
          }
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: scale(0.95);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
          .animate-fadeIn {
            animation: fadeIn 0.3s ease-out;
          }
          .animate-cardFadeIn {
            animation: cardFadeIn 0.5s ease-out forwards;
          }
          .animate-bounceIn {
            animation: bounceIn 0.5s ease-out;
          }
          .animate-slideIn {
            animation: slideIn 0.3s ease-out;
          }
        `}</style>
      </div>
    </div>
  );
}

export default AdminUserManagement;