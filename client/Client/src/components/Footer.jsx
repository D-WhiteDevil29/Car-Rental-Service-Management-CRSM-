import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
const Footer = () => {
  const location = useLocation();
  const [toggle, setToggle] = useState(false);
  const [, setPath] = useState('');

  useEffect(()=>{
    setPath(location.pathname);
    (location.pathname === '/') ? setToggle(true) : setToggle(false);
  },[location.pathname])




    return (
      <div className={`flex bottom-0 w-screen bg-red-500 z-30 ${(toggle) ? 'absolute': 'relative'}`}>
          <h1>Footer Component</h1>
        
      </div>
    )
  }
  
  export default Footer;