import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css';
import { Toaster } from 'react-hot-toast';
import { ChakraProvider } from '@chakra-ui/react';
import { UserProvider } from './context/UserContext.jsx';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';




ReactDOM.createRoot(document.getElementById('root')).render(
  <ChakraProvider>
    <UserProvider>
      <Toaster />
      <ToastContainer />
      <App />
    </UserProvider>
  </ChakraProvider>
)
