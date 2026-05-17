import axios from "axios";

export const api = axios.create({
    baseURL: "http://localhost:8080",
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("packops_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export function saveAuthData(data: {
    usertoken: string;
    userid: number;
    role: string;
    email: string;
}) {
    localStorage.setItem("packops_token", data.usertoken);
    localStorage.setItem("packops_userid", String(data.userid));
    localStorage.setItem("packops_role", data.role);
    localStorage.setItem("packops_email", data.email);
}

export function clearAuthData() {
    localStorage.removeItem("packops_token");
    localStorage.removeItem("packops_userid");
    localStorage.removeItem("packops_role");
    localStorage.removeItem("packops_email");
}

export function getStoredToken() {
    return localStorage.getItem("packops_token") ?? "";
}

export function getStoredRole() {
    return localStorage.getItem("packops_role") ?? "";
}

export function isLoggedIn() {
    return !!getStoredToken();
}