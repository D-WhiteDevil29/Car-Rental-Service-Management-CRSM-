/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import PropTypes from 'prop-types';
import {
  AiOutlineUser,
  AiOutlineHome,
  AiOutlinePhone,
  AiOutlineMail,
  AiOutlineCar,
  AiOutlineIdcard,
  AiOutlineCalendar,
  AiOutlineTrophy,
  AiOutlineDashboard,
  AiOutlineCheckCircle,
  AiOutlineSun,
  AiOutlineMoon,
  AiOutlineArrowRight,
  AiOutlineClockCircle,
} from "react-icons/ai";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

// Validation schema using Yup
const schema = yup.object().shape({
  clientName: yup.string().required("Client name is required"),
  city: yup.string().required("City is required"),
  contactNumber: yup
    .string()
    .matches(/^[0-9]{10}$/, "Contact number must be 10 digits")
    .required("Contact number is required"),
  emailId: yup
    .string()
    .email("Invalid email address")
    .required("Email is required"),
  leaseVehicleNumber: yup.string().required("Lease vehicle number is required"),
  carName: yup.string().required("Car name is required"),
  carModel: yup.string().required("Car model is required"),
  carRegistrationNumber: yup.string().required("Registration number is required"),
  carRegistrationYear: yup
    .number()
    .typeError("Registration year must be a number")
    .min(1900, "Year must be after 1900")
    .max(new Date().getFullYear(), "Year cannot be in the future")
    .required("Registration year is required"),
  carReadings: yup.string().required("Car readings are required"),
  kilometerReadings: yup
    .number()
    .typeError("Kilometer readings must be a number")
    .positive("Kilometer readings must be positive")
    .required("Kilometer readings are required"),
  tripStartDate: yup
    .date()
    .nullable()
    .required("Trip start date is required"),
  tripStartTime: yup
    .string()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/, "Start time must be in HH:mm format")
    .required("Trip start time is required"),
  tripEndDate: yup
    .date()
    .nullable()
    .required("Trip end date is required"),
  tripEndTime: yup
    .string()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/, "End time must be in HH:mm format")
    .required("Trip end time is required"),
  accessories: yup
    .array()
    .of(yup.string())
    .min(1, "Select at least one accessory"),
}).test(
  'date-time-validation',
  'Trip end date and time must be after start date and time',
  function (value) {
    const { tripStartDate, tripStartTime, tripEndDate, tripEndTime } = value;
    if (!tripStartDate || !tripStartTime || !tripEndDate || !tripEndTime) {
      return true; // Let required validations handle missing fields
    }
    const startDateTime = new Date(`${new Date(tripStartDate).toISOString().split('T')[0]}T${tripStartTime}:00Z`);
    const endDateTime = new Date(`${new Date(tripEndDate).toISOString().split('T')[0]}T${tripEndTime}:00Z`);
    return endDateTime > startDateTime;
  }
);

const BookingFormPage = ({ user }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      clientName: user?.username || "",
      city: "",
      contactNumber: "",
      emailId: user?.email || "",
      leaseVehicleNumber: "",
      carName: "",
      carModel: "",
      carRegistrationNumber: "",
      carRegistrationYear: "",
      carReadings: "",
      kilometerReadings: "",
      tripStartDate: null,
      tripStartTime: "",
      tripEndDate: null,
      tripEndTime: "",
      accessories: [],
    },
  });

  // Fetch car details
  useEffect(() => {
    const fetchCarDetails = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:3000/admin/cars/${id}`);
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        const data = await response.json();
        if (!data.car) {
          throw new Error("Car not found");
        }
        setCar(data.car);
        // Populate form fields with car data
        setValue("carName", data.car.company || "");
        setValue("carModel", data.car.model || "");
        setValue("bannerImage", data.car.banner_image || "");
        setValue("carRegistrationNumber", data.car.number_plate || "");
        setValue("carRegistrationYear", data.car.year || "");
      } catch (error) {
        setError(error.message);
        console.error("Fetch Error:", error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCarDetails();
  }, [id, setValue]);

  // Debug validation errors
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.log("Validation Errors:", errors);
    }
  }, [errors]);

  // Handle form submission
  const onSubmit = async (data) => {
    setSubmitError('');
    setSubmitSuccess('');

    try {
      const response = await axios.post(
        'http://localhost:3000/api/orders/create',
        {
          ...data,
          carId: id,
          tripStartDate: new Date(data.tripStartDate).toISOString().split('T')[0],
          tripEndDate: new Date(data.tripEndDate).toISOString().split('T')[0],
          tripStartTime: data.tripStartTime,
          tripEndTime: data.tripEndTime,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json',
          },
        }
      );

      setSubmitSuccess('Order created successfully!');
      scrollTo(0, 0);
      reset();
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to create order';
      setSubmitError(errorMessage);
      console.error('Submit Error:', err);
    }
  };

  const accessoriesOptions = [
    "Jack",
    "Spare Wheel",
    "Toolkit",
    "Emergency Reflector",
    "Perfume",
    "Car Charger",
    "Mud Cap Front Wheel",
    "Mud Cap Rear Wheel",
    "Sun Visor",
    "External Armrest",
    "Mobile Stand",
    "Mobile Charging Cable",
    "Cigarette Lighter",
    "Pillow",
    "Car Body Cover",
    "Neck Cushion",
    "Music System",
    "Pendrive",
    "CD",
    "AUX Cable",
    "Dashboard Accessories",
    "Tissue Paper Box",
    "Tyre Pressure Machine",
    "Amresh Supporter",
    "Mattress",
    "Fire Extinguisher",
  ];

  const themeClasses = isDarkMode
    ? "bg-gradient-to-br from-gray-800 via-indigo-800 to-purple-800 text-gray-50"
    : "bg-gradient-to-br from-sky-100 via-indigo-100 to-purple-200 text-gray-800";
  const inputBg = isDarkMode ? "bg-gray-700/90" : "bg-white";
  const inputBorder = isDarkMode ? "border-gray-600" : "border-gray-300";
  const focusRing = isDarkMode ? "focus:ring-indigo-500" : "focus:ring-purple-500";
  const focusBorder = isDarkMode ? "focus:border-indigo-500" : "focus:border-purple-500";
  const labelText = isDarkMode ? "text-gray-200" : "text-gray-700";
  const hoverText = isDarkMode ? "group-hover:text-indigo-200" : "group-hover:text-purple-700";
  const buttonGradient = isDarkMode
    ? "bg-gradient-to-r from-gray-600 to-indigo-700 hover:from-gray-500 hover:to-indigo-600"
    : "bg-gradient-to-r from-indigo-400 to-purple-500 hover:from-indigo-500 hover:to-purple-600";
  const errorText = isDarkMode ? "text-red-300" : "text-red-600";
  const placeholderColor = isDarkMode ? "placeholder-gray-400" : "placeholder-gray-500";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (loading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-500">{error}</div>;
  }

  return (
    <div
      className={`min-h-screen ${themeClasses} bg-[url('data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='%23ffffff40' fill-opacity='${isDarkMode ? "0.05" : "0.4"}' d='M0,160L48,176C96,192,192,224,288,224C384,224,480,192,576,176C672,160,768,160,864,176C960,192,1056,224,1152,240C1248,256,1344,256,1392,256L1440,256L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'/%3E%3C/svg%3E')] flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8 overflow-hidden w-screen -mt-4`}
    >
      <div className="max-w-6xl w-full bg-white/12 backdrop-blur-sm rounded-2xl p-6 sm:p-8 md:p-10 lg:p-12 border border-indigo-100/90 transform transition-all duration-500">
        {/* Day/Night Toggle */}
        <div className="flex justify-end mb-6">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`flex items-center px-4 py-2 ${isDarkMode ? "bg-gray-700/80 hover:bg-gray-600" : "bg-gray-200/80 hover:bg-gray-300"} rounded-full shadow-md transition duration-300`}
          >
            {isDarkMode ? (
              <>
                <AiOutlineSun className="text-yellow-300 mr-2" /> Light Mode
              </>
            ) : (
              <>
                <AiOutlineMoon className="text-gray-800 mr-2" /> Dark Mode
              </>
            )}
          </button>
        </div>

        <div className="text-center mb-10 sm:mb-12 md:mb-14">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 bg-clip-text animate-pulse-slow">
            Unlock Your Journey
          </h1>
          <p className={`text-sm sm:text-base md:text-lg lg:text-xl ${isDarkMode ? "text-gray-300" : "text-gray-600"} mt-2 sm:mt-3 md:mt-4 animate-fade-in`}>
            Personalize your ride with ease and style!
          </p>
        </div>

        {/* Success/Error Messages */}
        {submitSuccess && (
          <div className="mb-6 p-4 bg-green-100 text-green-800 rounded-lg font-inter flex flex-col items-center gap-4">
            <div className="flex items-center">
              <AiOutlineCheckCircle className="w-6 h-6 mr-2 text-green-600" />
              {submitSuccess}
            </div>
            <button
              onClick={() => {
                setSubmitSuccess('');
                navigate(`/dashboard/my-orders`);
              }}
              className={`w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-sm sm:text-base rounded-lg hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition duration-300 animate-bounceIn flex items-center justify-center gap-2`}
              aria-label="Go to orders"
            >
              <span>Go to Orders</span>
              <AiOutlineArrowRight className="w-5 sm:w-6 h-6" />
            </button>
          </div>
        )}
        {submitError && (
          <div className="mb-6 p-4 bg-red-100 text-red-800 rounded-lg font-inter">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8 md:space-y-10">
          {/* Client Information Section */}
          <section className="p-4 sm:p-6 md:p-8">
            <h3 className={`text-lg sm:text-xl md:text-2xl font-bold ${isDarkMode ? "text-indigo-200" : "text-indigo-800"} mb-4 sm:mb-6 flex items-center justify-center`}>
              <AiOutlineUser className="mr-3 text-2xl text-purple-500" /> Your Details
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:gap-8">
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Client Name</label>
                <input
                  {...register("clientName")}
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                  placeholder="Enter your full name"
                />
                <AiOutlineUser className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.clientName && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.clientName.message}</p>}
              </div>

              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>City</label>
                <input
                  {...register("city")}
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                  placeholder="Enter your city"
                />
                <AiOutlineHome className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.city && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.city.message}</p>}
              </div>

              <div className="relative group md:col-span-1">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Contact Number</label>
                <input
                  {...register("contactNumber")}
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                  placeholder="Enter 10-digit number"
                />
                <AiOutlinePhone className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.contactNumber && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.contactNumber.message}</p>}
              </div>
              <div className="relative group md:col-span-1">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Email ID</label>
                <input
                  {...register("emailId")}
                  type="email"
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                  placeholder="Enter your email"
                />
                <AiOutlineMail className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.emailId && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.emailId.message}</p>}
              </div>
            </div>
          </section>

          {/* Vehicle Information Section */}
          <section className="p-4 sm:p-6 md:p-8">
            <h3 className={`text-lg sm:text-xl md:text-2xl font-bold ${isDarkMode ? "text-indigo-200" : "text-indigo-800"} mb-4 sm:mb-6 flex items-center justify-center`}>
              <AiOutlineCar className="mr-3 text-2xl text-purple-500" /> Vehicle Details
            </h3>
            {/* Car Banner Image */}
            {car && (
              <div className="mb-6">
                <img
                  src={car.banner_image || 'https://via.placeholder.com/600x200?text=Car+Image'}
                  alt={`${car.company} ${car.model}`}
                  className={`w-full h-48 sm:h-56 md:h-64 object-contain rounded-xl ${isDarkMode ? 'border-gray-600' : 'border-indigo-200/50'} border`}
                  onError={(e) => (e.target.src = 'https://via.placeholder.com/600x200?text=Car+Image')}
                />
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Lease Vehicle Number</label>
                <input
                  {...register("leaseVehicleNumber")}
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                  placeholder="Enter lease number"
                />
                <AiOutlineIdcard className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.leaseVehicleNumber && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.leaseVehicleNumber.message}</p>}
              </div>
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Car Name</label>
                <input
                  {...register("carName")}
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor} disabled:bg-gray-400`}
                  placeholder="Enter car name"
                  value={car?.company || ""}
                  disabled
                />
                <AiOutlineCar className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.carName && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.carName.message}</p>}
              </div>
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Car Model</label>
                <input
                  {...register("carModel")}
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor} disabled:bg-gray-400`}
                  placeholder="Enter car model"
                  value={car?.model || ""}
                  disabled
                />
                <AiOutlineTrophy className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.carModel && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.carModel.message}</p>}
              </div>
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Car Registration Number</label>
                <input
                  {...register("carRegistrationNumber")}
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor} disabled:bg-gray-400`}
                  placeholder="Enter reg. number"
                  value={car?.number_plate || ""}
                  disabled
                />
                <AiOutlineIdcard className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.carRegistrationNumber && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.carRegistrationNumber.message}</p>}
              </div>
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Car Registration Year</label>
                <input
                  {...register("carRegistrationYear")}
                  type="number"
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor} disabled:bg-gray-400`}
                  placeholder="Enter year"
                  value={car?.year || ""}
                  disabled
                />
                <AiOutlineCalendar className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.carRegistrationYear && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.carRegistrationYear.message}</p>}
              </div>
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Car Readings (Petrol/Diesel)</label>
                <input
                  {...register("carReadings")}
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                  placeholder="Enter readings"
                />
                <AiOutlineDashboard className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.carReadings && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.carReadings.message}</p>}
              </div>
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Kilometer Readings</label>
                <input
                  {...register("kilometerReadings")}
                  type="number"
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                  placeholder="Enter km readings"
                />
                <AiOutlineDashboard className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.kilometerReadings && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.kilometerReadings.message}</p>}
              </div>
            </div>
          </section>

          {/* Trip Schedule Section */}
          <section className="p-4 sm:p-6 md:p-8">
            <h3 className={`text-lg sm:text-xl md:text-2xl font-bold ${isDarkMode ? "text-indigo-200" : "text-indigo-800"} mb-4 sm:mb-6 flex items-center justify-center`}>
              <AiOutlineCalendar className="mr-3 text-2xl text-purple-500" /> Trip Schedule
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 md:gap-8">
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Trip Start Date</label>
                <Controller
                  control={control}
                  name="tripStartDate"
                  render={({ field }) => (
                    <DatePicker
                      selected={field.value}
                      onChange={(date) => field.onChange(date)}
                      className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                      placeholderText="Pick start date"
                      dateFormat="yyyy-MM-dd"
                    />
                  )}
                />
                <AiOutlineCalendar className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.tripStartDate && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.tripStartDate.message}</p>}
              </div>
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Trip Start Time</label>
                <input
                  type="time"
                  {...register("tripStartTime")}
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                  placeholder="Pick start time"
                />
                <AiOutlineClockCircle className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.tripStartTime && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.tripStartTime.message}</p>}
              </div>
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Trip End Date</label>
                <Controller
                  control={control}
                  name="tripEndDate"
                  render={({ field }) => (
                    <DatePicker
                      selected={field.value}
                      onChange={(date) => field.onChange(date)}
                      className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                      placeholderText="Pick end date"
                      dateFormat="yyyy-MM-dd"
                    />
                  )}
                />
                <AiOutlineCalendar className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.tripEndDate && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.tripEndDate.message}</p>}
              </div>
              <div className="relative group">
                <label className={`block text-xs sm:text-sm md:text-base font-medium ${labelText}`}>Trip End Time</label>
                <input
                  type="time"
                  {...register("tripEndTime")}
                  className={`mt-1 p-3 sm:p-4 w-full border ${inputBorder} rounded-lg ${focusRing} ${focusBorder} transition duration-300 ${inputBg} ${placeholderColor}`}
                  placeholder="Pick end time"
                />
                <AiOutlineClockCircle className={`absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/6 text-gray-400 ${hoverText} transition duration-300 text-xl sm:text-2xl`} />
                {errors.tripEndTime && <p className={`${errorText} text-xs sm:text-sm mt-1`}>{errors.tripEndTime.message}</p>}
              </div>
            </div>
            {errors.dateTimeValidation && <p className={`${errorText} text-xs sm:text-sm mt-2`}>{errors.dateTimeValidation.message}</p>}
          </section>

          {/* Accessories with Car Section */}
          <section className="p-4 sm:p-6 md:p-8">
            <h3 className={`text-lg sm:text-xl md:text-2xl font-bold ${isDarkMode ? "text-indigo-200" : "text-indigo-800"} mb-4 sm:mb-6 flex items-center justify-center`}>
              <AiOutlineCheckCircle className="mr-3 text-2xl text-purple-500" /> Choose Accessories
            </h3>
            <div
              className={`mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6 p-4 sm:p-6 ${isDarkMode ? "bg-gray-700/90" : "bg-white/90"} rounded-lg border ${isDarkMode ? "border-gray-600" : "border-indigo-200/50"}`}
            >
              {accessoriesOptions.map((option) => (
                <div key={option} className="flex items-center group">
                  <input
                    type="checkbox"
                    value={option}
                    {...register("accessories")}
                    className={`h-4 sm:h-5 w-4 sm:w-5 text-purple-500 ${focusRing} border-gray-300 rounded transition duration-300 checked:bg-gradient-to-r checked:from-purple-500 checked:to-indigo-500 checked:border-transparent`}
                  />
                  <label className={`ml-2 sm:ml-3 text-xs sm:text-sm md:text-base font-medium ${labelText} group-hover:text-purple-600 transition duration-300 cursor-pointer`}>
                    {option}
                  </label>
                </div>
              ))}
            </div>
            {errors.accessories && <p className={`${errorText} text-xs sm:text-sm mt-2`}>{errors.accessories.message}</p>}
          </section>

          {/* Submit Button */}
          <div className="text-center">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 ${buttonGradient} text-white font-semibold text-sm sm:text-base md:text-lg rounded-lg focus:outline-none focus:ring-2 ${focusRing} focus:ring-offset-2 transition duration-300 disabled:opacity-50`}
            >
              {isSubmitting ? "Submitting..." : "Start Your Journey"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingFormPage;

BookingFormPage.propTypes = {
  user: PropTypes.shape({
    _id: PropTypes.string,
    username: PropTypes.string,
    email: PropTypes.string,
    isAdmin: PropTypes.bool,
  }),
};