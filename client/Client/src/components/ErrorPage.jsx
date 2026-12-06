import { faHome, faSearch, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

/*************  ✨ Codeium Command ⭐  *************/
/**
 * ErrorPage is a React component that displays a custom 404 error page.
 * It allows users to search for valid routes within the application.
 * The component features animated elements using Framer Motion and 
 * a search function to navigate to valid routes based on user input. 
 * If no matching route is found, a toast notification is displayed.
 */

/******  72053b88-2f1a-4e9d-88b1-0f654d05e5fe  *******/
const ErrorPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  // Refined animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.25,
        delayChildren: 0.5,
        duration: 1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 40, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 140,
        damping: 18,
        mass: 0.8
      }
    }
  };

  const validRoutes = [
    { path: '/', name: 'Home' },
    { path: '/login', name: 'Login' },
    { path: '/sign-up', name: 'Sign Up' },
    { path: '/about', name: 'About' },
    { path: '/service', name: 'Service' },
    { path: '/contact-us', name: 'Contact Us' },
    { path: '/dashboard', name: 'Dashboard' },
    { path: '/admin-dashboard', name: 'Admin Dashboard' },
    { path: '/profile', name: 'Profile' },
    { path: '/add-car', name: 'Add Car' },
  ];

  const handleSearch = (e) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      return;
    }

    const query = searchQuery.toLowerCase().trim();

    const matchedRoute = validRoutes.find((route) => {
      const pathLower = route.path.toLowerCase();
      const nameLower = route.name.toLowerCase();
      return pathLower.includes(query) || nameLower.includes(query);
    });

    if (matchedRoute) {
      navigate(matchedRoute.path);
    } else {
      toast.error(`No matching page found for: "${searchQuery}"`, {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "light",
      });
    }
  };

  return (
    <div className="relative w-screen min-h-screen bg-gradient-to-tl from-gray-50 via-indigo-50 to-purple-50 overflow-hidden">
      {/* Toast Container */}
      <ToastContainer />

      {/* Premium Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-56 -left-56 w-[28rem] h-[28rem] bg-gradient-to-br from-purple-300/30 to-indigo-300/30 rounded-full mix-blend-overlay blur-3xl animate-blob" />
        <div className="absolute top-40 -right-56 w-[28rem] h-[28rem] bg-gradient-to-br from-blue-300/30 to-indigo-300/30 rounded-full mix-blend-overlay blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute bottom-32 left-1/3 w-80 h-80 bg-gradient-to-br from-purple-200/30 to-blue-200/30 rounded-full mix-blend-overlay blur-3xl animate-blob animation-delay-4000" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(79,70,229,0.1)_0,rgba(255,255,255,0)_70%)]" />
      </div>

      <motion.div
        className="relative flex flex-col items-center justify-center min-h-screen px-6 text-center z-10 max-w-4xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="relative group"
          variants={itemVariants}
        >
          <h1 className="text-[10rem] -mt-4 sm:text-[12rem] md:text-[14rem] lg:text-[16rem] font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 animate-text-glitch select-none">
            404
          </h1>
          <div className="absolute inset-0 text-[10rem] sm:text-[12rem] md:text-[14rem] lg:text-[16rem] font-black tracking-tight text-indigo-500/10 blur-md animate-glitch-2" aria-hidden="true">
            404
          </div>
          <div className="absolute -inset-4 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </motion.div>

        <motion.h2
          className="-mt-8 text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight drop-shadow-sm"
          variants={itemVariants}
        >
          Navigation Error
        </motion.h2>

        <motion.p
          className="mt-4 text-lg sm:text-xl md:text-2xl text-gray-700 leading-relaxed max-w-3xl font-light"
          variants={itemVariants}
        >
          You&apos;ve ventured into uncharted digital territory. This page seems to have slipped through the cracks of our system.
        </motion.p>

        <motion.form
          onSubmit={handleSearch}
          className="mt-10 w-full max-w-lg"
          variants={itemVariants}
        >
          <div className="relative group">
            <FontAwesomeIcon
              icon={faSearch}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600 transition-all duration-300 group-hover:scale-110"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for your destination..."
              className="w-full pl-14 pr-6 py-4 rounded-xl border-0 bg-white/95 shadow-md focus:shadow-lg focus:ring-4 focus:ring-indigo-200/50 focus:outline-none transition-all duration-300 text-gray-700 placeholder-gray-400 font-medium"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 text-white px-4 py-1.5 rounded-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 hover:bg-indigo-700"
            >
              Go
            </button>
          </div>
        </motion.form>

        <motion.div variants={itemVariants} className="mt-10">
          <Link
            to="/"
            className="group relative inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl shadow-md hover:shadow-xl transition-all duration-500 overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-3">
              <FontAwesomeIcon
                icon={faHome}
                className="group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 ease-out"
              />
              Return to Home
            </span>
            <span className="absolute inset-0 bg-gradient-to-r from-purple-700 to-indigo-700 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-out" />
            <span className="absolute inset-0 bg-white/20 scale-0 group-hover:scale-125 rounded-full transition-transform duration-300 ease-out" />
          </Link>
        </motion.div>

        <motion.div
          className="mt-8 flex flex-col sm:flex-row gap-4 sm:gap-6 text-sm md:text-base text-gray-600"
          variants={itemVariants}
        >
          <a
            href="/contact"
            className="inline-flex items-center gap-2 hover:text-indigo-600 transition-colors duration-300 group"
          >
            <FontAwesomeIcon
              icon={faEnvelope}
              className="group-hover:scale-110 transition-transform duration-300"
            />
            Contact Support
          </a>
          <span className="hidden sm:block text-gray-300">|</span>
          <p>Or explore using the navigation above</p>
        </motion.div>
      </motion.div>

      <div className="absolute bottom-0 w-full overflow-hidden">
        <svg
          className="w-full h-36 md:h-48 text-indigo-100/50"
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
        >
          <path
            d="M0,0 C360,90 780,130 1440,50 V140 H0 Z"
            fill="currentColor"
            className="animate-wave"
          />
        </svg>
      </div>
    </div>
  );
};

export default ErrorPage;