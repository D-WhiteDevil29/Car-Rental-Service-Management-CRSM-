import { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Flex,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Text,
  Link,
  Checkbox,
  InputGroup,
  InputRightElement,
  IconButton,
  useColorModeValue,
} from '@chakra-ui/react';
import { EmailIcon, ViewIcon, ViewOffIcon} from '@chakra-ui/icons';
import { motion } from 'framer-motion';
import bgImg from '../assets/images/MainPageCarNBG.png';
import bgImgLeft from '../assets/images/MainPageCarRightNBG.png';
import { useNavigate } from 'react-router-dom';
import { handleError, handleSuccess } from '../components/msgHandler.jsx';
import { useUser } from '../context/UserContext.jsx';
// import { toast } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [secretKey, setSecretKey] = useState('');
  const { setUser } = useUser();
  const navigate = useNavigate();

  const handleReload = () => {
    window.location.reload();
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      handleError("All credentials are required !!!");
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();
      const { success, message, jwtToken, user, error } = result;

      if (success) {
        handleSuccess(message);

        // Store token and user data
        localStorage.setItem("token", jwtToken);
        localStorage.setItem("loggedInUser", JSON.stringify(user));

        // Set user globally
        setUser(user);
        console.log("User after login: ", user);

        // Redirect and reload
        setTimeout(() => {
          navigate("/");
          handleReload();
        }, 1000);
      } else {
        handleError(error?.details?.[0]?.message || message || "Login failed!");
      }
    } catch (err) {
      handleError("Error while logging in...!!!");
      console.error("Login error:", err);
    }
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className='flex flex-col w-screen relative'>
      <motion.div
        className="absolute inset-0 bg-contain bg-no-repeat bg-left"
        style={{ backgroundImage: `url(${bgImg})` }}
        initial={{ opacity: 0, scale: 0.4, x: 400 }}
        animate={{ opacity: 1, scale: 1.05, x: 80 }}
        transition={{ duration: 1.5, delay: 0.5 }}
      />
      <motion.div
        className="absolute inset-0 bg-contain bg-no-repeat bg-right"
        style={{ backgroundImage: `url(${bgImgLeft})` }}
        initial={{ opacity: 0, scale: 0.4, x: -400 }}
        animate={{ opacity: 1, scale: 1.05, x: -80 }}
        transition={{ duration: 1.5, delay: 0.5 }}
      />
      <Container maxW="md" py={{ base: 12, md: 24 }} px={{ base: 4, sm: 8 }} zIndex={1}>
        <Flex
          bg={useColorModeValue('white', 'gray.700')}
          rounded="lg"
          p={8}
          direction="column"
          as={motion.div}
          initial={{ opacity: 0, scale: 0.2 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1 }}
        >
          <Heading fontSize="3xl" fontFamily={'Poppins'} textAlign="center" mb={8}>
            Sign in here
          </Heading>
          <Box as="form" onSubmit={handleLogin} width="100%">
            <VStack spacing={4} align="stretch">
              <FormControl id="email">
                <FormLabel>Email</FormLabel>
                <InputGroup>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                  />
                  <InputRightElement>
                    <EmailIcon color="blue.500" />
                  </InputRightElement>
                </InputGroup>
              </FormControl>
              <FormControl id="password">
                <FormLabel>Password</FormLabel>
                <InputGroup>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                  />
                  <InputRightElement h="full">
                    <IconButton
                      variant="ghost"
                      onClick={toggleShowPassword}
                      icon={showPassword ? <ViewOffIcon /> : <ViewIcon />}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    />
                  </InputRightElement>
                </InputGroup>
              </FormControl>
              <FormControl id="isAdmin">
                <Checkbox isChecked={isAdmin} onChange={(e) => setIsAdmin(e.target.checked)}>
                  Are you an Admin?
                </Checkbox>
              </FormControl>
              {isAdmin && (
                <FormControl id="secretKey" isRequired>
                  <FormLabel>Secret Key</FormLabel>
                  <Input
                    type="text"
                    value={secretKey}
                    onChange={(e) => setSecretKey(e.target.value)}
                    placeholder="Enter your secret key"
                  />
                </FormControl>
              )}
              <Button colorScheme="blue" type="submit" width="full" mt={4}>
                Sign In
              </Button>
            </VStack>
          </Box>
          <Text mt={4} textAlign="center">
            Don&apos;t have an account?{' '}
            <Link color="blue.500" href="/sign-up">
              Sign Up
            </Link>
          </Text>
        </Flex>
      </Container>
      {/* <Footer/> */}
    </div>
  );
};

export default Login;
