import axios from "axios";

const api = axios.create({
  baseURL: "/api/v1",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000,
});

// Automatically attach the logged-in user's access token and active language.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("grambiz_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  try {
    const lang = localStorage.getItem("grambiz-language-preference");
    if (lang === "en" || lang === "hi" || lang === "gu") {
      config.headers["Accept-Language"] = lang;
    }
  } catch {
    // Default header remains unset if storage is unavailable.
  }

  return config;
});

export default api;
