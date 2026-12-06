// frontend/src/App.jsx
import './App.css';
import MainNavbar from './components/MainNavbar.jsx';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import MainScreen from './components/MainScreen.jsx';
import SignUp from './pages/SignUp.jsx';
import About from './pages/About.jsx';
import Service from './pages/Service.jsx';
import DashboardView from './components/DashboardView.jsx';
import CarDetail from './components/CarDetail.jsx';
import CarForm from './components/CarForm.jsx';
import UpdateCar from './components/updateCar.jsx';
import ErrorPage from './components/ErrorPage.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import Loading from './components/Loading.jsx';
import { Suspense, useEffect, useState } from 'react';
import Contact from './pages/Contact.jsx';
import UserProfile from './components/UserProfile.jsx';
import BookingFormPage from './pages/BookingFormPage.jsx';
import PropTypes from 'prop-types';
import OrderList from './components/OrderList.jsx';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);

  // Fetch orders and check for status updates
  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
      if (!token || !loggedInUser) {
        return; // Skip if not logged in
      }

      const res = await axios.get('http://localhost:3000/api/order', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const newOrders = res.data;

      // Compare new orders with current orders to detect status changes
      newOrders.forEach((newOrder) => {
        const oldOrder = orders.find((o) => o._id === newOrder._id);
        if (
          oldOrder &&
          oldOrder.orderStatus !== newOrder.orderStatus &&
          (newOrder.clientName === loggedInUser?.username || newOrder.emailId === loggedInUser?.email)
        ) {
          // Notify user of status change
          toast.info(
            `Order #${newOrder._id.slice(-6)} (${newOrder.carName} ${newOrder.carModel}) status updated to "${newOrder.orderStatus}"`,
            {
              position: 'top-right',
              autoClose: 5000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              theme: 'colored',
            }
          );
        }
      });

      setOrders(newOrders);
    } catch (err) {
      console.error('Fetch orders error:', err);
    }
  };

  // Polling for status updates
  useEffect(() => {
    fetchOrders();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('loggedInUser');

    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setIsAdmin(parsedUser.isAdmin);
        setUser(parsedUser);
      } catch (error) {
        console.error('Failed to parse loggedInUser:', error);
      }
    }

    setIsAuthenticated(!!token);
  }, []);

  if (isAuthenticated === null) {
    return <Loading />;
  }

  

  return (
      <Router>
        <AppContent isAuthenticated={isAuthenticated} isAdmin={isAdmin} user={user} />
      </Router>
  );
}

function AppContent({ isAuthenticated, isAdmin, user }) {
  return (
    <div className="flex relative">
      <div style={{ width: '100%' }}>
        <MainNavbar />
        <div style={{ paddingTop: '120px' }}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<MainScreen />} />
            <Route
              path="/login"
              element={
                isAuthenticated ? (
                  <Navigate to={isAdmin ? '/admin-dashboard' : '/dashboard'} />
                ) : (
                  <Login />
                )
              }
            />
            <Route
              path="/sign-up"
              element={
                isAuthenticated ? (
                  <Navigate to={isAdmin ? '/admin-dashboard' : '/dashboard'} />
                ) : (
                  <SignUp />
                )
              }
            />
            <Route path="/about" element={<About />} />
            <Route path="/service" element={<Service />} />
            <Route path="/contact-us" element={<Contact />} />

            {/* Dashboard route based on user role */}
            <Route
              path="/dashboard"
              element={
                isAuthenticated ? (
                  isAdmin ? (
                    <Navigate to="/admin-dashboard" user={user} />
                  ) : (
                    <DashboardView />
                  )
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/dashboard/:id"
              element={
                isAuthenticated ? (
                  <Suspense fallback={<Loading />}>
                    <CarDetail />
                  </Suspense>
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            <Route
              path="/dashboard/my-orders"
              element={
                isAuthenticated ? (
                  isAdmin ? (
                    <Suspense fallback={<Loading />}>
                      <Navigate to="/admin-dashboard" user={user} />
                  </Suspense>
                  ) : (
                    <OrderList user={user} />
                  )
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            {/* Protected user routes */}
            <Route
              path="/update-car/:carId"
              element={
                isAuthenticated && isAdmin ? (
                  <UpdateCar />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/add-car"
              element={
                isAuthenticated && isAdmin ? (
                  <CarForm />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/profile"
              element={
                isAuthenticated ? <UserProfile /> : <Navigate to="/login" />
              }
            />
            <Route
              path="/book-car/:id"
              element={
                isAuthenticated ? (
                  <BookingFormPage user={user} />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            {/* Chat route */}
            {/* <Route
              path="/chat"
              element={
                isAuthenticated ? <Chat user={user} /> : <Navigate to="/login" />
              }
            /> */}

            {/* Admin-only route */}
            <Route
              path="/admin-dashboard"
              element={
                isAuthenticated && isAdmin ? (
                  <AdminPanel />
                ) : (
                  <Navigate to={isAuthenticated ? '/dashboard' : '/'} />
                )
              }
            />

            {/* Error Page */}
            <Route path="*" element={<ErrorPage />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

AppContent.propTypes = {
  isAuthenticated: PropTypes.bool.isRequired,
  isAdmin: PropTypes.bool.isRequired,
  user: PropTypes.shape({
    _id: PropTypes.string,
    username: PropTypes.string,
    isAdmin: PropTypes.bool,
  }),
};

export default App;