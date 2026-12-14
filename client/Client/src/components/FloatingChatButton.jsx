import { API_URL } from '../App.jsx';
// frontend/src/components/FloatingChatButton.jsx
import { useState, useEffect } from 'react';
// import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaComment } from 'react-icons/fa';
import { useChat } from '../context/ChatContext';

const FloatingChatButton = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { setActiveChat, setChats } = useChat();

  useEffect(() => {
    const storedUser = localStorage.getItem('loggedInUser');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse loggedInUser from localStorage:', error);
      }
    }
  }, []);

  const startChat = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const response = await axios.post(
        API_URL + '/api/chat/start',
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const newChat = response.data;
      setActiveChat(newChat);
      setChats((prev) => {
        if (!prev.find((c) => c._id === newChat._id)) {
          return [...prev, newChat];
        }
        return prev;
      });
      navigate('/chat', { state: { chatId: newChat._id } });
    } catch (error) {
      console.error('Failed to start chat:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('loggedInUser');
        navigate('/login');
      } else {
        alert('Unable to start chat. Please try again later.');
      }
    }
  };

  if (!user) return null;

  return (
    <button
      onClick={startChat}
      className="fixed bottom-4 right-4 bg-blue-500 text-white p-4 rounded-full shadow-lg hover:bg-blue-600"
    >
      <FaComment className="text-xl" />
    </button>
  );
};

FloatingChatButton.propTypes = {};

export default FloatingChatButton;