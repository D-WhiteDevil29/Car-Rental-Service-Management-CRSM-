// import { useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarAlt, faCar, faMapMarkerAlt} from '@fortawesome/free-solid-svg-icons';
import BackgroundVideo from "../components/BackgroundVideo.jsx";
import WhyChooseUs from "../components/whyChooseUs.jsx";
import CarouselComponent from "../components/Carousel.jsx";
import { Link } from "react-router-dom";

const Home = () => {
  // const [isMuted, setIsMuted] = useState(true); // Track mute state

  // const handleAudioToggle = () => {
  //   setIsMuted((prev) => !prev); // Toggle mute state
  // };

  // const videoSrc =  '/cars-videos/Mercedes_Intro.mp4';
    // '/cars-videos/BMW_yellowG82.mp4',
    // '/cars-videos/BMW_M4.mp4',
    // '/cars-videos/BMW_eyeIntro.mp4'


  return (
    <div className="flex flex-col w-screen">
      <div className="relative">
        {/* Background Video with mute state passed as prop */}
        <BackgroundVideo />

        {/* Audio Toggle Button */}
        {/* <button
          onClick={handleAudioToggle}
          className="absolute bottom-20 right-6 z-40 p-4 bg-black bg-opacity-60 rounded-full shadow-lg hover:bg-opacity-60 transition duration-300"
        >
          <FontAwesomeIcon
            icon={isMuted ? faVolumeMute : faVolumeUp}
            className="text-white text-xl"
          />
        </button> */}
      </div>

      <div className="flex absolute z-30 w-full flex-col">
        <div className="flex px-4 lg:pt-48 pt-40">
          <div className="lg:w-3/4 mx-auto lg:mt-12 lg:pr-12 mb-12">
            <h1 className="text-4xl text-white lg:text-5xl font-bold mb-4">
              Find, book and rent a car <span className="text-blue-500">Easily</span>
            </h1>
            <p className="text-lg text-gray-50 mb-8">
              Get a car wherever and whenever you need it with your IOS, Android, or any device.
            </p>
            <div className="flex space-x-4 mb-8">
              <Link to="/dashboard">
                <button className="bg-blue-500 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-600">
                  Rent now
                </button>
              </Link>
              <Link to="/contact-us">
                <button className="bg-blue-500 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-600">
                  Contact us
                </button>
              </Link>
            </div>

            {/* Booking Form */}
            <div className="bg-transparent text-white p-6 backdrop-blur-lg  rounded-lg flex flex-wrap gap-4 space-x-4">
              <div className="flex md:w-3/12 w-full flex-col">
                <label className="pl-1 pb-1" htmlFor="location">Location</label>
                <input
                  type="text"
                  id="location"
                  placeholder="Enter location"
                  className="border text-slate-950 border-gray-300 outline-none rounded-lg px-4 py-2"
                />
              </div>
              <div className="flex flex-col w-full md:w-1/4">
                <label className="pl-1 pb-1" htmlFor="pickupDate">Pick-up date</label>
                <input
                  type="date"
                  id="pickupDate"
                  className="border text-slate-950 border-gray-300 outline-none rounded-lg px-4 py-2"
                />
              </div>
              <div className="flex flex-col w-full md:w-1/4">
                <label className="pl-1 pb-1" htmlFor="returnDate">Return date</label>
                <input
                  type="date"
                  id="returnDate"
                  className="border text-slate-950 border-gray-300 outline-none rounded-lg px-4 py-2"
                />
              </div>
              <button
                className="bg-blue-500 text-white px-6 py-2 rounded-lg shadow hover:bg-blue-600 mt-6 md:mt-7"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 pt-24 pb-10">
        <h2 className="text-center w-fit mx-auto my-12 font-medium text-md md:text-lg text-blue-600 bg-blue-200 rounded-md px-6 py-2">HOW IT WORKS</h2>
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-12 text-gray-800">Rent with these 3 easy steps</h2>
          <div className="flex flex-col md:flex-row justify-center items-center gap-12 mb-8">
            {[{
              icon: faMapMarkerAlt,
              title: "Choose location",
              description: "Select your desired car location"
            },
            {
              icon: faCalendarAlt,
              title: "Pick-up date",
              description: "Choose a pick-up date & time"
            },
            {
              icon: faCar,
              title: "Book your car",
              description: "Book your car and we will deliver it"
            }].map((step, index) => (
              <div key={index} className="md:w-1/3 p-8 rounded-lg transition-transform hover:scale-110">
                <div className="bg-blue-100 p-4 rounded-full mb-4 inline-block">
                  <FontAwesomeIcon icon={step.icon} className="text-blue-500 text-3xl" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-700">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
          <CarouselComponent />
        </div>
      </div>
      <WhyChooseUs />
    </div>
  );
};

export default Home;
