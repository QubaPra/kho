import axios from "axios";
import { startRequest, finishRequest } from "../utils/loadingStore";

const baseURL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:8000/api/"
    : "https://krowodrzazhr.eu.pythonanywhere.com/api/");

const instance = axios.create({
  baseURL,
});

instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Włącz loader jeśli nie pominięto
    if (!config.skipLoader) {
      startRequest();
    }
    return config;
  },
  (error) => {
    // Błąd przed wysłaniem requestu – zakończ potencjalny licznik
    finishRequest();
    return Promise.reject(error);
  }
);

instance.interceptors.response.use(
  (response) => {
    // Zakończ loader dla udanej odpowiedzi
    if (!response.config?.skipLoader) {
      finishRequest();
    }
    return response;
  },
  (error) => {
    // Zakończ loader dla błędnej odpowiedzi (o ile nie pominięto)
    try {
      if (!error.config?.skipLoader) {
        finishRequest();
      }
    } catch (_) {
      // ignore
    }
    return Promise.reject(error);
  }
);

export default instance;
