import { API_URL } from '../App.jsx';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Car, Calendar, Clock, MapPin, Phone, Mail, User,
  Gauge, ChevronDown, ChevronUp, Pencil, Trash2,
  CheckCircle2, XCircle, Timer, AlertCircle, Plus, Package,
} from 'lucide-react';
import { Button, Badge, Modal, Input, Skeleton, toast, orderStatusVariant } from './ui/index.js';
import PropTypes from 'prop-types';

const ACCESSORIES_OPTIONS = [
  'Jack','Spare Wheel','Toolkit','Emergency Reflector','Perfume','Car Charger',
  'Mud Cap Front Wheel','Mud Cap Rear Wheel','Sun Visor','External Armrest',
  'Mobile Stand','Mobile Charging Cable','Cigarette Lighter','Pillow','Car Body Cover',
  'Neck Cushion','Music System','Pendrive','CD','AUX Cable','Dashboard Accessories',
  'Tissue Paper Box','Tyre Pressure Machine','Mattress','Fire Extinguisher',
];

const STATUS_GROUPS = [
  { key: 'active',    label: 'Active',    statuses: ['Confirmed'] },
  { key: 'upcoming',  label: 'Upcoming',  statuses: ['Pending'] },
  { key: 'completed', label: 'Completed', statuses: ['Completed'] },
  { key: 'cancelled', label: 'Cancelled', statuses: ['Cancelled'] },
];

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A';
const fmtTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':');
  const d = new Date(); d.setHours(+h, +m);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const OrderCard = ({ order, onEdit, onDelete, canEdit, canDelete }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card-base overflow-hidden">
      {order.bannerImage && (
        <div className="h-36 overflow-hidden bg-theme-surface-alt">
          <img src={order.bannerImage} alt="" className="w-full h-full object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-semibold text-theme-text">{order.carName} {order.carModel}</h3>
            <p className="text-xs text-theme-text-muted mt-0.5">#{order._id.slice(-6).toUpperCase()}</p>
          </div>
          <Badge variant={orderStatusVariant(order.orderStatus)} dot size="sm">{order.orderStatus}</Badge>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-theme-text-muted mb-4">
          <span className="flex items-center gap-1"><Calendar size={12} className="text-theme-primary" />{fmtDate(order.tripStartDate)}</span>
          <span className="flex items-center gap-1"><Clock size={12} className="text-theme-primary" />{fmtTime(order.tripStartTime)} → {fmtTime(order.tripEndTime)}</span>
          <span className="flex items-center gap-1"><MapPin size={12} className="text-theme-primary" />{order.city}</span>
        </div>

        <button onClick={() => setExpanded(p => !p)} className="w-full flex items-center justify-between text-xs font-medium text-theme-primary hover:text-theme-primary-hover transition-colors py-1">
          {expanded ? 'Show less' : 'Show details'}
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
              <div className="pt-4 mt-2 border-t border-theme-border space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-theme-text-muted">
                  {[
                    [<User size={12} key="u" />,     order.clientName],
                    [<Mail size={12} key="m" />,     order.emailId],
                    [<Phone size={12} key="p" />,    order.contactNumber],
                    [<Gauge size={12} key="g" />,    `${order.kilometerReadings} km · ${order.carReadings}`],
                    [<Calendar size={12} key="e" />, `End: ${fmtDate(order.tripEndDate)}`],
                    [<Car size={12} key="c" />,      order.carRegistrationNumber],
                  ].map(([icon, val], i) => val && (
                    <div key={i} className="flex items-center gap-2"><span className="text-theme-primary shrink-0">{icon}</span><span className="truncate">{val}</span></div>
                  ))}
                </div>
                {order.accessories?.length > 0 && (
                  <div>
                    <p className="text-xs text-theme-text-muted mb-1.5">Accessories:</p>
                    <div className="flex flex-wrap gap-1">
                      {order.accessories.map(a => <span key={a} className="text-[11px] px-2 py-0.5 rounded-full bg-theme-primary/10 text-theme-primary">{a}</span>)}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {(canEdit || canDelete) && (
          <div className="flex gap-2 mt-4">
            {canEdit   && <Button size="sm" variant="secondary"    onClick={() => onEdit(order._id)}   iconLeft={<Pencil size={13} />}>Edit</Button>}
            {canDelete && <Button size="sm" variant="ghost-danger" onClick={() => onDelete(order._id)} iconLeft={<Trash2 size={13} />}>Cancel</Button>}
          </div>
        )}
      </div>
    </motion.div>
  );
};

OrderCard.propTypes = {
  order:     PropTypes.object.isRequired,
  onEdit:    PropTypes.func.isRequired,
  onDelete:  PropTypes.func.isRequired,
  canEdit:   PropTypes.bool,
  canDelete: PropTypes.bool,
};

function OrderList() {
  const [orders,    setOrders]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [editId,    setEditId]    = useState(null);
  const [editData,  setEditData]  = useState({});
  const navigate = useNavigate();
  const isAdmin = JSON.parse(localStorage.getItem('loggedInUser') || '{}')?.isAdmin;

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }
      const { data } = await axios.get(`${API_URL}/api/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/orders/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setOrders(o => o.filter(x => x._id !== id));
      toast.success('Booking cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel booking');
    }
  };

  const openEdit = (id) => {
    const o = orders.find(x => x._id === id);
    if (!o) return;
    setEditId(id);
    setEditData({
      contactNumber:      o.contactNumber || '',
      city:               o.city || '',
      leaseVehicleNumber: o.leaseVehicleNumber || '',
      tripStartDate:  o.tripStartDate ? new Date(o.tripStartDate).toISOString().split('T')[0] : '',
      tripStartTime:  o.tripStartTime || '',
      tripEndDate:    o.tripEndDate   ? new Date(o.tripEndDate).toISOString().split('T')[0]   : '',
      tripEndTime:    o.tripEndTime   || '',
      kilometerReadings: o.kilometerReadings || '',
      carReadings:    o.carReadings || '',
      accessories:    o.accessories || [],
    });
  };

  const handleUpdate = async () => {
    try {
      const { data } = await axios.put(`${API_URL}/api/orders/${editId}`, editData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setOrders(o => o.map(x => x._id === editId ? data : x));
      setEditId(null);
      toast.success('Booking updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const toggleAcc = (acc) => {
    const cur = editData.accessories || [];
    setEditData(d => ({ ...d, accessories: cur.includes(acc) ? cur.filter(a => a !== acc) : [...cur, acc] }));
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="section-container py-10">
          <Skeleton.Block className="h-10 w-48 mb-8" />
          <Skeleton.OrderGrid count={3} />
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper py-8">
      <div className="section-container">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-theme-text">My Bookings</h1>
            <p className="text-sm text-theme-text-muted mt-1">{orders.length} booking{orders.length !== 1 ? 's' : ''}</p>
          </div>
          <Button onClick={() => navigate('/dashboard')} iconLeft={<Plus size={15} />}>New Booking</Button>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-16 h-16 rounded-2xl bg-theme-surface-alt mx-auto flex items-center justify-center mb-4">
              <Car size={28} className="text-theme-text-disabled" />
            </div>
            <h3 className="text-lg font-semibold text-theme-text mb-2">No bookings yet</h3>
            <p className="text-sm text-theme-text-muted mb-6">Your booking history will appear here.</p>
            <Button onClick={() => navigate('/dashboard')}>Browse Cars</Button>
          </div>
        ) : (
          <div className="space-y-10">
            {STATUS_GROUPS.map(({ key, label, statuses }) => {
              const group = orders.filter(o => statuses.includes(o.orderStatus));
              if (!group.length) return null;
              return (
                <div key={key}>
                  <div className="flex items-center gap-3 mb-4">
                    <h2 className="text-base font-semibold text-theme-text">{label}</h2>
                    <span className="text-xs font-medium text-theme-primary bg-theme-primary/10 px-2 py-0.5 rounded-full">{group.length}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {group.map(order => (
                      <OrderCard
                        key={order._id} order={order}
                        onEdit={openEdit} onDelete={handleDelete}
                        canEdit={isAdmin || order.orderStatus === 'Pending'}
                        canDelete={isAdmin || order.orderStatus === 'Pending'}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={!!editId} onClose={() => setEditId(null)} title="Edit Booking" size="lg"
        footer={<><Button variant="secondary" onClick={() => setEditId(null)}>Cancel</Button><Button onClick={handleUpdate}>Save Changes</Button></>}
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="ec"  label="Contact"        value={editData.contactNumber}      onChange={e => setEditData(d => ({ ...d, contactNumber:      e.target.value }))} iconLeft={<Phone size={15} />} />
            <Input id="ect" label="City"           value={editData.city}              onChange={e => setEditData(d => ({ ...d, city:              e.target.value }))} iconLeft={<MapPin size={15} />} />
            <Input id="elv" label="Lease Number"   value={editData.leaseVehicleNumber} onChange={e => setEditData(d => ({ ...d, leaseVehicleNumber: e.target.value }))} iconLeft={<Car size={15} />} />
            <Input id="ekm" label="Odometer (km)"  type="number" value={editData.kilometerReadings} onChange={e => setEditData(d => ({ ...d, kilometerReadings: e.target.value }))} iconLeft={<Gauge size={15} />} />
            <Input id="efr" label="Fuel Reading"   value={editData.carReadings}       onChange={e => setEditData(d => ({ ...d, carReadings:       e.target.value }))} iconLeft={<Gauge size={15} />} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[['tripStartDate','Start Date','date'],['tripStartTime','Start Time','time'],['tripEndDate','End Date','date'],['tripEndTime','End Time','time']].map(([f, lbl, type]) => (
              <div key={f}>
                <label className="label-base">{lbl}</label>
                <input type={type} value={editData[f] || ''} onChange={e => setEditData(d => ({ ...d, [f]: e.target.value }))} className="input-base text-sm" />
              </div>
            ))}
          </div>
          <div>
            <label className="label-base flex items-center gap-1.5"><Package size={13} /> Accessories</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {ACCESSORIES_OPTIONS.map(acc => {
                const sel = editData.accessories?.includes(acc);
                return (
                  <motion.button
                    key={acc}
                    type="button"
                    onClick={() => toggleAcc(acc)}
                    whileHover={{ y: -2, scale: 1.04 }}
                    whileTap={{ scale: 0.93 }}
                    animate={{
                      background: sel ? 'linear-gradient(135deg, rgb(var(--clr-primary)), rgb(var(--clr-accent)))' : 'rgb(var(--clr-surface-alt))',
                      borderColor: sel ? 'rgb(var(--clr-primary))' : 'rgb(var(--clr-border))',
                      color: sel ? 'rgb(var(--clr-primary-fg))' : 'rgb(var(--clr-text-muted))',
                      boxShadow: sel ? '0 4px 12px rgb(var(--clr-primary)/0.35)' : 'none',
                    }}
                    transition={{ duration: 0.18 }}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold border"
                  >
                    {acc}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default OrderList;
