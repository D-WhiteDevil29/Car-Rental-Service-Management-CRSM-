/**
 * CarouselComponent — infinite auto-scrolling brand logo strip.
 * Replaced react-slick with a pure CSS marquee approach:
 * - Zero JS, buttery smooth at 60fps
 * - Pauses on hover
 * - Logos tinted to blend with current theme
 */

import '../assets/styles/CarouselComponent.css';

const logos = [
  { src: '/brandLogos/audi.png',       alt: 'Audi' },
  { src: '/brandLogos/chevrolet.png',  alt: 'Chevrolet' },
  { src: '/brandLogos/ford.png',       alt: 'Ford' },
  { src: '/brandLogos/honda.png',      alt: 'Honda' },
  { src: '/brandLogos/jeep.png',       alt: 'Jeep' },
  { src: '/brandLogos/mercedes.png',   alt: 'Mercedes-Benz' },
  { src: '/brandLogos/nissan.png',     alt: 'Nissan' },
  { src: '/brandLogos/tata.png',       alt: 'Tata' },
  { src: '/brandLogos/volkswagen.png', alt: 'Volkswagen' },
  { src: '/brandLogos/kia.png',        alt: 'Kia' },
];

const CarouselComponent = () => (
  <div
    className="relative w-full overflow-hidden py-6"
    aria-label="Car brands we feature"
  >
    {/* Fade masks on left and right edges */}
    <div className="pointer-events-none absolute inset-y-0 left-0  w-16 z-10 bg-gradient-to-r from-theme-bg  to-transparent" />
    <div className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-theme-bg  to-transparent" />

    {/* Scrolling track — duplicated so the loop is seamless */}
    <div className="brand-marquee-track">
      {[...logos, ...logos].map((logo, i) => (
        <div
          key={i}
          className="brand-logo-item"
          aria-hidden={i >= logos.length}
        >
          <img
            src={logo.src}
            alt={logo.alt}
            className="h-10 w-auto object-contain opacity-60 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0"
            loading="lazy"
          />
        </div>
      ))}
    </div>
  </div>
);

export default CarouselComponent;
