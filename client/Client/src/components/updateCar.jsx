import { useState, useEffect } from 'react';
import { storage } from '../components/FirebaseConfig.js';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useParams, useNavigate } from 'react-router-dom';
// import toast from 'react-hot-toast';
import { toast } from 'react-toastify';

const UpdateCar = () => {
  const { carId } = useParams();
  const navigate = useNavigate();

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
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [updateBanner, setUpdateBanner] = useState(false);
  const [updateImages, setUpdateImages] = useState(false);

  useEffect(() => {
    // Fetch car data by carId and populate the form fields
    const fetchCarData = async () => {
      try {
        const response = await fetch(`http://localhost:3000/admin/cars/${carId}`);
        const data1 = await response.json();
        const data = await data1.car;
        console.log(data);
        

        setCarData({
          company: data.company,
          model: data.model,
          year: data.year,
          type: data.type,
          color: data.color,
          price_per_day: data.price_per_day,
          number_plate: data.number_plate,
        });
        setBannerImagePreview(data.banner_image);
        setExistingImages(data.images);

      } catch (error) {
        setError(error.message);
      }
    };

    fetchCarData();
  }, [carId, imagesPreviews, bannerImagePreview ]);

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

  const handleImageRemove = (index, fromExisting = false) => {
    if (fromExisting) {
      setExistingImages(existingImages.filter((_, i) => i !== index));
    } else {
      setImages(images.filter((_, i) => i !== index));
      setImagesPreviews(imagesPreviews.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let bannerImageUrl = bannerImagePreview;
      if (updateBanner && bannerImage) {
        const bannerImageRef = ref(storage, `cars/${bannerImage.name}`);
        await uploadBytes(bannerImageRef, bannerImage);
        bannerImageUrl = await getDownloadURL(bannerImageRef);
      }

      const imageUrls = [...existingImages];
      if (updateImages) {
        for (let img of images) {
          const imgRef = ref(storage, `cars/${img.name}`);
          await uploadBytes(imgRef, img);
          const imageUrl = await getDownloadURL(imgRef);
          imageUrls.push(imageUrl);
        }
      }

      const response = await fetch(`http://localhost:3000/admin/update-car/${carId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...carData,
          banner_image_url: bannerImageUrl,
          images_urls: imageUrls,
        }),
      });

      if (!response.ok) {
        toast.error('Failed to update car data !!!');
        throw new Error('Failed to update car data');
      }

      toast.success('Car updated successfully !!!');
      navigate(`/dashboard/${carId}`);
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
        <h2 className="text-4xl font-extrabold text-white text-center drop-shadow-lg">Update Car</h2>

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

        <div className="mt-4">
          <input
            type="checkbox"
            id="updateBanner"
            checked={updateBanner}
            onChange={(e) => setUpdateBanner(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="updateBanner" className="text-white font-semibold">Update Banner Image</label>
        </div>

        {updateBanner && (
          <div className="mt-4">
            <label className="block text-white font-semibold mb-2">Banner Image</label>
            <input
              type="file"
              name="banner_image"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full px-4 py-3 bg-gray-900 text-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
            />
            {bannerImagePreview && (
              <img src={bannerImagePreview} alt="Banner Preview" className="mt-4 rounded-lg w-full h-64 object-cover" />
            )}
          </div>
        )}

        <div className="mt-4">
          <input
            type="checkbox"
            id="updateImages"
            checked={updateImages}
            onChange={(e) => setUpdateImages(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="updateImages" className="text-white font-semibold">Update Car Images</label>
        </div>

        {updateImages && (
          <div className="mt-4">
            <label className="block text-white font-semibold mb-2">Car Images</label>
            <input
              type="file"
              name="images"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="w-full px-4 py-3 bg-gray-900 text-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-300"
            />

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {imagesPreviews && imagesPreviews.map((image, index) => (
                <div key={index} className="relative">
                  <img
                    src={image}
                    alt={`Car Preview ${index + 1}`}
                    className="rounded-lg w-full h-64 object-cover"
                  />
                  <button
                    type="button"
                    className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1"
                    onClick={() => handleImageRemove(index)}
                  >
                    X
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4">
          <h3 className="text-white font-semibold mb-2">Existing Car Images</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {existingImages && existingImages.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={image}
                  alt={`Existing Car Image ${index + 1}`}
                  className="rounded-lg w-full h-64 object-cover"
                />
                <button
                  type="button"
                  className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1"
                  onClick={() => handleImageRemove(index, true)}
                >
                  X
                </button>
              </div>
            ))}
          </div>
        </div>

        {error && <p className="text-red-500 text-center mt-4">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-purple-700 transition duration-300"
        >
          {loading ? 'Updating...' : 'Update Car'}
        </button>
      </form>
    </div>
  );
};

export default UpdateCar;
