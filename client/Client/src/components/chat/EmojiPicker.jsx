// frontend/src/components/chat/EmojiPicker.jsx
import PropTypes from 'prop-types';
import Picker from '@emoji-mart/react';

const EmojiPicker = ({ onSelect }) => {
  return (
    <div className="absolute bottom-16">
      <Picker onEmojiSelect={(emoji) => onSelect(emoji.native)} />
    </div>
  );
};

EmojiPicker.propTypes = {
  onSelect: PropTypes.func.isRequired,
};

export default EmojiPicker;