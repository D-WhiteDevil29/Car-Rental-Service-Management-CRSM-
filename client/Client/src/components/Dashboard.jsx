import PropTypes from 'prop-types';
import CarCard from './CarCard.jsx';

const Dashboard = ({ cars }) => {
  // console.log('Dashboard cars prop:', cars); // Debugging line

  if (!Array.isArray(cars)) {
    return <div className="p-6 text-red-500">Error: Cars data is not an array</div>;
  }

  return (
    <div className="p-2 md:p-6 bg-slate-950">
      <h1 className="text-2xl text-white font-bold mb-6">Available Cars</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cars.map((car) => (
          <CarCard key={car.number_plate} car={car} />
        ))}
      </div>
    </div>
  );
};

Dashboard.propTypes = {
  cars: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      banner_image: PropTypes.string.isRequired,
      company: PropTypes.string.isRequired,
      model: PropTypes.string.isRequired,
      year: PropTypes.number.isRequired,
      type: PropTypes.string.isRequired,
      color: PropTypes.string.isRequired,
      price_per_day: PropTypes.number.isRequired,
      number_plate: PropTypes.string.isRequired,
      images: PropTypes.arrayOf(PropTypes.string).isRequired,
    })
  ).isRequired,
};

export default Dashboard;
