import { API_URL } from '../App.jsx';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { storage } from '../components/FirebaseConfig.js';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  Car, IndianRupee, Calendar, Palette, Hash, Upload,
  X, Image as ImageIcon, CheckCircle2, Sparkles,
} from 'lucide-react';
import { Button, Input, toast } from './ui/index.js';

const CAR_TYPES = ['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Convertible', 'MPV', 'Pickup', 'Other'];

const FIELDS = [
  { name: 'company',       label: 'Brand / Company',    icon: Car,           type: 'text',   placeholder: 'e.g. Toyota', required: true },
  { name: 'model',         label: 'Model',              icon: Car,           type: 'text',   placeholder: 'e.g. Fortuner', required: true },
  { name: 'year',          label: 'Year',               icon: Calendar,      type: 'number', placeholder: 'e.g. 2024', required: true },
  { name: 'color',         label: 'Color',              icon: Palette,       type: 'text',   placeholder: 'e.g. Pearl White' },
  { name: 'price_per_day', label: 'Price per Day (₹)',  icon: IndianRupee,   type: 'number', placeholder: 'e.g. 2500', required: true },
  { name: 'number_plate',  label: 'Registration No.',   icon: Hash,          type: 'text',   placeholder: 'e.g. MH12AB1234', required: true },
];

const CarForm = () => {
  const navigate = useNavigate();
  const [data,            setData]            = useState({ company: '', model: '', year: '', type: 'SUV', color: '', price_per_day: '', number_plate: '' });
  const [bannerImage,     setBannerImage]     = useState(null);
  const [bannerPreview,   setBannerPreview]   = useState('');
  const [images,          setImages]          = useState([]);
  const [imagePreviews,   setImagePreviews]   = useState([]);
  const [loading,         setLoading]         = useState(false);
  const [submitted,       setSubmitted]       = useState(false);

  const handleChange = e => setData(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleBanner = e => {
    const f = e.target.files[0];
    if (!f) return;
    setBannerImage(f);
    setBannerPreview(URL.createObjectURL(f));
  };

  const handleImages = e => {
    const files = Array.from(e.target.files);
    setImages(files);
    setImagePreviews(files.map(f => URL.createObjectURL(f)));
  };

  const removeImage = i => {
    setImages(a => a.filter((_, idx) => idx !== i));
    setImagePreviews(a => a.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      let bannerUrl = '';
      if (bannerImage) {
        const r = ref(storage, `cars/${Date.now()}_${bannerImage.name}`);
        await uploadBytes(r, bannerImage);
        bannerUrl = await getDownloadURL(r);
      }
      const imgUrls = [];
      for (const img of images) {
        const r = ref(storage, `cars/${Date.now()}_${img.name}`);
        await uploadBytes(r, img);
        imgUrls.push(await getDownloadURL(r));
      }
      const res = await fetch(`${API_URL}/admin/add-car`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, banner_image_url: bannerUrl, images_urls: imgUrls }),
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Failed to add vehicle');
      setSubmitted(true);
      toast.success('Vehicle added to fleet!');
      setTimeout(() => navigate('/admin-dashboard'), 1200);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="page-wrapper flex items-center justify-center min-h-screen">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className="text-center"
        >
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 bg-theme-success/20 rounded-full blur-2xl animate-pulse-slow" />
            <div className="relative w-24 h-24 rounded-3xl bg-theme-success/15 border border-theme-success/30 flex items-center justify-center">
              <CheckCircle2 size={40} className="text-theme-success" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-theme-text">Vehicle Added!</h2>
          <p className="text-sm text-theme-text-muted mt-2">Redirecting to admin panel…</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="page-wrapper py-8">
      <div className="section-container max-w-3xl">

        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0  }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-theme-primary to-theme-accent flex items-center justify-center">
              <Sparkles size={18} className="text-theme-primary-fg" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-theme-text tracking-tight">Add New Vehicle</h1>
              <p className="text-sm text-theme-text-muted">Expand the fleet with a new car</p>
            </div>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Vehicle details card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0  }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="bg-theme-surface border border-theme-border rounded-3xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-theme-border flex items-center gap-3"
              style={{ background: 'linear-gradient(to right, rgb(var(--clr-primary)/0.06), transparent)' }}>
              <Car size={18} className="text-theme-primary" />
              <h2 className="text-sm font-bold text-theme-text">Vehicle Details</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {FIELDS.map(({ name, label, icon: Icon, type, placeholder, required }) => (
                  <CFAnimatedField
                    key={name}
                    label={`${label}${required ? ' *' : ''}`}
                    icon={<Icon size={15} />}
                    type={type}
                    name={name}
                    value={data[name]}
                    onChange={handleChange}
                    placeholder={placeholder}
                  />
                ))}
                <div>
                  <label className="label-base">Vehicle Type<span className="text-theme-error ml-0.5">*</span></label>
                  <select name="type" value={data.type} onChange={handleChange} className="input-base text-sm" required>
                    {CAR_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Images card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0  }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-theme-surface border border-theme-border rounded-3xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-theme-border flex items-center gap-3"
              style={{ background: 'linear-gradient(to right, rgb(var(--clr-accent)/0.06), transparent)' }}>
              <ImageIcon size={18} className="text-theme-accent" />
              <h2 className="text-sm font-bold text-theme-text">Images</h2>
            </div>
            <div className="p-6 space-y-6">

              {/* Banner */}
              <div>
                <label className="label-base">Banner Image</label>
                <label className={[
                  'mt-1.5 flex flex-col items-center justify-center h-40 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 overflow-hidden',
                  bannerPreview
                    ? 'border-theme-primary/40'
                    : 'border-theme-border hover:border-theme-primary/50 hover:bg-theme-primary/[0.03]',
                ].join(' ')}>
                  <input type="file" accept="image/*" onChange={handleBanner} className="sr-only" />
                  {bannerPreview ? (
                    <img src={bannerPreview} alt="" className="w-full h-full object-contain p-4" />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-theme-text-muted">
                      <div className="w-12 h-12 rounded-2xl bg-theme-surface-alt border border-theme-border flex items-center justify-center">
                        <Upload size={20} className="text-theme-text-disabled" />
                      </div>
                      <p className="text-sm font-medium">Click to upload banner</p>
                      <p className="text-xs text-theme-text-disabled">PNG, JPG up to 10MB</p>
                    </div>
                  )}
                </label>
                {bannerPreview && (
                  <button type="button" onClick={() => { setBannerImage(null); setBannerPreview(''); }}
                    className="mt-2 text-xs text-theme-error hover:underline flex items-center gap-1">
                    <X size={12} /> Remove banner
                  </button>
                )}
              </div>

              {/* Additional images */}
              <div>
                <label className="label-base">Additional Images</label>
                <label className="mt-1.5 flex items-center justify-center h-20 rounded-2xl border-2 border-dashed border-theme-border hover:border-theme-primary/50 hover:bg-theme-primary/[0.03] cursor-pointer transition-all duration-200">
                  <input type="file" accept="image/*" multiple onChange={handleImages} className="sr-only" />
                  <div className="flex items-center gap-2 text-theme-text-muted">
                    <Upload size={16} />
                    <span className="text-sm">Upload multiple images</span>
                  </div>
                </label>
                <AnimatePresence>
                  {imagePreviews.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-3"
                    >
                      {imagePreviews.map((src, i) => (
                        <div key={i} className="relative group aspect-square">
                          <img src={src} alt="" className="w-full h-full object-cover rounded-xl" />
                          <button type="button" onClick={() => removeImage(i)}
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <X size={11} />
                          </button>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex gap-3 justify-end"
          >
            <Button type="button" variant="secondary" onClick={() => navigate('/admin-dashboard')}>Cancel</Button>
            <Button type="submit" loading={loading} size="lg"
              iconLeft={<Sparkles size={16} />}>
              Add to Fleet
            </Button>
          </motion.div>
        </form>
      </div>
    </div>
  );
};

const CFAnimatedField = ({ label, icon, type, name, value, onChange, placeholder }) => {
  const [focused, setFocused] = useState(false);
  return (
    <motion.div whileHover={{ y: -1 }} transition={{ type: 'spring', stiffness: 400, damping: 28 }}>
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
          name={name} type={type} value={value} onChange={onChange} placeholder={placeholder}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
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
CFAnimatedField.propTypes = {
  label: PropTypes.string, icon: PropTypes.node, type: PropTypes.string,
  name: PropTypes.string, value: PropTypes.any, onChange: PropTypes.func, placeholder: PropTypes.string,
};

export default CarForm;
