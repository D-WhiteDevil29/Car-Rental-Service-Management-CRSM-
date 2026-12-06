import { useState } from 'react';
import { storage } from '../components/FirebaseConfig.js';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
// import toast from 'react-hot-toast';
import { toast } from 'react-toastify';

const CarForm = () => {
  const [carData, setCarData] = useState({
    company: '',
    model: '',
    year: '',
    type: '',
    color: '',
    price_per_day: '',
    number_plate: '',
  });
  const [bannerImage, setBannerImage] = useState(null);
  const [bannerImagePreview, setBannerImagePreview] = useState('');
  const [images, setImages] = useState([]);
  const [imagesPreviews, setImagesPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCarData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (name === 'banner_image') {
      const file = files[0];
      setBannerImage(file);
      setBannerImagePreview(URL.createObjectURL(file));
    } else if (name === 'images') {
      const selectedImages = Array.from(files);
      setImages(selectedImages);
      setImagesPreviews(selectedImages.map((file) => URL.createObjectURL(file)));
    }
  };

  const handleImageRemove = (index) => {
    setImages(images.filter((_, i) => i !== index));
    setImagesPreviews(imagesPreviews.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let bannerImageUrl = '';
      if (bannerImage) {
        const bannerImageRef = ref(storage, `cars/${bannerImage.name}`);
        await uploadBytes(bannerImageRef, bannerImage);
        bannerImageUrl = await getDownloadURL(bannerImageRef);
      }

      const imageUrls = [];
      for (let img of images) {
        const imgRef = ref(storage, `cars/${img.name}`);
        await uploadBytes(imgRef, img);
        const imageUrl = await getDownloadURL(imgRef);
        imageUrls.push(imageUrl);
      }

      const response = await fetch('http://localhost:3000/admin/add-car', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...carData,
          banner_image_url: bannerImageUrl,
          images_urls: imageUrls,
        }),
      });

      if (!response.ok) {
        toast.error('Failed to submit car data !!!');
        throw new Error('Failed to submit car data');
      }

      toast.success('New car added successfully !!!');

      setCarData({
        company: '',
        model: '',
        year: '',
        type: '',
        color: '',
        price_per_day: '',
        number_plate: '',
      });
      setBannerImage(null);
      setBannerImagePreview('');
      setImages([]);
      setImagesPreviews([]);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-10 w-screen -mt-2 bg-gradient-to-b from-gray-900 via-purple-900 to-indigo-900 flex justify-center items-center">
      <form
        onSubmit={handleSubmit}
        className="bg-white bg-opacity-10 backdrop-blur-md p-6 md:p-10 rounded-2xl shadow-xl w-full md:w-3/4 lg:w-2/3 space-y-8 transform transition duration-700"
      >
        <h2 className="text-4xl font-extrabold text-white text-center drop-shadow-lg">Add New Car</h2>

        <div>
          <label className="block text-white font-semibold mb-2">Company</label>
          <input
            type="text"
            name="company"
            value={carData.company}
            onChange={handleChange}
            placeholder="Enter Company Name"
            className="w-full px-4 py-3 bg-gray-900 text-white placeholder-gray-500 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
            required
          />
        </div>

        <div>
          <label className="block text-white font-semibold mb-2">Model</label>
          <input
            type="text"
            name="model"
            value={carData.model}
            onChange={handleChange}
            placeholder="Enter Model"
            className="w-full px-4 py-3 bg-gray-900 text-white placeholder-gray-500 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
            required
          />
        </div>

        <div>
          <label className="block text-white font-semibold mb-2">Year</label>
          <input
            type="number"
            name="year"
            value={carData.year}
            onChange={handleChange}
            placeholder="Enter Year"
            className="w-full px-4 py-3 bg-gray-900 text-white placeholder-gray-500 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
            required
          />
        </div>

        <div>
          <label className="block text-white font-semibold mb-2">Type</label>
          <input
            type="text"
            name="type"
            value={carData.type}
            onChange={handleChange}
            placeholder="Enter Type"
            className="w-full px-4 py-3 bg-gray-900 text-white placeholder-gray-500 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
            required
          />
        </div>

        <div>
          <label className="block text-white font-semibold mb-2">Color</label>
          <input
            type="text"
            name="color"
            value={carData.color}
            onChange={handleChange}
            placeholder="Enter Color"
            className="w-full px-4 py-3 bg-gray-900 text-white placeholder-gray-500 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
            required
          />
        </div>

        <div>
          <label className="block text-white font-semibold mb-2">Price per Day</label>
          <input
            type="number"
            name="price_per_day"
            value={carData.price_per_day}
            onChange={handleChange}
            placeholder="Enter Price per Day"
            className="w-full px-4 py-3 bg-gray-900 text-white placeholder-gray-500 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
            required
          />
        </div>

        <div>
          <label className="block text-white font-semibold mb-2">Number Plate</label>
          <input
            type="text"
            name="number_plate"
            value={carData.number_plate}
            onChange={handleChange}
            placeholder="Enter Number Plate"
            className="w-full px-4 py-3 bg-gray-900 text-white placeholder-gray-500 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
            required
          />
        </div>

        <div>
          <label className="block text-white font-semibold mb-2">Banner Image</label>
          <input
            type="file"
            name="banner_image"
            onChange={handleFileChange}
            className="w-full px-4 py-3 bg-gray-900 text-white placeholder-gray-500 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
          />
          {bannerImagePreview && (
            <div className="relative mt-4">
              <img
                src={bannerImagePreview}
                alt="Banner Preview"
                className="w-full h-auto rounded-lg shadow-lg transform transition duration-500 hover:scale-105"
              />
              <button
                type="button"
                onClick={() => {
                  setBannerImage(null);
                  setBannerImagePreview('');
                }}
                className="absolute top-2 right-2 w-9 h-9 bg-red-500 text-white p-2 rounded-full hover:bg-red-700 transition duration-300"
              >
                &times;
              </button>
            </div>
          )}
        </div>

        <div>
          <label className="block text-white font-semibold mb-2">Car Images</label>
          <input
            type="file"
            name="images"
            multiple
            onChange={handleFileChange}
            className="w-full px-4 py-3 bg-gray-900 text-white placeholder-gray-500 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
            {imagesPreviews.map((preview, index) => (
              <div key={index} className="relative">
                <img
                  src={preview}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-auto rounded-lg shadow-lg transform transition duration-500 hover:scale-105"
                />
                <button
                  type="button"
                  onClick={() => handleImageRemove(index)}
                  className="absolute top-2 right-2 w-9 h-9 bg-red-500 text-white p-2 rounded-full hover:bg-red-700 transition duration-300"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className='flex text-center'>
        <button
          type="submit"
          className="w-full md:w-auto md:px-20 mx-auto py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300 transform hover:scale-105"
          disabled={loading}
        >
          {loading ? 'Submitting...' : 'Submit'}
        </button>
        </div>

        {error && (
          <p className="text-red-500 text-center font-semibold mt-4">
            {error}
          </p>
        )}
      </form>
    </div>
  );
};

export default CarForm;
