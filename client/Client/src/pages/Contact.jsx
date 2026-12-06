import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faMapMarkerAlt,
    faEnvelope,
    faPhone,
    faSun,
    faMoon,
    faPaperPlane,
    faUser,
    faComment
} from '@fortawesome/free-solid-svg-icons';
import '../assets/styles/contact.css';

const ContactPage = () => {
    const [theme, setTheme] = useState('light');
    const [formData, setFormData] = useState({ name: '', email: '', message: '' });
    const [isSubmitted, setIsSubmitted] = useState(false);

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:3001/api/send-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });
            if (response.ok) {
                setIsSubmitted(true);
                setTimeout(() => setIsSubmitted(false), 3000);
                setFormData({ name: '', email: '', message: '' });
            } else {
                const errorData = await response.json();
                console.error('Failed to send email:', errorData.message || 'Unknown error');
                alert('Failed to send email. Please try again.');
            }
        } catch (error) {
            console.error('Error:', error.message);
            alert('An error occurred. Please try again later.');
        }
    };

    return (
        <div className={`min-h-screen -mt-4 w-screen ${theme === 'light' ? 'bg-gradient-to-br from-gray-100 to-gray-200' : 'bg-gradient-to-br from-gray-900 to-gray-800'} ${theme === 'light' ? 'text-gray-900' : 'text-gray-100'}`}>
            {/* Theme toggle */}
            <button
                onClick={toggleTheme}
                className={`fixed z-50 top-36 right-4 py-2 px-3 rounded-lg ${theme === 'light' ? 'bg-gray-800 text-yellow-400' : 'bg-yellow-400 text-gray-900'} shadow-md hover:scale-105 transition-transform duration-200`}
                aria-label="Toggle dark mode"
            >
                <FontAwesomeIcon icon={theme === 'light' ? faMoon : faSun} className="h-4 w-4" />
                <span className="text-sm font-medium ml-2">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            </button>

            {/* Main content */}
            <div className="container mx-auto px-4 py-8 max-w-6xl">
                {/* Header section */}
                <div className="text-center mb-12">
                    <h1 className="text-3xl sm:text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-600">
                        Get in Touch
                    </h1>
                    <p className={`text-base sm:text-lg max-w-2xl mx-auto ${theme === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                        Reach out to our team for any inquiries, and we&apos;ll respond promptly.
                    </p>
                </div>

                {/* Contact content - split layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left side - Contact info */}
                    <div className={`rounded-2xl p-6 ${theme === 'light' ? 'bg-white/95 backdrop-blur-sm' : 'bg-gray-800/95 backdrop-blur-sm'} shadow-lg`}>
                        <div className="mb-8">
                            <h2 className="text-2xl sm:text-3xl font-bold mb-4 flex items-center">
                                <span className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white mr-3">
                                    <FontAwesomeIcon icon={faMapMarkerAlt} className="h-4" />
                                </span>
                                Our Location
                            </h2>
                            <p className="text-base sm:text-lg pl-11">Grande View 7, Phase 3, A Building, Ambegaon Budruk, Pune, Maharashtra 413512</p>
                        </div>

                        <div className="mb-8">
                            <h2 className="text-2xl sm:text-3xl font-bold mb-4 flex items-center">
                                <span className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white mr-3">
                                        <FontAwesomeIcon icon={faEnvelope} className="h-4" />
                                </span>
                                    Email Us
                            </h2>
                            <p className="text-base sm:text-lg pl-11">
                                <a href="mailto:support@rentcars.com" className="hover:text-blue-500 transition-colors duration-300 block mb-1">
                                    support@rentcars.com
                                </a>
                                <a href="mailto:sales@rentcars.com" className="hover:text-blue-500 transition-colors duration-300">
                                    sales@rentcars.com
                                </a>
                            </p>
                        </div>

                        <div className="mb-6">
                            <h2 className="text-2xl sm:text-3xl font-bold mb-4 flex items-center">
                                <span className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white mr-3">
                                    <FontAwesomeIcon icon={faPhone} className="h-4" />
                                </span>
                                Call Us
                            </h2>
                            <p className="text-base sm:text-lg pl-11">
                                <a href="tel:+917770014801" className="hover:text-blue-500 transition-colors duration-300 block mb-1">
                                    +91 7770014801
                                </a>
                                <a href="tel:+917770022801" className="hover:text-blue-500 transition-colors duration-300">
                                    +91 7770022801
                                </a>
                            </p>
                        </div>

                        {/* Decorative Elements */}
                        <div className="hidden lg:block relative">
                            <div className={`absolute -bottom-8 -left-8 w-32 h-32 rounded-full ${theme === 'light' ? 'bg-blue-100' : 'bg-blue-900'} opacity-40`}></div>
                            <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full ${theme === 'light' ? 'bg-green-100' : 'bg-green-900'} opacity-30`}></div>
                        </div>
                    </div>

                    {/* Right side - Contact form */}
                    <div className={`rounded-lg p-6 ${theme === 'light' ? 'bg-white' : 'bg-gray-800/95 backdrop-blur-sm'} shadow-lg`}>
                        {isSubmitted ? (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
                                    <FontAwesomeIcon icon={faPaperPlane} className="text-green-500 text-2xl" />
                                </div>
                                <h3 className="text-xl sm:text-2xl font-bold mb-3">Message Received!</h3>
                                <p className="text-base sm:text-base text-gray-600">We&apos;ll respond within 24 hours.</p>
                            </div>
                        ) : (
                            <>
                                <h2 className="text-2xl sm:text-3xl font-bold mb-6">Contact Form</h2>
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div>
                                        <label className="block text-sm sm:text-base font-semibold mb-2" htmlFor="name">
                                            <FontAwesomeIcon icon={faUser} className="mr-2 text-blue-500" />
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className={`w-full p-3 border-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-transparent text-sm sm:text-base ${theme === 'light' ? 'border-gray-400 bg-white' : 'border-gray-600 bg-gray-700'}`}
                                            placeholder="Enter your full name"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm sm:text-base font-semibold mb-2" htmlFor="email">
                                            <FontAwesomeIcon icon={faEnvelope} className="mr-2 text-blue-500" />
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className={`w-full p-3 border-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-transparent text-sm sm:text-base ${theme === 'light' ? 'border-gray-400 bg-white' : 'border-gray-600 bg-gray-700'}`}
                                            placeholder="Enter your email"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm sm:text-base font-semibold mb-2" htmlFor="message">
                                            <FontAwesomeIcon icon={faComment} className="mr-2 text-blue-500" />
                                            Your Message
                                        </label>
                                        <textarea
                                            id="message"
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            className={`w-full p-3 border-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-transparent text-sm sm:text-base ${theme === 'light' ? 'border-gray-400 bg-white' : 'border-gray-600 bg-gray-700'}`}
                                            rows="5"
                                            placeholder="Your message here"
                                            required
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        className={`w-full py-3 px-6 rounded-lg text-base font-semibold transition-all duration-300 hover:scale-[1.01] ${theme === 'light' ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:from-blue-700 hover:to-cyan-600 shadow-md' : 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white hover:from-blue-600 hover:to-cyan-500 shadow-md'}`}
                                    >
                                        <FontAwesomeIcon icon={faPaperPlane} className="mr-2" />
                                        Send Message
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>

                {/* Map Section */}
                <div className={`mt-12 rounded-xl overflow-hidden shadow-lg ${theme === 'light' ? 'bg-white' : 'bg-gray-800'}`}>
                    <div className="h-[300px] sm:h-[400px] w-full">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3784.494071046257!2d73.82993227496142!3d18.461266482620854!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc295231100e395%3A0x72d43f2b3cea1a67!2sGrande%20View%207%20Phase%203%20(%20GV7%20Phase%203)!5e0!3m2!1sen!2sin!4v1743323413616!5m2!1sen!2sin"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                            className={`${theme === 'dark' ? 'grayscale-[50%] invert-[90%]' : ''}`}
                            title="Google Maps Location"
                        ></iframe>
                    </div>
                </div>

                {/* Address and Button Section */}
                <div className={`mt-6 p-4 rounded-xl ${theme === 'light' ? 'bg-white' : 'bg-gray-800'} flex flex-col sm:flex-row justify-between items-center gap-4`}>
                    <div className={`${theme === 'light' ? 'text-gray-600' : 'text-gray-100'}`}>
                        <h3 className="text-lg sm:text-xl font-bold mb-1">Our Headquarters</h3>
                        <p className="text-base">Grande View 7, Phase 3, A Building, Ambegaon Budruk, Pune, Maharashtra 413512</p>
                    </div>
                    <a
                        href="https://maps.app.goo.gl/UyEcqmqL9PJHMjbM9"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`px-4 py-2 rounded-lg text-sm sm:text-base font-medium ${theme === 'light' ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'} hover:bg-blue-700 transition-colors duration-300 shadow-md`}
                    >
                        Open in Maps
                    </a>
                </div>
            </div>
        </div>
    );
};

export default ContactPage;