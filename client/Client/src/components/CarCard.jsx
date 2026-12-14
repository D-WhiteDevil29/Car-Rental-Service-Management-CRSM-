import { Link }        from 'react-router-dom';
import { motion }      from 'framer-motion';
import {
  Calendar, Car, Palette, IndianRupee, Gauge, ArrowUpRight,
} from 'lucide-react';
import PropTypes from 'prop-types';
import '../assets/styles/carCard.css';

const CarCard = ({ car }) => {
  const { _id, banner_image, company, model, year, type, color, price_per_day, available, number_plate } = car;

  return (
    <motion.article
      whileHover={{ y: -8, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="group relative flex flex-col rounded-3xl overflow-hidden bg-theme-surface border border-theme-border shadow-card hover:border-theme-primary/40 hover:shadow-card-hover transition-all duration-300"
    >
      {/* ── Image area ───────────────────────────────────────────── */}
      <div className="relative h-52 overflow-hidden bg-gradient-to-br from-theme-surface to-theme-surface-alt">
        {banner_image ? (
          <img
            src={banner_image}
            alt={`${company} ${model}`}
            loading="lazy"
            onError={e => { e.target.style.display = 'none'; }}
            className="absolute inset-0 w-full h-full object-contain p-6 group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Car size={48} className="text-theme-border" />
          </div>
        )}

        {/* Gradient overlay at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-theme-surface/80 to-transparent pointer-events-none" />

        {/* Availability pill */}
        <div className="absolute top-4 left-4">
          <span className={[
            'inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border',
            available
              ? 'bg-theme-success/15 text-theme-success border-theme-success/25'
              : 'bg-theme-error/15 text-theme-error border-theme-error/25',
          ].join(' ')}>
            <span className={`w-1.5 h-1.5 rounded-full ${available ? 'bg-theme-success animate-pulse' : 'bg-theme-error'}`} />
            {available ? 'Available' : 'Booked'}
          </span>
        </div>

        {/* Type tag */}
        {type && (
          <div className="absolute top-4 right-4">
            <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-xl bg-black/30 text-white backdrop-blur-sm border border-white/10">
              {type}
            </span>
          </div>
        )}

        {/* Price badge on image */}
        <div className="absolute bottom-3 right-4 flex items-baseline gap-0.5">
          <IndianRupee size={14} className="text-theme-primary mb-0.5" />
          <span className="text-2xl font-black text-theme-primary leading-none">{price_per_day?.toLocaleString()}</span>
          <span className="text-xs text-theme-text-muted ml-0.5">/day</span>
        </div>
      </div>

      {/* ── Card body ────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 p-5">

        {/* Car name */}
        <div className="mb-3">
          <h2 className="text-lg font-black text-theme-text tracking-tight leading-tight">
            {company}
          </h2>
          <p className="text-sm text-theme-text-muted font-medium">{model}</p>
        </div>

        {/* Specs row */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mb-4">
          {year && (
            <span className="flex items-center gap-1 text-xs text-theme-text-muted">
              <Calendar size={11} className="text-theme-primary" />
              {year}
            </span>
          )}
          {color && (
            <span className="flex items-center gap-1 text-xs text-theme-text-muted">
              <Palette size={11} className="text-theme-primary" />
              {color}
            </span>
          )}
          {number_plate && (
            <span className="flex items-center gap-1 text-xs text-theme-text-muted font-mono">
              <Gauge size={11} className="text-theme-primary" />
              {number_plate}
            </span>
          )}
        </div>

        {/* CTA */}
        <div className="mt-auto">
          <Link
            to={`/dashboard/${_id}`}
            className="group/btn relative w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl text-sm font-bold overflow-hidden transition-all duration-200"
            style={{
              background: available
                ? 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))'
                : 'rgb(var(--clr-surface-alt))',
              color: available ? 'rgb(var(--clr-primary-fg))' : 'rgb(var(--clr-text-disabled))',
            }}
          >
            {available ? (
              <>
                <span>Rent Now</span>
                <ArrowUpRight size={15} className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                {/* Shine sweep */}
                <span className="absolute inset-0 wiper opacity-0 group-hover/btn:opacity-100" />
              </>
            ) : (
              <span>Currently Unavailable</span>
            )}
          </Link>
        </div>
      </div>
    </motion.article>
  );
};

CarCard.propTypes = {
  car: PropTypes.shape({
    _id:           PropTypes.string.isRequired,
    banner_image:  PropTypes.string,
    company:       PropTypes.string.isRequired,
    model:         PropTypes.string.isRequired,
    year:          PropTypes.number,
    type:          PropTypes.string,
    color:         PropTypes.string,
    price_per_day: PropTypes.number.isRequired,
    available:     PropTypes.bool,
    number_plate:  PropTypes.string,
  }).isRequired,
};

export default CarCard;
