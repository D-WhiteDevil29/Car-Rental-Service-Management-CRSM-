import axios from 'axios';

const getUserProfile = async () => {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            return null;
        }
        const res = await axios.get('http://localhost:3000/api/auth/profile', {
            headers: { Authorization: `Bearer ${token}` },
        });
        return res.data;
    } catch (err) {
        // console.error('Get user profile error:', err);
        return null;
    }
};

export { getUserProfile };