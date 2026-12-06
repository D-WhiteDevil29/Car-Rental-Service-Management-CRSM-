import { useState, useEffect } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import Carousel from 'react-multi-carousel';
import 'react-multi-carousel/lib/styles.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeftLong, faHome, faShareAlt, faCar } from '@fortawesome/free-solid-svg-icons';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import '../assets/styles/carCard.css';

const CarDetail = () => {
  const { id } = useParams();
  const [isAdmin, setIsAdmin] = useState(false);
  const [car, setCar] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCarDetails = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:3000/admin/cars/${id}`);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.json();
        if (!data.car) {
          throw new Error('Car not found');
        }
        setCar(data.car);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchBookings = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/orders/cars/${id}/bookings`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        if (!response.ok) {
          throw new Error('Failed to fetch bookings');
        }
        const data = await response.json();
        setBookings(data);
        // console.log('Bookings:', data);
        
      } catch (error) {
        console.error('Fetch Bookings Error:', error);
      }
    };

    const storedUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (storedUser && storedUser.isAdmin === true) {
      setIsAdmin(true);
    }

    fetchCarDetails();
    fetchBookings();
  },[id]);

  const handleShare = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert('Link copied to clipboard! Share it with others.');
    }).catch(err => {
      console.error('Failed to copy link: ', err);
    });
  };

  if (loading) {
    return <div className="text-center text-white mt-20">Loading...</div>;
  }

  if (error || !car) {
    return <Navigate to="/error" replace />;
  }

  const responsive = {
    desktop: {
      breakpoint: { max: 3000, min: 1024 },
      items: 1,
      slidesToSlide: 1,
    },
    tablet: {
      breakpoint: { max: 1024, min: 464 },
      items: 1,
      slidesToSlide: 1,
    },
    mobile: {
      breakpoint: { max: 464, min: 0 },
      items: 1,
      slidesToSlide: 1,
    },
  };

  const calendarEvents = bookings.map(booking => {
    // Extract the date part (YYYY-MM-DD) from the ISO string
    const startDateStr = booking.tripStartDate.split('T')[0]; // "2025-06-04"
    const endDateStr = booking.tripEndDate.split('T')[0];     // "2025-06-07"
  
    // Combine with the time and create Date objects in local time
    const startDateTime = new Date(`${startDateStr}T${booking.tripStartTime}:00`);
    const endDateTime = new Date(`${endDateStr}T${booking.tripEndTime}:00`);
  
    return {
      title: 'Booked',
      start: startDateTime, // e.g., June 4, 2025, 12:30:00 local time
      end: endDateTime,     // e.g., June 7, 2025, 14:00:00 local time
      color: 'red',
    };
  });

  return (
    <div className="p-0 relative -mt-2 w-screen min-h-screen flex justify-center items-center">
      <button
        className="absolute top-3 left-3 lg:top-16 lg:left-20 font-bold hover:scale-125 text-2xl z-30"
        onClick={() => window.history.back()}
      >
        <FontAwesomeIcon icon={faArrowLeftLong} className="mr-2 w-3 lg:w-8" />
        <FontAwesomeIcon icon={faHome} className="mr-2 w-5 lg:w-8" />
      </button>
      
      <div className="pt-8 rounded-xl overflow-hidden w-full lg:w-3/4 transform transition duration-500">
        <div className="p-2 md:p-4 my-1 flex">
          <h2 className="pl-3 py-3 rounded-xl text-slate-900 underline-offset-4 underline text-xl md:text-2xl lg:text-3xl font-bold">
            <FontAwesomeIcon icon={faCar} className="mr-2 w-5" />
            {car.company}
            <span className="mx-2 text-slate-950">{car.model}</span>
          </h2>
        </div>

        <div className="flex justify-center items-center pr-4">
          <div className="relative w-[500px] h-[500px]">
          <button
        className="absolute top-3 right-3 lg:top-16 lg:right-20 font-bold hover:scale-125 text-2xl z-30 text-slate-900 bg-slate-200 rounded-full p-2 shadow-lg hover:bg-slate-300 transition-colors duration-300"
        onClick={handleShare}
        title="Share this car profile"
      >
        <FontAwesomeIcon icon={faShareAlt} className="w-5 lg:w-8" />
      </button>
            <img
              src={car.banner_image}
              alt={car.model}
              className="w-screen h-full object-contain shadow-xl transform"
              style={{
                clipPath:
                  "path('M50,100 C20,50 100,10 250,20 C400,30 480,120 450,250 C420,380 300,450 150,430 C50,410 20,300 50,200')",
              }}
            />
            <div
              className="absolute top-0 -left-5 w-96 md:w-full h-full bg-gradient-to-r from-blue-400 via-purple-500 to-pink-400 blur-2xl opacity-60 -z-10"
              style={{
                clipPath:
                  "path('M50,100 C20,50 100,10 250,20 C400,30 480,120 450,250 C420,380 300,450 150,430 C50,410 20,300 50,200')",
              }}
            ></div>
          </div>
        </div>

        <div className="p-2 md:p-4">
          <div className="flex flex-row my-4 w-full md:mx-auto justify-between items-center bg-slate-900 rounded-xl p-5 shadow-xl hover:shadow-xl transition-shadow duration-300 transform">
            <div className="space-y-2">
              <p className="text-white text-2xl font-bold tracking-wide">{car.year}</p>
              <p className="text-gray-300 text-sm uppercase tracking-widest">{car.type}</p>
            </div>
            <div className="text-right space-y-2">
              <p className="text-white text-xl font-semibold">{car.color}</p>
              <p className="text-gray-300 text-sm font-medium bg-gray-600 rounded-full px-3 py-1 md:px-1 md:py-1 xl:px-3 xl:py-2 inline-block">
                {car.number_plate}
              </p>
            </div>
          </div>
          <div className="flex mt-10 items-center gap-2">
            <span className="text-indigo-900 pl-4 font-semibold text-xl">price per day : </span>
            <p className="relative inline-block text-3xl md:text-xl xl:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600 animate-gradient">
              ₹{car.price_per_day}
              <span className="text-xl lg:text-xl font-semibold text-yellow-400 absolute -bottom-4 right-0 transform translate-x-1/2">
                /day
              </span>
              <span className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-600 opacity-20 rounded-lg blur-md animate-pulse-slow"></span>
            </p>
          </div>
          <div className="bg-slate-900 p-2 md:p-4 my-10 rounded-lg">
            <div className="font-normal text-white flex">
              <p className="bg-indigo-900 px-6 py-3 my-3 rounded-md">More images...</p>
            </div>
            <Carousel responsive={responsive} infinite={true} className="h-90 bg-three-shades rounded-xl">
              {car.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`${car.model} ${index + 1}`}
                  className="w-full h-auto lg:h-full object-contain filter brightness-100"
                />
              ))}
            </Carousel>
          </div>
          <div className="my-10">
            <h3 className="text-2xl font-bold text-white mb-4">Availability Calendar</h3>
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              events={calendarEvents}
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
              }}
              height="auto"
              contentHeight="auto"
              aspectRatio={1.5}
              eventColor="red"
              eventTextColor="white"
              themeSystem="standard"
              dayHeaderClassNames="text-slate-950 bg-orange-300"
              dayCellClassNames="bg-slate-50 text-gray-950"
              viewClassNames="bg-green-300"
            />
            <p className="text-gray-400 text-sm mt-2">Red blocks indicate booked periods. White areas are available.</p>
          </div>
          <div className="flex flex-row justify-center gap-4 md:gap-10">
            <div className="text-center flex my-10 justify-center">
              <Link
                to={`/book-car/${id}`}
                className="relative bg-blue-500 text-white md:text-sm text-xs py-4 px-8 md:py-4 md:px-8 xl:py-4 xl:px-10 rounded-md shadow-md overflow-hidden neon-button"
              >
                <span className="relative z-10 flex items-center">
                  <FontAwesomeIcon icon={faCar} className="mr-2 md:mr-1" />
                  Rent Now
                </span>
                <span className="absolute inset-0 wiper"></span>
              </Link>
            </div>

            {isAdmin && (
              <div className="text-center flex my-10 justify-center">
                <Link
                  to={`/update-car/${id}`}
                  className="relative bg-blue-500 text-white md:text-sm text-xs py-4 px-8 md:py-4 md:px-8 xl:py-4 xl:px-10 rounded-md shadow-md overflow-hidden neon-button"
                >
                  <span className="relative z-10 flex items-center">
                    <FontAwesomeIcon icon={faCar} className="mr-2 md:mr-1" />
                    Update Car
                  </span>
                  <span className="absolute inset-0 wiper"></span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetail;