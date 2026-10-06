import api from '../api/axios';
export const updateProfile = (payload) => api.patch('/users/me', payload).then(({ data }) => data);
