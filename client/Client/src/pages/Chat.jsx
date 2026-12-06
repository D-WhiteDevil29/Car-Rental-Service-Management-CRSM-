// frontend/src/pages/Chat.jsx
import PropTypes from 'prop-types';
import ChatList from '../components/chat/ChatList';
import ChatBox from '../components/chat/ChatBox';

const Chat = ({ user }) => {
  return (
    <div className="chat-container">
      <ChatList user={user} />
      <ChatBox user={user} />
    </div>
  );
};

Chat.propTypes = {
  user: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    isAdmin: PropTypes.bool.isRequired,
  }).isRequired,
};

export default Chat;