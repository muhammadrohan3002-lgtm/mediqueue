import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'mediqueue-access-token';

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  console.error(
    '[MediQueue] VITE_API_URL is not configured in production build; defaulting to local fallback URL.'
  );
}

const apiBaseUrl = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.VITE_API_PORT ? `http://localhost:${import.meta.env.VITE_API_PORT}` : 'http://localhost:5000')
)
  .trim()
  .replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Extracts a friendly error message from Axios or standard errors.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message) return error.message;
  return fallback;
}

/**
 * Uploads an image file to ImgBB when `VITE_IMGBB_API_KEY` is configured.
 */
export async function uploadImageToImgBB(file) {
  const apiKey = (import.meta.env.VITE_IMGBB_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('ImgBB API key is not configured in .env. Please paste an ImgBB/PostImage URL directly.');
  }
  const formData = new FormData();
  formData.append('image', file);
  const response = await axios.post(`https://api.imgbb.com/1/upload?key=${apiKey}`, formData);
  const url = response?.data?.data?.display_url || response?.data?.data?.url;
  if (!url) throw new Error('Failed to retrieve uploaded image URL from ImgBB.');
  return url;
}
