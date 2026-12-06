import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTags, faUserTie, faTruck, faHeadset } from '@fortawesome/free-solid-svg-icons';
import ferrari from '../assets/images/ferrari.png';

const WhyChooseUs = () => {
  const benefits = [
    {
      icon: faTags,
      title: 'Best price guaranteed',
      description: 'Find a lower price? We’ll refund you 100% of the difference.',
    },
    {
      icon: faUserTie,
      title: 'Experienced driver',
      description: 'Don’t have driver? Don’t worry, we have many experienced drivers for you.',
    },
    {
      icon: faTruck,
      title: '24 hour car delivery',
      description: 'Book your car anytime and we will deliver it directly to you.',
    },
    {
      icon: faHeadset,
      title: '24/7 technical support',
      description: 'Have a question? Contact Rentcars support any time when you have a problem.',
    },
  ];

  return (
      <div className="my-4 ">
          <h2 className="text-center w-fit mx-auto my-12 font-medium text-md md:text-lg text-blue-600 bg-blue-200 rounded-md px-6 py-2">WHY CHOOSE US</h2>
          <div className="container mx-auto px-4 flex flex-col lg:flex-row items-center">
              <div className="w-full lg:w-1/2">
                  <img
                      src={ferrari}
                      alt="Car"
                      className="w-full object-cover h-auto rounded-lg"
                  />
              </div>
              <div className="w-full lg:w-1/2 lg:pl-12 mt-8 lg:mt-0">
                  <h2 className="text-3xl font-bold mb-8 text-gray-800">
                      We offer the best experience with our rental deals
                  </h2>
                  <div className="space-y-8">
                      {benefits.map((benefit, index) => (
                          <div key={index} className="flex items-start">
                              <div className="p-4 rounded-full inline-block bg-blue-100 text-blue-500 mr-4">
                                  <FontAwesomeIcon icon={benefit.icon} className="text-2xl" />
                              </div>
                              <div>
                                  <h3 className="text-xl font-semibold mb-2 text-gray-700">
                                      {benefit.title}
                                  </h3>
                                  <p className="text-gray-600">{benefit.description}</p>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      </div>
  );
};

export default WhyChooseUs;
