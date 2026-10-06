import api from '../api/axios';
export const createOrder = (payload) => api.post('/orders', payload).then(({ data }) => data.data);
export const getMyOrders = () => api.get('/orders/my-orders').then(({ data }) => data.data);
