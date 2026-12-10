
import axios from "axios";

// Use the online API address when deployed.
// Fall back to the local Django server during development.
const baseURL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000/api/";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the access token to protected requests
api.interceptors.request.use(
  (config) => {
    const isAuthRequest =
      config.url?.includes("accounts/login/") ||
      config.url?.includes("accounts/register/") ||
      config.url?.includes("accounts/token/refresh/");

    if (!isAuthRequest) {
      const token = localStorage.getItem("access_token");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Automatically refresh expired access tokens
let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    const isAuthRequest =
      originalRequest?.url?.includes("accounts/login/") ||
      originalRequest?.url?.includes("accounts/register/") ||
      originalRequest?.url?.includes("accounts/token/refresh/");

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRequest
    ) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem("refresh_token");

      if (!refreshToken) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";

        return Promise.reject(error);
      }

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              `${baseURL}accounts/token/refresh/`,
              { refresh: refreshToken }
            )
            .then((response) => {
              const newAccessToken = response.data.access;

              localStorage.setItem("access_token", newAccessToken);

              if (response.data.refresh) {
                localStorage.setItem(
                  "refresh_token",
                  response.data.refresh
                );
              }

              return newAccessToken;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newAccessToken = await refreshPromise;

        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");

        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
