import api from '../api/axios';
export const getBooks = (params) => api.get('/books', { params }).then(({ data }) => data);
export const getBook = (id) => api.get(`/books/${id}`).then(({ data }) => data.data);
export const getCategories = () => api.get('/categories').then(({ data }) => data.data);
