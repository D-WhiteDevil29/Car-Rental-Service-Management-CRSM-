import PropTypes from "prop-types";
import { createContext, useState, useContext } from "react";

// Create the context
const UserContext = createContext();

// Create a provider component
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Store user info

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};

// Define prop types for validation
UserProvider.propTypes = {
    children: PropTypes.node.isRequired,
  };

// Custom hook to use UserContext
export const useUser = () => useContext(UserContext);
