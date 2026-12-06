import PropTypes from 'prop-types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCar } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import '../assets/styles/carCard.css';

const CarCard = ({ car }) => {
  const {
    _id,
    banner_image,
    company,
    model,
    year,
    type,
    color,
    price_per_day,
    number_plate,
  } = car;

  return (
    <div className="relative bg-three-shades p-6 rounded-3xl shadow-lg transform transition duration-500 hover:scale-105 hover:shadow-xl">
      {/* Render banner image if it exists */}
      {banner_image && (
        <img
          src={banner_image}
          alt={`${company} ${model}`}
          className="w-full h-48 object-cover rounded-3xl hover:scale-110 transform transition duration-500"
        />
      )}
      <div className="p-4 md:p-0 xl:p-4">
        <h2 className="text-2xl mt-2 font-bold text-gray-900">{`${company} ${model}`}</h2>
        <div className="flex flex-row my-4 justify-between items-center bg-gradient-to-br from-gray-400 via-gray-700 to-gray-950 rounded-xl p-5 shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:scale-105 hover:bg-gray-700">
          <div className="space-y-2">
            <p className="text-white text-2xl font-bold tracking-wide">{year}</p>
            <p className="text-gray-300 text-sm uppercase tracking-widest">{type}</p>
          </div>
          <div className="text-right space-y-2">
            <p className="text-white text-xl font-semibold">{color}</p>
            <p className="text-gray-300 text-sm font-medium bg-gray-600 rounded-full px-3 py-1 md:px-1 md:py-1 xl:px-3 xl:py-2 inline-block">{number_plate}</p>
          </div>
        </div>

        <div className="mt-4 flex justify-between md:gap-2 items-center w-full">
          <p className="relative inline-block text-3xl md:text-xl xl:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-yellow-600 animate-gradient">
            ₹{price_per_day}
            <span className="text-xl lg:text-xl font-semibold text-yellow-300 absolute -bottom-4 right-0 transform translate-x-1/2">
              /day
            </span>
            <span className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-yellow-800 opacity-20 rounded-lg blur-md animate-pulse-slow"></span>
          </p>

          <Link
            to={`/dashboard/${_id}`}
            className="relative bg-blue-500 text-white md:text-sm py-2 px-4 md:py-1 md:px-1 xl:py-3 xl:px-6 rounded-full shadow-md overflow-hidden neon-button"
          >
            <span className="relative z-10 flex items-center">
              <FontAwesomeIcon icon={faCar} className="mr-2 md:mr-1" />
              Rent Now
            </span>
            <span className="absolute inset-0 wiper"></span>
          </Link>
        </div>
      </div>
    </div>
  );
};

CarCard.propTypes = {
  car: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    banner_image: PropTypes.string, // `banner_image` is not required, so it's optional
    company: PropTypes.string.isRequired,
    model: PropTypes.string.isRequired,
    year: PropTypes.number.isRequired,
    type: PropTypes.string.isRequired,
    color: PropTypes.string.isRequired,
    price_per_day: PropTypes.number.isRequired,
    number_plate: PropTypes.string.isRequired,
    images: PropTypes.arrayOf(PropTypes.string), // `images` can be an optional array
  }).isRequired,
};

export default CarCard;
