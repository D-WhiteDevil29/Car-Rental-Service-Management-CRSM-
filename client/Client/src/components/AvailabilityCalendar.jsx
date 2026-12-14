import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PropTypes from 'prop-types';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS   = ['Su','Mo','Tu','We','Th','Fr','Sa'];

const AvailabilityCalendar = ({ bookings = [] }) => {
  const today = useMemo(() => { const d = new Date(); d.setHours(0,0,0,0); return d; }, []);
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const prevMonth = () => { if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setYear(y => y + 1); setMonth(0);  } else setMonth(m => m + 1); };

  const isBooked = d => bookings.some(b => {
    const s = new Date(b.tripStartDate); s.setHours(0,0,0,0);
    const e = new Date(b.tripEndDate);   e.setHours(0,0,0,0);
    return d >= s && d <= e;
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay    = new Date(year, month, 1).getDay();
  const isToday     = d => d.getTime() === today.getTime();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const bookedCount     = cells.filter(d => d && isBooked(d)).length;
  const availableCount  = cells.filter(d => d && !isBooked(d) && d >= today).length;

  return (
    <div className="bg-theme-surface border border-theme-border rounded-3xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-theme-border">
        <div>
          <h3 className="text-sm font-bold text-theme-text">Availability</h3>
          <div className="flex gap-3 mt-1">
            <span className="flex items-center gap-1 text-[10px] text-theme-text-muted">
              <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: 'rgb(var(--clr-error)/0.5)' }} />
              {bookedCount} booked
            </span>
            <span className="flex items-center gap-1 text-[10px] text-theme-text-muted">
              <span className="w-2.5 h-2.5 rounded-sm bg-theme-success/40 inline-block" />
              {availableCount} available
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth}
            className="w-8 h-8 rounded-xl bg-theme-surface-alt border border-theme-border flex items-center justify-center hover:border-theme-primary/50 transition-all">
            <ChevronLeft size={15} className="text-theme-text-muted" />
          </button>
          <span className="text-sm font-bold text-theme-text min-w-[130px] text-center">
            {MONTHS[month]} {year}
          </span>
          <button onClick={nextMonth}
            className="w-8 h-8 rounded-xl bg-theme-surface-alt border border-theme-border flex items-center justify-center hover:border-theme-primary/50 transition-all">
            <ChevronRight size={15} className="text-theme-text-muted" />
          </button>
        </div>
      </div>

      <div className="p-5">
        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {DAYS.map(d => (
            <div key={d} className="text-center text-[11px] font-bold text-theme-text-disabled py-1">{d}</div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((date, i) => {
            if (!date) return <div key={`e-${i}`} />;
            const booked = isBooked(date);
            const past   = date < today;
            const tod    = isToday(date);

            return (
              <div
                key={i}
                className={[
                  'relative h-9 w-full rounded-xl flex items-center justify-center text-sm font-medium transition-all',
                  booked
                    ? 'line-through'
                    : past
                      ? 'opacity-30'
                      : tod
                        ? 'ring-2 font-black'
                        : 'hover:bg-theme-surface-alt',
                ].join(' ')}
                style={
                  booked ? {
                    background: 'rgb(var(--clr-error)/0.15)',
                    color: 'rgb(var(--clr-error)/0.7)',
                  } : tod ? {
                    ringColor: 'rgb(var(--clr-primary))',
                    color: 'rgb(var(--clr-primary))',
                  } : {}
                }
                title={booked ? 'Date is booked' : ''}
              >
                {date.getDate()}
                {tod && !booked && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                    style={{ background: 'rgb(var(--clr-primary))' }} />
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-5 mt-4 pt-4 border-t border-theme-border">
          {[
            { color: 'rgb(var(--clr-error)/0.4)',  label: 'Booked — unavailable' },
            { color: 'rgb(var(--clr-primary))',    label: 'Today' },
            { color: 'transparent',                label: 'Available to book', border: true },
          ].map(({ color, label, border }) => (
            <span key={label} className="flex items-center gap-1.5 text-[10px] text-theme-text-muted">
              <span className="w-3 h-3 rounded inline-block shrink-0"
                style={border
                  ? { border: '1px solid rgb(var(--clr-border))', background: 'transparent' }
                  : { background: color }} />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

AvailabilityCalendar.propTypes = {
  bookings: PropTypes.arrayOf(PropTypes.shape({
    tripStartDate: PropTypes.string,
    tripEndDate:   PropTypes.string,
  })),
};

export default AvailabilityCalendar;
