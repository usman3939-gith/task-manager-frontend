import axios from "axios";

const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL || "http://localhost:5000/api", // dynamic base URL
});

// Attach JWT token automatically if exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers["x-auth-token"] = token;
    return config;
});

export default api;
