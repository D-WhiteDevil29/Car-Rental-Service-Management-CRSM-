import { motion } from 'framer-motion';
import { Car } from 'lucide-react';
import PropTypes from 'prop-types';
import CarCard from './CarCard.jsx';

const containerVariants = {
  hidden:  {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 28 } },
};

const Dashboard = ({ cars }) => {
  if (!Array.isArray(cars)) {
    return (
      <div className="p-6 text-theme-error text-sm">
        Failed to load cars data.
      </div>
    );
  }

  if (cars.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-theme-surface-alt flex items-center justify-center mb-4">
          <Car size={28} className="text-theme-text-disabled" />
        </div>
        <h3 className="text-lg font-semibold text-theme-text mb-2">No cars found</h3>
        <p className="text-sm text-theme-text-muted max-w-xs">
          Try adjusting your search or filters to find available vehicles.
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-theme-bg min-h-full theme-transition">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-theme-text">Available Cars</h1>
          <p className="text-sm text-theme-text-muted mt-0.5">
            {cars.length} {cars.length === 1 ? 'vehicle' : 'vehicles'} ready to book
          </p>
        </div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
      >
        {cars.map((car) => (
          <motion.div key={car.number_plate} variants={itemVariants}>
            <CarCard car={car} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

Dashboard.propTypes = {
  cars: PropTypes.arrayOf(
    PropTypes.shape({
      _id:           PropTypes.string.isRequired,
      banner_image:  PropTypes.string,
      company:       PropTypes.string.isRequired,
      model:         PropTypes.string.isRequired,
      year:          PropTypes.number.isRequired,
      type:          PropTypes.string,
      color:         PropTypes.string,
      price_per_day: PropTypes.number.isRequired,
      number_plate:  PropTypes.string.isRequired,
    })
  ).isRequired,
};

export default Dashboard;
