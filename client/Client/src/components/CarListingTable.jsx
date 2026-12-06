import PropTypes from 'prop-types';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const CarListingTable = ({ cars }) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
  const [filterAvailable, setFilterAvailable] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = useNavigate();

  const defaultImage =
    'data:image/jpeg;base64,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';

  // Debug cars prop to verify availability
  // console.log('Cars in CarListingTable:', cars);

  // Sorting function
  const sortedCars = [...cars].sort((a, b) => {
    if (!sortConfig.key) return 0;
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];
    if (typeof aValue === 'string') {
      return sortConfig.direction === 'ascending'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    return sortConfig.direction === 'ascending' ? aValue - bValue : bValue - aValue;
  });

  // Filtering and searching
  const filteredCars = sortedCars.filter((car) =>
    (filterAvailable ? car.available : true) &&
    (car.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.number_plate.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const requestSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'ascending' ? 'descending' : 'ascending',
    });
  };

  return (
    <div className="container mx-auto px-0 py-6">
      {/* Filters and Search */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-indigo-50 to-purple-50 p-2 rounded-lg">
        <h2 className="text-2xl font-bold text-indigo-800">Car Listings</h2>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search by company, model, or plate..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 px-4 py-2 rounded-md border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 text-indigo-900 placeholder-indigo-400"
          />
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={filterAvailable}
              onChange={() => setFilterAvailable(!filterAvailable)}
              className="form-checkbox h-5 w-5 text-indigo-500"
            />
            <span className="text-indigo-700">Show only available</span>
          </label>
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto shadow-lg rounded-lg">
        <table className="w-full text-sm text-left text-indigo-700 table-auto min-w-[800px]">
          <thead className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white uppercase">
            <tr>
              {[
                { label: 'Image', key: null },
                { label: 'Company', key: 'company' },
                { label: 'Model', key: 'model' },
                { label: 'Year', key: 'year' },
                { label: 'Color', key: 'color' },
                { label: 'Plate', key: 'number_plate' },
                { label: 'Price/Day', key: 'price_per_day' },
                { label: 'Type', key: 'type' },
                { label: 'Available', key: 'available' },
              ].map((header) => (
                <th
                  key={header.label}
                  className="px-3 py-3 cursor-pointer hover:bg-indigo-600 transition-colors duration-200 whitespace-nowrap"
                  onClick={() => header.key && requestSort(header.key)}
                >
                  <div className="flex items-center justify-center">
                    {header.label}
                    {header.key && sortConfig.key === header.key && (
                      <span className="ml-2">{sortConfig.direction === 'ascending' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredCars.length > 0 ? (
              filteredCars.map((car, index) => (
                <tr
                  key={car._id || index}
                  className="bg-white border-b hover:bg-indigo-50 transition-colors duration-150"
                >
                  <td className="px-3 py-3">
                    <img
                      src={car.images?.[0] || defaultImage}
                      alt={`${car.company} ${car.model}`}
                      onError={(e) => (e.target.src = defaultImage)}
                      className="w-16 h-10 object-cover rounded-lg border border-indigo-100 shadow-sm hover:scale-105 transition-transform duration-200 cursor-pointer"
                      onClick={() => navigate(`/dashboard/${car._id}`)}
                    />
                  </td>
                  <td
                    className="px-3 py-3 cursor-pointer font-medium"
                    onClick={() => navigate(`/dashboard/${car._id}`)}
                  >
                    {car.company}
                  </td>
                  <td
                    className="px-3 py-3 cursor-pointer hover:text-indigo-900"
                    onClick={() => navigate(`/dashboard/${car._id}`)}
                  >
                    {car.model}
                  </td>
                  <td className="px-3 py-3">{car.year}</td>
                  <td className="px-3 py-3">
                    <span
                      className="inline-block w-4 h-4 rounded-full mr-2"
                      style={{ backgroundColor: car.color.toLowerCase() }}
                    ></span>
                    <span className="hidden sm:inline">{car.color}</span>
                  </td>
                  <td className="px-3 py-3">{car.number_plate}</td>
                  <td className="px-3 py-3">
                    <span className="text-indigo-600 font-semibold">${car.price_per_day.toFixed(2)}</span>
                  </td>
                  <td className="px-3 py-3">{car.type}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        car.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {car.available ? 'Available' : 'Booked'}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="px-3 py-6 text-center text-indigo-600 font-medium">
                  No cars available matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

CarListingTable.propTypes = {
  cars: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      images: PropTypes.arrayOf(PropTypes.string),
      company: PropTypes.string.isRequired,
      model: PropTypes.string.isRequired,
      year: PropTypes.number.isRequired,
      color: PropTypes.string.isRequired,
      number_plate: PropTypes.string.isRequired,
      price_per_day: PropTypes.number.isRequired,
      type: PropTypes.string.isRequired,
      available: PropTypes.bool.isRequired,
    })
  ).isRequired,
};

export default CarListingTable;