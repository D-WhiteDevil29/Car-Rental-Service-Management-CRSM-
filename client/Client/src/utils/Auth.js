import { API_URL } from '../App.jsx';
import axios from 'axios';

const getUserProfile = async () => {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            return null;
        }
        const res = await axios.get(API_URL + '/api/auth/profile', {
            headers: { Authorization: `Bearer ${token}` },
        });
        return res.data;
    } catch (err) {
        // console.error('Get user profile error:', err);
        return null;
    }
};

export { getUserProfile };