/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';

import {
  Box,
  Flex,
  Text,
  Button,
  Stack,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Avatar,
  useDisclosure,
  Spacer,
} from '@chakra-ui/react';
import { ChevronDownIcon, HamburgerIcon } from '@chakra-ui/icons';
import { FaUser, FaSignOutAlt, FaTachometerAlt } from 'react-icons/fa';
import { motion } from 'framer-motion';
import '../assets/styles/MainNavbar.css';
import MainLogo from '../assets/images/CRSM_LOGO.png';
import { Link, useNavigate } from 'react-router-dom';
import { handleSuccess } from './msgHandler';
import { useLocation } from 'react-router-dom';


const MotionBox = motion(Box);
const MotionButton = motion(Button);
const MotionMenuList = motion(MenuList);

const MainNavbar = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loggedUser, setLoggedUser] = useState('');
  const navigate = useNavigate();
  const [scrolling, setScrolling] = useState(false);
  const location = useLocation();
  const [navDark, setNavDark] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolling(window.scrollY > 50);
    };

    // console.log(location.pathname);

    if(location.pathname !== '/'){
      setNavDark(true);
    }
    else
    {
      setNavDark(false);
    }
    

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
    

  }, [location.pathname]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(()=>{
    setLoggedUser(JSON.parse(localStorage.getItem('loggedInUser')));
    // console.log('Logged User: ', loggedUser);
    if(localStorage.getItem('loggedInUser') !== null){
      setIsLoggedIn(true);
    }
    else{
      setIsLoggedIn(false);
    }
  });

  const handleLogout = (e) =>{
    e.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('loggedInUser');
    handleSuccess("You've logged out successfully !!!");
    setTimeout(()=>{
      navigate('/');
      window.location.reload();
    }, 1000);
  }

  const navItemVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0 },
  };

  
  return (
    <Box className={`w-screen fixed items-center z-50 bg-transparent navbar ${scrolling ? 'navbar-scrolling' : ''} ${navDark ? 'darkbg': ''} ${isOpen ? 'darkbg': ''}`}>
      <Flex
        as="nav"
        py={0}
        px={6}
        justify="space-between"
        align="center"
        wrap="wrap"
        className="bg-transparent"
      >
        <Flex style={{width: 'auto'}} align="center" mr={5}>
          {/* <Text fontSize="xl" fontWeight="bold">
            
          </Text> */}
          <a href='/'><img src={MainLogo} className='w-28' alt="Let's Go" /></a>
        </Flex>
        <Spacer />
        <IconButton
          size="md"
          icon={isOpen ? <ChevronDownIcon /> : <HamburgerIcon />}
          aria-label="Open Menu"
          display={{ md: 'none' }}
          style={{background: isOpen ? '' :'transparent', border: isOpen ? '' : '2px solid rgba(59, 108, 255, 0.905)', color: 'rgba(59, 108, 255, 0.905)'}}
          onClick={isOpen ? onClose : onOpen}
        />
      
        <Stack
          as={motion.div}
          direction={{ base: 'column', md: 'row' }}
          display={{ base: isOpen ? 'block' : 'none', md: 'flex' }}
          width={{ base: 'full', md: 'auto' }}
          flexGrow={1}
          mt={{ base: 4, md: 0 }}
          className="gap-10 items-center md:gap-16 font-medium"
          initial="hidden"
          animate="visible"
          variants={navItemVariants}
          style={{display: isOpen ? 'flex': '', gap: isOpen ? '3rem': '1.5rem', paddingTop: isOpen ? '4rem' : '', alignItems: 'center', transform:'Translate(-50%, -50%)', paddingRight: isOpen ? '50px': ''}}
          transition={{ duration: 0.5, delayChildren: 0.2 }}
        >
          <MotionBox whileHover={{ scale: 1.1 }}>
            <a className="nav-item hover:text-blue-500 transition duration-300" href="/">Home</a>
          </MotionBox>
          <MotionBox whileHover={{ scale: 1.1 }}>
            <a className="nav-item hover:text-blue-500 transition duration-300" href="/about">About</a>
          </MotionBox>
          <MotionBox whileHover={{ scale: 1.1 }}>
            <a className="nav-item hover:text-blue-500 transition duration-300" href="/dashboard">Rent a car</a>
          </MotionBox>
          <MotionBox whileHover={{ scale: 1.1 }}>
            <a className="nav-item hover:text-blue-500 transition duration-300" href="/contact-us">Contact</a>
          </MotionBox>
          <Spacer />


          {isLoggedIn && (
            <>
            <Menu>
              <div className='flex w-auto flex-row justify-center items-center pl-8 gap-4 py-2'>
              <Text className='text-white'>{loggedUser ? loggedUser.username : ''}</Text>
              <MenuButton 
                    as={Button}
                    variant="link"
                    cursor="pointer"
                    style={{ display: 'flex', gap: '1rem', alignItems: 'center'}}>
                <Avatar size="sm" />
                <ChevronDownIcon ml={2} />
              </MenuButton>
              </div>
              
              <MotionMenuList initial="hidden" animate="visible" transition={{ duration: 0.3 }}>
                <Link to={'/profile'}>
                  <MenuItem>
                    <FaUser className="mr-2" /> My Profile
                  </MenuItem>
                </Link>
                <Link to={'/dashboard'}>
                  <MenuItem>
                    <FaTachometerAlt className="mr-2" /> Dashboard
                  </MenuItem>
                </Link>
                <MenuItem className='cursor-pointer' onClick={handleLogout}>
                  <FaSignOutAlt className="mr-2" /> Logout
                </MenuItem>
              </MotionMenuList>
            </Menu>
            </>
          )}

{!isLoggedIn && (
          <MotionButton
            bg="blue.500"
            color="white"
            _hover={{ bg: 'blue.700' }}
            className="mt-4 md:mt-0"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            to
            style={{marginBottom: isOpen ? '20px': '' , marginLeft: isOpen ? '35px' : ''}}
          >
            <a className='font-nomal' href='/login'>Sign In</a>
          </MotionButton>
        )}
        </Stack>
        
      </Flex>
    </Box>
  );
};

export default MainNavbar;
