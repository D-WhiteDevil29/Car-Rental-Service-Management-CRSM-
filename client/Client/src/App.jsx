import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { io }    from 'socket.io-client';

// Pages & components
import MainNavbar     from './components/MainNavbar.jsx';
import MainScreen     from './components/MainScreen.jsx';
import Login          from './pages/Login.jsx';
import SignUp         from './pages/SignUp.jsx';
import About          from './pages/About.jsx';
import Service        from './pages/Service.jsx';
import DashboardView  from './components/DashboardView.jsx';
import UserDashboard  from './pages/UserDashboard.jsx';
import CarDetail      from './components/CarDetail.jsx';
import CarForm        from './components/CarForm.jsx';
import UpdateCar      from './components/updateCar.jsx';
import ErrorPage      from './components/ErrorPage.jsx';
import AdminPanel     from './components/AdminPanel.jsx';
import Loading        from './components/Loading.jsx';
import Contact        from './pages/Contact.jsx';
import UserProfile    from './components/UserProfile.jsx';
import BookingFormPage from './pages/BookingFormPage.jsx';
import OrderList         from './components/OrderList.jsx';
import MobileBottomNav   from './components/MobileBottomNav.jsx';

// Unified toast — no more react-toastify direct imports
import { toast } from './components/ui/index.js';

// ─── API base ─────────────────────────────────────────────────────────────────
// All fetch/axios calls across the app should read from this variable.
// Never hardcode localhost:3000 anywhere again.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// ─── Root ─────────────────────────────────────────────────────────────────────
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // null = still checking
  const [isAdmin,         setIsAdmin]         = useState(false);
  const [user,            setUser]            = useState(null);

  // ── Auth bootstrap — runs ONCE on mount ────────────────────────────────────
  useEffect(() => {
    const token      = localStorage.getItem('token');
    const storedUser = localStorage.getItem('loggedInUser');

    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setIsAdmin(parsed.isAdmin || false);
        setUser(parsed);
      } catch {
        localStorage.removeItem('loggedInUser');
      }
    }

    setIsAuthenticated(!!token);
  }, []); // ← empty array: runs once only, no infinite loop

  // ── Real-time order status notifications via Socket.io ────────────────────
  // Replaces the broken polling loop that had no dependency array and ran on
  // every render, hammering the server with requests.
  const socketRef = useRef(null);

  useEffect(() => {
    const token      = localStorage.getItem('token');
    const storedUser = localStorage.getItem('loggedInUser');
    if (!token || !storedUser) return;

    const loggedUser = JSON.parse(storedUser);

    // Connect to the existing Socket.io server
    const socket = io(API_URL, {
      auth: { token },
      reconnectionAttempts: 5,
      reconnectionDelay:    2000,
    });
    socketRef.current = socket;

    // Join the user's private room so the server can target role-change events.
    socket.on('connect', () => {
      socket.emit('registerUser', loggedUser._id);
    });
    // Also register immediately in case the socket is already connected
    // (e.g. hot-reload in dev).
    if (socket.connected) socket.emit('registerUser', loggedUser._id);

    // Server emits 'orderStatusUpdated' when admin changes an order's status.
    // Only notify the user whose order it is.
    socket.on('orderStatusUpdated', ({ orderId, carName, carModel, newStatus, userId }) => {
      if (userId && userId !== loggedUser._id) return;
      toast.info(
        `Order #${String(orderId).slice(-6)} (${carName} ${carModel}) is now "${newStatus}"`
      );
    });

    // Server emits this when an admin promotes/demotes this user or changes their
    // role-management permissions.  We silently refresh the JWT so the new role
    // is reflected without forcing a re-login.
    socket.on('roleChanged', async ({ message }) => {
      toast.info(`${message} Refreshing your session…`);
      try {
        const currentToken = localStorage.getItem('token');
        const res  = await fetch(`${API_URL}/auth/refresh`, {
          headers: { Authorization: `Bearer ${currentToken}` },
        });
        const data = await res.json();
        if (data.success) {
          localStorage.setItem('token',         data.jwtToken);
          localStorage.setItem('loggedInUser',  JSON.stringify(data.user));
          // Short delay so the toast is readable, then reload to pick up new role.
          setTimeout(() => window.location.reload(), 1800);
        }
      } catch {
        // Fallback: force full re-login
        localStorage.removeItem('token');
        localStorage.removeItem('loggedInUser');
        window.location.href = '/login';
      }
    });

    socket.on('connect_error', (err) => {
      console.warn('Socket connection error:', err.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated]); // reconnect when auth state changes

  // ── Still resolving auth ───────────────────────────────────────────────────
  if (isAuthenticated === null) {
    return <Loading label="Starting up…" />;
  }

  return (
    <Router>
      <AppContent
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        user={user}
      />
    </Router>
  );
}

// ─── App shell ────────────────────────────────────────────────────────────────
function AppContent({ isAuthenticated, isAdmin, user }) {
  return (
    /*
     * page-wrapper applies: bg-theme-bg text-theme-text theme-transition
     * This single class is all that's needed — no more hardcoded bg/text colors.
     */
    <div className="page-wrapper">
      <MainNavbar />

      {/*
       * pt-[72px] matches the navbar height set in MainNavbar.
       * Previously this was `paddingTop: '120px'` hardcoded inline — wrong on
       * every screen size. We'll refine this per-page as we rewrite each page.
       */}
      {isAuthenticated && <MobileBottomNav />}

      <main className="pt-[72px] min-h-[calc(100dvh-72px)] pb-16 md:pb-0">
        <Routes>

          {/* ── Public ──────────────────────────────────────────────── */}
          <Route path="/"           element={<MainScreen />} />
          <Route path="/about"      element={<About />} />
          <Route path="/service"    element={<Service />} />
          <Route path="/contact-us" element={<Contact />} />

          {/* ── Auth — redirect if already logged in ────────────────── */}
          <Route
            path="/login"
            element={
              isAuthenticated
                ? <Navigate to={isAdmin ? '/admin-dashboard' : '/dashboard'} replace />
                : <Login />
            }
          />
          <Route
            path="/sign-up"
            element={
              isAuthenticated
                ? <Navigate to={isAdmin ? '/admin-dashboard' : '/dashboard'} replace />
                : <SignUp />
            }
          />

          {/* ── User dashboard ──────────────────────────────────────── */}
          {/* Both admins and users can browse and rent cars */}
          <Route
            path="/dashboard"
            element={isAuthenticated ? <DashboardView /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/dashboard/:id"
            element={
              isAuthenticated
                ? <Suspense fallback={<Loading />}><CarDetail /></Suspense>
                : <Navigate to="/login" replace />
            }
          />
          <Route
            path="/dashboard/my-orders"
            element={isAuthenticated ? <OrderList user={user} /> : <Navigate to="/login" replace />}
          />

          {/* ── Booking ─────────────────────────────────────────────── */}
          <Route
            path="/book-car/:id"
            element={
              isAuthenticated
                ? <BookingFormPage user={user} />
                : <Navigate to="/login" replace />
            }
          />

          {/* ── Profile ─────────────────────────────────────────────── */}
          <Route
            path="/profile"
            element={
              isAuthenticated
                ? <UserProfile />
                : <Navigate to="/login" replace />
            }
          />

          {/* ── User Dashboard ──────────────────────────────────────── */}
          <Route
            path="/user-dashboard"
            element={isAuthenticated ? <UserDashboard /> : <Navigate to="/login" replace />}
          />

          {/* ── Admin only ──────────────────────────────────────────── */}
          <Route
            path="/admin-dashboard"
            element={
              isAuthenticated && isAdmin
                ? <AdminPanel />
                : <Navigate to={isAuthenticated ? '/dashboard' : '/'} replace />
            }
          />
          <Route
            path="/add-car"
            element={
              isAuthenticated && isAdmin
                ? <CarForm />
                : <Navigate to="/login" replace />
            }
          />
          <Route
            path="/update-car/:carId"
            element={
              isAuthenticated && isAdmin
                ? <UpdateCar />
                : <Navigate to="/login" replace />
            }
          />

          {/* ── 404 ─────────────────────────────────────────────────── */}
          <Route path="*" element={<ErrorPage />} />

        </Routes>
      </main>
    </div>
  );
}

AppContent.propTypes = {
  isAuthenticated: PropTypes.bool.isRequired,
  isAdmin:         PropTypes.bool.isRequired,
  user:            PropTypes.shape({
    _id:      PropTypes.string,
    username: PropTypes.string,
    email:    PropTypes.string,
    isAdmin:  PropTypes.bool,
  }),
};

export default App;
