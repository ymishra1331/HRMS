import axios from "axios";
import {
  getRefreshToken,
  setAccessToken,
  clearAccessToken,
  clearRefreshToken,
} from "./auth";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let queue: ((token: string) => void)[] = [];

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;

    if (err.response?.status === 401 && !original._retry && original.url !== "/auth/login") {
      original._retry = true;
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        clearAccessToken();
        clearRefreshToken();
        return Promise.reject(err);
      }

      if (isRefreshing) {
        return new Promise((resolve) => {
          queue.push((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            resolve(api(original));
          });
        });
      }

      isRefreshing = true;

      try {
        const res = await api.post("/auth/refresh", { refreshToken });

        const newToken = res.data.access_token;
        setAccessToken(newToken);

        queue.forEach((cb) => cb(newToken));
        queue = [];
        isRefreshing = false;

        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch {
        isRefreshing = false;
        clearAccessToken();
        clearRefreshToken();
        return Promise.reject(err);
      }
    }

    return Promise.reject(err);
  },
);
