import { API_URL } from '../App.jsx';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { storage } from '../components/FirebaseConfig.js';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  Car, IndianRupee, Calendar, Palette, Hash, Upload,
  X, Image as ImageIcon, CheckCircle2, Pencil, ArrowLeft,
} from 'lucide-react';
import { Button, Skeleton, toast } from './ui/index.js';

const CAR_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Convertible', 'MPV', 'Pickup', 'Other'];

const FIELDS = [
  { name: 'company',       label: 'Brand / Company',   icon: Car,         type: 'text',   placeholder: 'e.g. Toyota' },
  { name: 'model',         label: 'Model',             icon: Car,         type: 'text',   placeholder: 'e.g. Fortuner' },
  { name: 'year',          label: 'Year',              icon: Calendar,    type: 'number', placeholder: 'e.g. 2024' },
  { name: 'color',         label: 'Color',             icon: Palette,     type: 'text',   placeholder: 'e.g. Pearl White' },
  { name: 'price_per_day', label: 'Price per Day (₹)', icon: IndianRupee, type: 'number', placeholder: 'e.g. 2500' },
  { name: 'number_plate',  label: 'Registration No.',  icon: Hash,        type: 'text',   placeholder: 'e.g. MH12AB1234' },
];

const UpdateCar = () => {
  const { carId }  = useParams();
  const navigate   = useNavigate();

  const [data,          setData]          = useState({ company: '', model: '', year: '', type: 'SUV', color: '', price_per_day: '', number_plate: '' });
  const [bannerImage,   setBannerImage]   = useState(null);
  const [bannerPreview, setBannerPreview] = useState('');
  const [existingImages,setExistingImages]= useState([]);
  const [newImages,     setNewImages]     = useState([]);
  const [newPreviews,   setNewPreviews]   = useState([]);
  const [updateBanner,  setUpdateBanner]  = useState(false);
  const [replaceImages, setReplaceImages] = useState(false);
  const [fetchLoading,  setFetchLoading]  = useState(true);
  const [loading,       setLoading]       = useState(false);
  const [submitted,     setSubmitted]     = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res  = await fetch(`${API_URL}/admin/cars/${carId}`);
        const { car } = await res.json();
        setData({
          company:       car.company       || '',
          model:         car.model         || '',
          year:          car.year          || '',
          type:          car.type          || 'SUV',
          color:         car.color         || '',
          price_per_day: car.price_per_day || '',
          number_plate:  car.number_plate  || '',
        });
        setBannerPreview(car.banner_image || '');
        setExistingImages(car.images || []);
      } catch { toast.error('Failed to load car data'); }
      finally  { setFetchLoading(false); }
    })();
  }, [carId]);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      let bannerUrl = bannerPreview;
      if (updateBanner && bannerImage) {
        const r = ref(storage, `cars/${Date.now()}_${bannerImage.name}`);
        await uploadBytes(r, bannerImage);
        bannerUrl = await getDownloadURL(r);
      }
      let imgUrls = existingImages;
      if (replaceImages && newImages.length) {
        imgUrls = [];
        for (const img of newImages) {
          const r = ref(storage, `cars/${Date.now()}_${img.name}`);
          await uploadBytes(r, img);
          imgUrls.push(await getDownloadURL(r));
        }
      }
      const res = await fetch(`${API_URL}/admin/update-car/${carId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, banner_image_url: bannerUrl, images_urls: imgUrls }),
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Update failed');
      setSubmitted(true);
      toast.success('Vehicle updated!');
      setTimeout(() => navigate('/admin-dashboard'), 1200);
    } catch (err) { toast.error(err.message); }
    finally       { setLoading(false); }
  };

  if (fetchLoading) {
    return (
      <div className="page-wrapper">
        <div className="section-container max-w-3xl py-10 space-y-5">
          <Skeleton.Block className="h-10 w-64" />
          <Skeleton.Block className="h-96 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="page-wrapper flex items-center justify-center min-h-screen">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }} className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 bg-theme-success/20 rounded-full blur-2xl animate-pulse-slow" />
            <div className="relative w-24 h-24 rounded-3xl bg-theme-success/15 border border-theme-success/30 flex items-center justify-center">
              <CheckCircle2 size={40} className="text-theme-success" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-theme-text">Vehicle Updated!</h2>
          <p className="text-sm text-theme-text-muted mt-2">Redirecting…</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="page-wrapper py-8">
      <div className="section-container max-w-3xl">

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-theme-text-muted hover:text-theme-text transition-colors mb-4 group">
            <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" /> Back
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-theme-accent to-theme-primary flex items-center justify-center">
              <Pencil size={18} className="text-theme-primary-fg" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-theme-text tracking-tight">Edit Vehicle</h1>
              <p className="text-sm text-theme-text-muted">{data.company} {data.model}</p>
            </div>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Vehicle details */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
            className="bg-theme-surface border border-theme-border rounded-3xl overflow-hidden">
            <div className="px-6 py-4 border-b border-theme-border flex items-center gap-3"
              style={{ background: 'linear-gradient(to right, rgb(var(--clr-primary)/0.06), transparent)' }}>
              <Car size={18} className="text-theme-primary" />
              <h2 className="text-sm font-bold text-theme-text">Vehicle Details</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {FIELDS.map(({ name, label, icon: Icon, type, placeholder }) => (
                  <AnimatedField
                    key={name}
                    label={label}
                    icon={<Icon size={15} />}
                    type={type}
                    name={name}
                    value={data[name]}
                    onChange={e => setData(p => ({ ...p, [e.target.name]: e.target.value }))}
                    placeholder={placeholder}
                  />
                ))}
                <div>
                  <label className="label-base">Vehicle Type</label>
                  <select name="type" value={data.type} onChange={e => setData(p => ({ ...p, type: e.target.value }))} className="input-base text-sm">
                    {CAR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Images */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-theme-surface border border-theme-border rounded-3xl overflow-hidden">
            <div className="px-6 py-4 border-b border-theme-border flex items-center gap-3"
              style={{ background: 'linear-gradient(to right, rgb(var(--clr-accent)/0.06), transparent)' }}>
              <ImageIcon size={18} className="text-theme-accent" />
              <h2 className="text-sm font-bold text-theme-text">Images</h2>
            </div>
            <div className="p-6 space-y-6">

              {/* Banner */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label-base !mb-0">Banner Image</label>
                  <label className="flex items-center gap-2 text-xs text-theme-text-muted cursor-pointer">
                    <input type="checkbox" checked={updateBanner} onChange={e => setUpdateBanner(e.target.checked)} className="accent-theme-primary" />
                    Replace banner
                  </label>
                </div>
                {bannerPreview ? (
                  <div className="relative h-40 rounded-2xl overflow-hidden bg-theme-surface-alt border border-theme-border">
                    <img src={bannerPreview} alt="" className="w-full h-full object-contain p-4" onError={e => e.target.style.display='none'} />
                  </div>
                ) : (
                  <div className="h-24 rounded-2xl bg-theme-surface-alt border border-dashed border-theme-border flex items-center justify-center text-xs text-theme-text-muted">
                    No banner image
                  </div>
                )}
                {updateBanner && (
                  <label className="mt-3 flex items-center gap-2 text-sm text-theme-primary cursor-pointer hover:text-theme-primary-hover transition-colors">
                    <input type="file" accept="image/*" onChange={e => { const f = e.target.files[0]; if (f) { setBannerImage(f); setBannerPreview(URL.createObjectURL(f)); } }} className="sr-only" />
                    <Upload size={15} /> Choose new banner
                  </label>
                )}
              </div>

              {/* Additional images */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label-base !mb-0">Additional Images ({existingImages.length})</label>
                  <label className="flex items-center gap-2 text-xs text-theme-text-muted cursor-pointer">
                    <input type="checkbox" checked={replaceImages} onChange={e => setReplaceImages(e.target.checked)} className="accent-theme-primary" />
                    Replace all
                  </label>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {existingImages.map((src, i) => (
                    <div key={i} className="aspect-square rounded-xl overflow-hidden bg-theme-surface-alt border border-theme-border">
                      <img src={src} alt="" className="w-full h-full object-cover" onError={e => e.target.style.display='none'} />
                    </div>
                  ))}
                </div>
                {replaceImages && (
                  <label className="mt-3 flex items-center gap-2 text-sm text-theme-primary cursor-pointer hover:text-theme-primary-hover transition-colors">
                    <input type="file" accept="image/*" multiple onChange={e => { const files = Array.from(e.target.files); setNewImages(files); setNewPreviews(files.map(f => URL.createObjectURL(f))); }} className="sr-only" />
                    <Upload size={15} /> Choose new images
                    {newImages.length > 0 && <span className="text-xs text-theme-text-muted ml-1">({newImages.length} selected)</span>}
                  </label>
                )}
              </div>
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="flex gap-3 justify-end">
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" loading={loading} size="lg">Save Changes</Button>
          </motion.div>
        </form>
      </div>
    </div>
  );
};

const AnimatedField = ({ label, icon, type, name, value, onChange, placeholder }) => {
  const [focused, setFocused] = useState(false);
  return (
    <motion.div
      whileHover={{ y: -1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
    >
      <label className="label-base">{label}</label>
      <div className="relative">
        <motion.span
          className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          animate={{ color: focused ? 'rgb(var(--clr-primary))' : 'rgb(var(--clr-text-disabled))' }}
          transition={{ duration: 0.18 }}
        >
          {icon}
        </motion.span>
        <motion.input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          required
          animate={{
            borderColor: focused ? 'rgb(var(--clr-ring))' : 'rgb(var(--clr-border))',
            boxShadow:   focused ? '0 0 0 3px rgb(var(--clr-ring)/0.14)' : 'none',
          }}
          transition={{ duration: 0.18 }}
          className="w-full pl-10 pr-4 py-3 text-sm bg-theme-surface-alt text-theme-text rounded-xl border outline-none placeholder:text-theme-text-disabled"
        />
      </div>
    </motion.div>
  );
};

import PropTypes from 'prop-types';
AnimatedField.propTypes = {
  label: PropTypes.string, icon: PropTypes.node, type: PropTypes.string,
  name: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func, placeholder: PropTypes.string,
};

export default UpdateCar;
