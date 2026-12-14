import { motion } from 'framer-motion';
import { Car, Users, MapPin, Star, Shield, Zap, Award } from 'lucide-react';
import WhyChooseUs from '../components/whyChooseUs.jsx';
import { Card } from '../components/ui/index.js';

const STATS = [
  { icon: Car,     value: '50+',    label: 'Premium Vehicles' },
  { icon: Users,   value: '10,000+',label: 'Happy Customers' },
  { icon: MapPin,  value: '25+',    label: 'Cities Covered' },
  { icon: Star,    value: '4.9',    label: 'Average Rating' },
];

const VALUES = [
  {
    icon: Shield,
    title: 'Safety First',
    description: 'Every vehicle undergoes rigorous safety inspections before each rental.',
  },
  {
    icon: Zap,
    title: 'Instant Booking',
    description: 'Book a car in under 2 minutes with our streamlined checkout process.',
  },
  {
    icon: Award,
    title: 'Premium Quality',
    description: 'Our fleet consists exclusively of well-maintained, modern vehicles.',
  },
];

const About = () => (
  <div className="page-wrapper">
    <section className="relative overflow-hidden py-20 sm:py-28 bg-gradient-to-br from-theme-bg via-theme-surface to-theme-bg">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-theme-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-theme-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="section-container relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <span className="inline-block text-xs font-semibold tracking-widest text-theme-primary uppercase bg-theme-primary/10 px-4 py-1.5 rounded-full mb-6">
            About CRSM
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-theme-text leading-tight mb-6">
            Redefining the
            <span className="text-gradient-primary"> car rental </span>
            experience
          </h1>
          <p className="text-lg text-theme-text-muted leading-relaxed max-w-2xl">
            CRSM was built on a simple belief — renting a car should be as effortless as driving one. We combine a curated fleet of premium vehicles with a seamless digital experience.
          </p>
        </motion.div>
      </div>
    </section>

    <section className="py-16 bg-theme-surface theme-transition">
      <div className="section-container">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {STATS.map(({ icon: Icon, value, label }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Card padding="md" className="text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-theme-primary/10 mb-3">
                  <Icon size={18} className="text-theme-primary" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-theme-text mb-1">{value}</div>
                <div className="text-xs text-theme-text-muted">{label}</div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    <section className="py-16 bg-theme-bg theme-transition">
      <div className="section-container">
        <div className="text-center mb-12">
          <span className="inline-block text-xs font-semibold tracking-widest text-theme-primary uppercase bg-theme-primary/10 px-4 py-1.5 rounded-full mb-4">
            Our Values
          </span>
          <h2 className="section-heading">What drives us</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {VALUES.map(({ icon: Icon, title, description }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
            >
              <Card padding="lg" hover>
                <div className="w-12 h-12 rounded-2xl bg-theme-primary/10 flex items-center justify-center mb-5">
                  <Icon size={22} className="text-theme-primary" />
                </div>
                <h3 className="text-base font-semibold text-theme-text mb-2">{title}</h3>
                <p className="text-sm text-theme-text-muted leading-relaxed">{description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    <WhyChooseUs />
  </div>
);

export default About;
