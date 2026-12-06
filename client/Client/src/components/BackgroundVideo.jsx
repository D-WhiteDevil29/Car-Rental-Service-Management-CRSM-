import '../assets/styles/backgroundVideo.css';
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import homeBg from '../assets/images/Home-bg.jpg';

const BackgroundVideo = ({ fallbackImage = homeBg }) => {
  const [error, setError] = useState(null);

  // Log props and check image accessibility
  useEffect(() => {
    console.log('BackgroundVideo props:', { fallbackImage });
    if (!fallbackImage || typeof fallbackImage !== 'string' || fallbackImage.trim() === '') {
      console.error('Invalid fallbackImage:', fallbackImage);
      setError('Invalid or missing fallback image');
      return;
    }

    // Test image accessibility
    const img = new Image();
    img.src = fallbackImage;
    img.onload = () => {
      console.log('Fallback image accessible:', fallbackImage);
      setError(null);
    };
    img.onerror = () => {
      console.error('Fallback image failed to load:', fallbackImage);
      setError('Failed to load fallback image');
    };

    // Additional fetch check for debugging
    fetch(fallbackImage, { method: 'HEAD' })
      .then((response) => {
        if (!response.ok) {
          console.error('Fetch failed for fallback image:', { status: response.status, fallbackImage });
          setError(`Fallback image inaccessible (Status: ${response.status})`);
        } else {
          console.log('Fetch succeeded for fallback image:', fallbackImage);
        }
      })
      .catch((err) => {
        console.error('Fetch error for fallback image:', err);
        setError('Error accessing fallback image');
      });
  }, [fallbackImage]);

  return (
    <div className="video-container">
      <img
        src={error ? '/path/to/default-fallback.jpg' : fallbackImage} // Use a default fallback if error
        alt="Background"
        className="video-bg object-cover "
        onError={() => {
          console.error('Image failed to render:', fallbackImage);
          setError('Image failed to render');
        }}
      />
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

BackgroundVideo.propTypes = {
  fallbackImage: PropTypes.string,
};

export default BackgroundVideo;