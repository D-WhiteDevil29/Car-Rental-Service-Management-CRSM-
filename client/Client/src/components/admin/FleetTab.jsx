import { useState } from 'react';
import { Link }     from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Pencil, Trash2, Car, Calendar, Palette,
  IndianRupee, Search, Grid3x3, List, Filter,
} from 'lucide-react';
import PropTypes from 'prop-types';
import { Badge, Button } from '../ui/index.js';

const FleetTab = ({ cars, onDelete, onRefresh }) => {
  const [search,  setSearch]  = useState('');
  const [filter,  setFilter]  = useState('all');
  const [view,    setView]    = useState('grid');
  const [deleting, setDeleting] = useState(null);

  const FILTERS = [
    { key: 'all',       label: 'All',       count: cars.length },
    { key: 'available', label: 'Available', count: cars.filter(c => c.available).length },
    { key: 'booked',    label: 'Booked',    count: cars.filter(c => !c.available).length },
  ];

  const filtered = cars.filter(c => {
    const matchSearch = !search || `${c.company} ${c.model}`.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'available' ? c.available : !c.available);
    return matchSearch && matchFilter;
  });

  const handleDelete = async (id) => {
    setDeleting(id);
    await onDelete(id);
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-theme-text">Fleet Management</h2>
          <p className="text-xs text-theme-text-muted mt-0.5">{cars.length} vehicles registered</p>
        </div>
        <div className="sm:ml-auto flex gap-2">
          <Link to="/add-car">
            <Button size="sm" iconLeft={<Plus size={15} />}>Add Vehicle</Button>
          </Link>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-theme-text-disabled pointer-events-none" />
          <input
            placeholder="Search brand or model…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-base pl-9 h-9 text-sm"
          />
        </div>
        <div className="flex gap-2">
          {FILTERS.map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={[
                'px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-150',
                filter === key
                  ? 'bg-theme-primary text-theme-primary-fg border-theme-primary'
                  : 'bg-theme-surface text-theme-text-muted border-theme-border hover:border-theme-primary/40',
              ].join(' ')}
            >
              {label} <span className="opacity-60 ml-1">({count})</span>
            </button>
          ))}
        </div>
        <div className="flex border border-theme-border rounded-xl overflow-hidden">
          {[{ icon: Grid3x3, val: 'grid' }, { icon: List, val: 'list' }].map(({ icon: Icon, val }) => (
            <button
              key={val}
              onClick={() => setView(val)}
              className={`px-3 py-2 transition-colors ${view === val ? 'bg-theme-primary text-white' : 'text-theme-text-muted hover:text-theme-text'}`}
            >
              <Icon size={15} />
            </button>
          ))}
        </div>
      </div>

      {/* Grid view */}
      {view === 'grid' ? (
        filtered.length === 0 ? (
          <div className="text-center py-16">
            <Car size={36} className="mx-auto text-theme-text-disabled mb-3" />
            <p className="text-sm text-theme-text-muted">No vehicles match your filters.</p>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            <AnimatePresence>
              {filtered.map((car, i) => (
                <motion.div
                  key={car._id}
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 12 }}
                  animate={{ opacity: 1, scale: 1,    y:  0 }}
                  exit={{   opacity: 0, scale: 0.95         }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="card-base rounded-2xl overflow-hidden group hover:border-theme-primary/30 hover:shadow-card-hover transition-all duration-300"
                >
                  <div className="relative h-44 bg-gradient-to-br from-theme-surface to-theme-surface-alt overflow-hidden">
                    {car.banner_image ? (
                      <img
                        src={car.banner_image}
                        alt={`${car.company} ${car.model}`}
                        className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500"
                        onError={e => { e.target.style.display = 'none'; }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Car size={40} className="text-theme-text-disabled" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <Badge variant={car.available ? 'success' : 'error'} dot pulseDot={car.available} size="sm">
                        {car.available ? 'Available' : 'Booked'}
                      </Badge>
                    </div>
                    {car.type && (
                      <div className="absolute top-3 right-3">
                        <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-black/40 text-white backdrop-blur-sm">
                          {car.type}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="font-bold text-theme-text">{car.company} <span className="font-normal text-theme-text-muted">{car.model}</span></h3>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-theme-text-muted">
                      {car.year && <span className="flex items-center gap-1"><Calendar size={11} />{car.year}</span>}
                      {car.color && <span className="flex items-center gap-1"><Palette size={11} />{car.color}</span>}
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-baseline gap-0.5">
                        <IndianRupee size={13} className="text-theme-primary" />
                        <span className="text-lg font-black text-theme-primary">{car.price_per_day?.toLocaleString()}</span>
                        <span className="text-xs text-theme-text-disabled">/day</span>
                      </div>
                      <div className="flex gap-1.5">
                        <Link to={`/update-car/${car._id}`}>
                          <Button size="xs" variant="secondary" iconLeft={<Pencil size={12} />}>Edit</Button>
                        </Link>
                        <Button
                          size="xs"
                          variant="ghost-danger"
                          loading={deleting === car._id}
                          onClick={() => handleDelete(car._id)}
                          iconLeft={<Trash2 size={12} />}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )
      ) : (
        /* List view */
        <div className="card-base rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-theme-border">
                  {['Vehicle', 'Type', 'Year', 'Plate', 'Price/Day', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-theme-text-muted uppercase tracking-wide py-3 px-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border">
                {filtered.map((car, i) => (
                  <motion.tr key={car._id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="hover:bg-theme-surface-alt transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-8 rounded-lg bg-theme-surface-alt overflow-hidden shrink-0">
                          {car.banner_image && <img src={car.banner_image} alt="" className="w-full h-full object-contain" onError={e => e.target.style.display='none'} />}
                        </div>
                        <span className="font-semibold text-theme-text">{car.company} {car.model}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-theme-text-muted">{car.type}</td>
                    <td className="py-3 px-4 text-theme-text-muted">{car.year}</td>
                    <td className="py-3 px-4 font-mono text-xs text-theme-text-muted">{car.number_plate}</td>
                    <td className="py-3 px-4 font-bold text-theme-primary">₹{car.price_per_day?.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <Badge variant={car.available ? 'success' : 'error'} dot size="sm">
                        {car.available ? 'Available' : 'Booked'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1.5">
                        <Link to={`/update-car/${car._id}`}><Button size="xs" variant="secondary" iconLeft={<Pencil size={11} />}>Edit</Button></Link>
                        <Button size="xs" variant="ghost-danger" loading={deleting === car._id} onClick={() => handleDelete(car._id)} iconLeft={<Trash2 size={11} />}>Remove</Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

FleetTab.propTypes = {
  cars:     PropTypes.array.isRequired,
  onDelete: PropTypes.func.isRequired,
  onRefresh: PropTypes.func,
};

export default FleetTab;
