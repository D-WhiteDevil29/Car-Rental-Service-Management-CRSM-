import { API_URL } from '../App.jsx';
// frontend/src/components/chat/ChatList.jsx
import { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useChat } from '../../context/ChatContext';
import axios from 'axios';
import { FaUserCircle } from 'react-icons/fa';

const ChatList = ({ user }) => {
  const { chats, setChats, setActiveChat } = useChat();

  useEffect(() => {
    const fetchChats = async () => {
      const res = await axios.get(`${API_URL}/api/chat/list/${user._id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setChats(res.data);
    };
    fetchChats();
  }, [user._id, setChats]);

  return (
    <div className="chat-list">
      {chats.map((chat) => (
        <div
          key={chat._id}
          className="flex items-center p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50"
          onClick={() => setActiveChat(chat)}
        >
          <FaUserCircle className="w-10 h-10 text-gray-400" />
          <div className="ml-3">
            <p className="font-semibold">
              {chat.participants.find((p) => p._id !== user._id).username}
            </p>
            <p className="text-sm text-gray-600 truncate">{chat.lastMessage}</p>
          </div>
          {chat.unreadCount > 0 && (
            <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-1">
              {chat.unreadCount}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};

ChatList.propTypes = {
  user: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    isAdmin: PropTypes.bool.isRequired,
  }).isRequired,
};

export default ChatList;