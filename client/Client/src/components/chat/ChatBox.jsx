// frontend/src/components/chat/ChatBox.jsx
import { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { useChat } from '../../context/ChatContext';
import Message from './Message';
import EmojiPicker from './EmojiPicker';
import { FaPaperclip, FaSmile, FaPaperPlane } from 'react-icons/fa';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../FirebaseConfig';

const ChatBox = ({ user }) => {
  const { activeChat, socket } = useChat();
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef(null);

  const handleSendMessage = () => {
    if (message.trim()) {
      socket.emit('sendMessage', {
        chatId: activeChat._id,
        senderId: user._id,
        content: message,
      });
      setMessage('');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const storageRef = ref(storage, `chat-media/${Date.now()}_${file.name}`);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);

        socket.emit('sendMessage', {
          chatId: activeChat._id,
          senderId: user._id,
          media: url,
          mediaType: file.type.startsWith('image') ? 'image' : 'video',
        });
      } catch (error) {
        console.error('File upload failed:', error);
      }
    }
  };

  return (
    <div className="chat-box">
      <div className="flex-1 overflow-y-auto p-4">
        {activeChat?.messages.map((msg) => (
          <Message key={msg._id} message={msg} user={user} />
        ))}
      </div>
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex items-center space-x-2">
          <FaPaperclip
            className="text-gray-500 cursor-pointer"
            onClick={() => fileInputRef.current.click()}
          />
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*,video/*"
            onChange={handleFileUpload}
          />
          <input
            type="text"
            className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
          />
          <FaSmile
            className="text-gray-500 cursor-pointer"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          />
          {showEmojiPicker && (
            <EmojiPicker
              onSelect={(emoji) => {
                setMessage((prev) => prev + emoji);
                setShowEmojiPicker(false);
              }}
            />
          )}
          <FaPaperPlane
            className="text-blue-500 cursor-pointer"
            onClick={handleSendMessage}
          />
        </div>
      </div>
    </div>
  );
};

ChatBox.propTypes = {
  user: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    isAdmin: PropTypes.bool.isRequired,
  }).isRequired,
};

export default ChatBox;