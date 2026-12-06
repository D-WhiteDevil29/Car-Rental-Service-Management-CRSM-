import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import '../assets/styles/CarouselComponent.css';
import audi from '/brandLogos/audi.png';
import chevrolet from '/brandLogos/chevrolet.png';
import ford from '/brandLogos/ford.png';
import honda from '/brandLogos/honda.png';
import jeep from '/brandLogos/jeep.png';
import mercedes from '/brandLogos/mercedes.png';
import nissan from '/brandLogos/nissan.png';
import tata from '/brandLogos/tata.png';
import volkswagen from '/brandLogos/volkswagen.png';
import kia from '/brandLogos/kia.png';

const logos = [
  audi,
  chevrolet,
  ford,
  honda,
  jeep,
  mercedes,
  nissan,
  tata,
  volkswagen,
  kia
];

const CarouselComponent = () => {
  const settings = {
    infinite: true,
    speed: 8000, // Slower speed for sliding
    slidesToShow: 5,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    cssEase: 'linear',
    centerMode: true,
    variableWidth: true,
    adaptiveHeight: true,
  };

  return (
    <div className="container mx-auto">
      <Slider {...settings}>
        {logos.map((logo, index) => (
          <div key={index} className="md:p-4 p-0 flex justify-center">
            <img
              src={logo}
              alt={`Car logo ${index + 1}`}
              className="md:w-32 w-60 h-auto md:h-32 object-contain mx-3 md:mx-0 transition-transform duration-300 transform"
            />
          </div>
        ))}
      </Slider>
    </div>
  );
};

export default CarouselComponent;
