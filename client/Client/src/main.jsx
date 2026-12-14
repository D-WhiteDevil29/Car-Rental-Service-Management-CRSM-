import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

import { ThemeProvider }  from './context/ThemeContext.jsx';
import { UserProvider }   from './context/UserContext.jsx';
import { Toaster }        from './components/ui/index.js';

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <UserProvider>
      {/* Single, theme-aware toast provider — replaces both react-toastify and bare react-hot-toast */}
      <Toaster />
      <App />
    </UserProvider>
  </ThemeProvider>
);
