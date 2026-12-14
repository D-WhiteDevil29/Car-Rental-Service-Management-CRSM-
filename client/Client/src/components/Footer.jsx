import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Car,
  MapPin,
  Mail,
  Phone,
  Instagram,
  Twitter,
  Linkedin,
  Facebook,
  ArrowRight,
} from 'lucide-react';
import MainLogo from '../assets/images/CRSM_LOGO.png';

const QUICK_LINKS = [
  { label: 'Home',       to: '/' },
  { label: 'Browse Cars', to: '/dashboard' },
  { label: 'About Us',   to: '/about' },
  { label: 'Contact',    to: '/contact-us' },
];

const SERVICES = [
  'Self-Drive Rentals',
  'Chauffeur Service',
  'Airport Transfers',
  'Corporate Leasing',
  'Long-term Hire',
  'Event & Wedding Cars',
];

const SOCIALS = [
  { icon: Instagram, label: 'Instagram', href: '#' },
  { icon: Twitter,   label: 'Twitter/X', href: '#' },
  { icon: Linkedin,  label: 'LinkedIn',  href: '#' },
  { icon: Facebook,  label: 'Facebook',  href: '#' },
];

const Footer = () => (
  <footer className="bg-theme-surface border-t border-theme-border theme-transition">
    <div className="section-container pt-16 pb-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

        <div className="sm:col-span-2 lg:col-span-1">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <img src={MainLogo} alt="CRSM" className="h-9 w-auto" />
          </Link>
          <p className="text-sm text-theme-text-muted leading-relaxed mb-6 max-w-xs">
            Premium car rental service delivering quality vehicles and exceptional experiences across India.
          </p>
          <div className="flex gap-3">
            {SOCIALS.map(({ icon: Icon, label, href }) => (
              <motion.a
                key={label}
                href={href}
                aria-label={label}
                whileHover={{ y: -3, scale: 1.1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="w-9 h-9 rounded-xl bg-theme-surface-alt border border-theme-border flex items-center justify-center text-theme-text-muted hover:text-theme-primary hover:border-theme-primary transition-colors duration-200"
              >
                <Icon size={16} />
              </motion.a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-theme-text uppercase tracking-wider mb-5">
            Quick Links
          </h4>
          <ul className="space-y-3">
            {QUICK_LINKS.map(({ label, to }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="group flex items-center gap-2 text-sm text-theme-text-muted hover:text-theme-primary transition-colors duration-200"
                >
                  <ArrowRight size={13} className="opacity-0 group-hover:opacity-100 -ml-1 group-hover:ml-0 transition-all duration-200" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-theme-text uppercase tracking-wider mb-5">
            Our Services
          </h4>
          <ul className="space-y-3">
            {SERVICES.map((service) => (
              <li key={service}>
                <span className="flex items-center gap-2 text-sm text-theme-text-muted">
                  <Car size={13} className="text-theme-primary shrink-0" />
                  {service}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-theme-text uppercase tracking-wider mb-5">
            Contact
          </h4>
          <ul className="space-y-4">
            <li className="flex items-start gap-3 text-sm text-theme-text-muted">
              <MapPin size={15} className="text-theme-primary shrink-0 mt-0.5" />
              <span>Grande View 7, Phase 3, Ambegaon Budruk, Pune, MH 413512</span>
            </li>
            <li>
              <a
                href="mailto:support@crsm.in"
                className="flex items-center gap-3 text-sm text-theme-text-muted hover:text-theme-primary transition-colors"
              >
                <Mail size={15} className="text-theme-primary shrink-0" />
                support@crsm.in
              </a>
            </li>
            <li>
              <a
                href="tel:+917770014801"
                className="flex items-center gap-3 text-sm text-theme-text-muted hover:text-theme-primary transition-colors"
              >
                <Phone size={15} className="text-theme-primary shrink-0" />
                +91 7770 014 801
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-theme-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-theme-text-disabled">
          &copy; {new Date().getFullYear()} CRSM — Car Rental Service Management. All rights reserved.
        </p>
        <div className="flex gap-5">
          {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((item) => (
            <a
              key={item}
              href="#"
              className="text-xs text-theme-text-disabled hover:text-theme-text-muted transition-colors"
            >
              {item}
            </a>
          ))}
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
