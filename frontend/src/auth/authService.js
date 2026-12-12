
import api from '../api/axios';

const register = async (userData) => {
    const response = await api.post('accounts/register/', userData);
    return response.data;
};

const login = async (credentials) => {
    const response = await api.post('accounts/login/', credentials);

    if (response.data.access) {
        localStorage.setItem('access_token', response.data.access);
        localStorage.setItem('refresh_token', response.data.refresh);
        localStorage.setItem(
            'user_data',
            JSON.stringify(response.data.user)
        );
    }

    return response.data;
};

const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');
    localStorage.removeItem('user_data');
};

const authService = {
    register,
    login,
    logout,
};

export default authService;
