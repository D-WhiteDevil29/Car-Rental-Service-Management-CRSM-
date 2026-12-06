import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faUser,
    faEnvelope,
    faIdCard,
    faCar,
    faIdBadge,
    faEdit,
    faSave,
    faSun,
    faMoon,
} from "@fortawesome/free-solid-svg-icons";

const UserProfile = () => {
    const [editMode, setEditMode] = useState(false);
    const [theme, setTheme] = useState("light");
    const [userData, setUserData] = useState(null);
    const [errors, setErrors] = useState({});

    // Retrieve user ID from localStorage
    const userId = JSON.parse(localStorage.getItem("loggedInUser"))._id;

    // Fetch user data from API
    useEffect(() => {
        if (!userId) {
            console.error("No logged-in user found");
            return;
        }

        const fetchUserData = async () => {
            try {
                const response = await fetch(`http://localhost:3000/auth/current-user/${userId}`, {
                    credentials: "include",
                });

                if (!response.ok) throw new Error("Failed to fetch user data");

                const data = await response.json();
                setUserData(data.user);
                console.log("user: ", userData);
            } catch (error) {
                console.error("Error fetching user data:", error);
            }
        };

        fetchUserData();
    }, [userId]);

    // Toggle Theme
    const toggleTheme = () => {
        setTheme((prev) => (prev === "light" ? "dark" : "light"));
    };

    // Handle Input Change
    const handleChange = (e) => {
        const { name, value } = e.target;
        setUserData({ ...userData, [name]: value });
    };

    // Validate Inputs
    const validateInput = () => {
        let tempErrors = {};

        if (!/^\d{12}$/.test(userData.aadhar)) {
            tempErrors.aadhar = "Invalid Aadhaar number. It must be 12 digits.";
        }
        if (!/^[A-Z]{2}\d{2}[A-Z]{0,2}\d{4}$/.test(userData.rc)) {
            tempErrors.rc = "Invalid RC number. Format: 'MH12AB1234'.";
        }
        if (!/^[A-Z]{2}\d{12}$/.test(userData.license)) {
            tempErrors.license = "Invalid License. Format: 'DL123456789012'.";
        }

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    // Save Changes
    const handleSave = async () => {
        if (validateInput()) {
            try {
                const response = await fetch(`http://localhost:5000/api/users/update/${userId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(userData),
                });

                if (!response.ok) throw new Error("Failed to update user data");

                setEditMode(false);
            } catch (error) {
                console.error("Error updating user data:", error);
            }
        }
    };

    if (!userData) {
        return <div className="text-center mt-10 text-lg">Loading user data...</div>;
    }

    return (
        <div className={`min-h-screen w-screen -mt-4 transition-all ${theme === "dark" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-800"}`}>
            {/* Theme Toggle */}
            <div className="flex justify-center py-6">
                <div className="flex items-center space-x-4 bg-white dark:bg-gray-800 shadow-md rounded-full px-6 py-3">
                    <FontAwesomeIcon icon={faSun} className={`text-xl ${theme === "light" ? "text-yellow-600" : "text-gray-400"}`} />
                    <button onClick={toggleTheme} className="relative w-12 h-6 bg-gray-300 dark:bg-gray-600 rounded-full cursor-pointer transition">
                        <span className={`absolute w-6 h-6 bg-white dark:bg-gray-800 rounded-full top-0 transition-all ${theme === "light" ? "left-0" : "left-6"}`} />
                    </button>
                    <FontAwesomeIcon icon={faMoon} className={`text-xl ${theme === "dark" ? "text-slate-50" : "text-gray-500"}`} />
                </div>
            </div>

            {/* Profile Card */}
            <div className="max-w-4xl mx-auto px-4 md:px-6 py-8">
                <div className={`rounded-lg shadow-lg overflow-hidden transition-all ${theme === "dark" ? "bg-gray-800 text-gray-300" : "bg-white text-gray-700"}`}>
                    {/* Header */}
                    <div className={`p-6 text-center text-white ${theme === "dark" ? "bg-gradient-to-r from-gray-700 to-gray-900" : "bg-gradient-to-r from-blue-500 to-indigo-600"}`}>
                        <h1 className="text-2xl font-bold">{userData.username}</h1>
                        <p className="text-sm">{userData.email}</p>
                    </div>

                    {/* Profile Details */}
                    <div className="p-6 md:flex md:space-x-6">
                        {/* Avatar */}
                        <div className="flex flex-col items-center md:w-1/3 mb-6 md:mb-0">
                            <img src={userData.avatar} alt="Avatar" className={`w-32 h-32 rounded-full border-4 shadow-lg ${theme === "dark" ? "border-gray-700" : "border-blue-500"}`} />
                            <button className={`mt-4 px-4 py-2 rounded-lg shadow-md transition ${theme === "dark" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-blue-500 hover:bg-blue-600 text-white"}`} onClick={() => setEditMode(true)}>
                                <FontAwesomeIcon icon={faEdit} className="mr-2" />
                                Edit Profile
                            </button>
                        </div>

                        {/* User Info */}
                        <div className="flex-1">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {[
                                    { label: "Username", name: "username", icon: faUser },
                                    { label: "Email", name: "email", icon: faEnvelope },
                                    { label: "Aadhar", name: "aadhar", icon: faIdCard },
                                    { label: "RC Number", name: "rc", icon: faCar },
                                    { label: "License", name: "license", icon: faIdBadge },
                                ].map((field) => (
                                    <div key={field.name}>
                                        <label className="block text-sm font-medium mb-1">{field.label}</label>
                                        <div className="flex items-center">
                                            <FontAwesomeIcon icon={field.icon} className="text-gray-400 mr-3" />
                                            <input type="text" name={field.name} value={userData[field.name]} disabled={!editMode} onChange={handleChange} className={`w-full px-4 py-2 rounded-md shadow-sm border transition ${editMode ? theme === "dark" ? "bg-gray-700 border-gray-600 text-gray-50 focus:ring-2 focus:ring-blue-500" : "bg-white border-gray-300 text-gray-800 focus:ring-2 focus:ring-blue-500" : "cursor-not-allowed"}`} />
                                        </div>
                                        {errors[field.name] && <p className="text-red-500 text-sm mt-1">{errors[field.name]}</p>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    {editMode && (
                        <div className="flex justify-center space-x-4 py-4">
                            <button onClick={handleSave} className="px-6 py-2 bg-green-500 text-white rounded-lg shadow-md hover:bg-green-600 transition">
                                <FontAwesomeIcon icon={faSave} className="mr-2" />
                                Save Changes
                            </button>
                            <button onClick={() => setEditMode(false)} className="px-6 py-2 bg-red-500 text-white rounded-lg shadow-md hover:bg-red-600 transition">
                                Cancel
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserProfile;
