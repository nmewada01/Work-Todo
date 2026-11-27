import axios from "axios";
import { getLocalData } from "./localStorage";

const apiClient = axios.create({
  baseURL: process.env.REACT_APP_BASE_API,
});

apiClient.interceptors.request.use((config) => {
  const token = getLocalData("token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
