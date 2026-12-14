import { motion } from 'framer-motion';
import { Tag, UserCheck, Truck, Headphones } from 'lucide-react';
import ferrari from '../assets/images/ferrari.png';

const benefits = [
  {
    icon: Tag,
    title: 'Best price guaranteed',
    description: 'Find a lower price? We refund 100% of the difference, no questions asked.',
  },
  {
    icon: UserCheck,
    title: 'Experienced drivers',
    description: "Don't have a driver? We provide experienced, vetted professionals for every trip.",
  },
  {
    icon: Truck,
    title: '24-hour car delivery',
    description: 'Book anytime and we deliver the car directly to your door.',
  },
  {
    icon: Headphones,
    title: '24/7 support',
    description: 'Our support team is always on standby whenever you need assistance.',
  },
];

const WhyChooseUs = () => (
  <section className="py-20 bg-theme-bg theme-transition">
    <div className="section-container">
      <div className="text-center mb-14">
        <span className="inline-block text-xs font-semibold tracking-widest text-theme-primary uppercase bg-theme-primary/10 px-4 py-1.5 rounded-full mb-4">
          Why Choose Us
        </span>
        <h2 className="section-heading">
          The best experience with our rental deals
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-theme-primary/20 to-theme-accent/20 rounded-3xl blur-3xl" />
          <img
            src={ferrari}
            alt="Ferrari sports car"
            className="relative w-full object-contain drop-shadow-2xl"
          />
        </motion.div>

        <div className="space-y-8">
          {benefits.map((benefit, i) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex items-start gap-5"
              >
                <div className="shrink-0 w-12 h-12 rounded-2xl bg-theme-primary/10 flex items-center justify-center">
                  <Icon size={22} className="text-theme-primary" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-theme-text mb-1">{benefit.title}</h3>
                  <p className="text-sm text-theme-text-muted leading-relaxed">{benefit.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default WhyChooseUs;
