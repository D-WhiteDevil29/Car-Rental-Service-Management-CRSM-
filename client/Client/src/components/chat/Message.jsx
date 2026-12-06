// frontend/src/components/chat/Message.jsx
import { useState } from 'react';
import PropTypes from 'prop-types';
import { useChat } from '../../context/ChatContext';
import { FaEdit, FaTrash } from 'react-icons/fa';

const Message = ({ message, user }) => {
  const { socket } = useChat();
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(message.content);

  const handleEdit = () => {
    if (isEditing) {
      socket.emit('editMessage', {
        chatId: message.chatId,
        messageId: message._id,
        newContent: editedContent,
      });
    }
    setIsEditing(!isEditing);
  };

  const handleDelete = () => {
    socket.emit('deleteMessage', {
      chatId: message.chatId,
      messageId: message._id,
    });
  };

  if (message.deleted) return null;

  return (
    <div
      className={`message-bubble ${message.sender._id === user._id ? 'sent' : 'received'}`}
    >
      {message.media && (
        <div>
          {message.mediaType === 'image' ? (
            <img src={message.media} alt="media" className="max-w-full rounded-lg" />
          ) : (
            <video src={message.media} controls className="max-w-full rounded-lg" />
          )}
        </div>
      )}
      {message.content && (
        <>
          {isEditing ? (
            <input
              type="text"
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className="w-full p-1 border rounded"
            />
          ) : (
            <p>{message.content}</p>
          )}
        </>
      )}
      {message.emoji && <span>{message.emoji}</span>}
      {message.sender._id === user._id && (
        <div className="flex space-x-2 mt-1">
          {(Date.now() - new Date(message.timestamp)) <= 3 * 60 * 1000 && (
            <FaEdit className="text-gray-500 cursor-pointer" onClick={handleEdit} />
          )}
          <FaTrash className="text-gray-500 cursor-pointer" onClick={handleDelete} />
        </div>
      )}
      {message.edited && <span className="text-xs text-gray-500">(edited)</span>}
    </div>
  );
};

Message.propTypes = {
  message: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    chatId: PropTypes.string,
    sender: PropTypes.shape({
      _id: PropTypes.string.isRequired,
      username: PropTypes.string.isRequired,
    }).isRequired,
    content: PropTypes.string,
    media: PropTypes.string,
    mediaType: PropTypes.oneOf(['image', 'video', null]),
    emoji: PropTypes.string,
    edited: PropTypes.bool,
    deleted: PropTypes.bool,
    timestamp: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.instanceOf(Date),
    ]).isRequired,
  }).isRequired,
  user: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    isAdmin: PropTypes.bool.isRequired,
  }).isRequired,
};

export default Message;