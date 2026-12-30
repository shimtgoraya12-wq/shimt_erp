import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { API_PATHS, BASE_URL } from "../apipath";

/* ----------------------------- Axios Instance ---------------------------- */

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

/* --------------------------- Request Interceptor ------------------------- */

api.interceptors.request.use(
  (config) => {
    const token = getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

/* --------------------------- Response Interceptor ------------------------ */

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error?.response?.status === 401) {
      clearAuth();

      if (window.location.pathname !== "/") {
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  },
);

/* --------------------------- Role Home Routes --------------------------- */

const ROLE_HOME_ROUTES = {
  admin: "/admin/dashboard",
  student: "/student/dashboard",
  teacher: "/teacher/dashboard",
  mentor: "/mentor/dashboard",
  accountant: "/accountant/dashboard",
  librarian: "/librarian/dashboard",
};

/* --------------------------- Session Storage ----------------------------- */
// Everything auth-related lives in sessionStorage now — it's automatically
// cleared when the tab/browser closes, so a stale session can't silently
// carry over into a new session on a shared machine.

const TOKEN_KEY = "token";
const ROLE_KEY = "role";

export const setAuth = ({ token, role }) => {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(ROLE_KEY, role);
};

export const clearAuth = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(ROLE_KEY);
};

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);

export const getRole = () => sessionStorage.getItem(ROLE_KEY);

// A session only counts as valid if BOTH token and role are present.
// One without the other is treated as corrupted/incomplete state.
export const isAuthenticated = () => {
  return (
    Boolean(sessionStorage.getItem(TOKEN_KEY)) &&
    Boolean(sessionStorage.getItem(ROLE_KEY))
  );
};

export const getRoleHomeRoute = (role) => {
  return ROLE_HOME_ROUTES[role] || "/";
};

/* ------------------------------ Login API ------------------------------- */

const loginRequest = async ({ loginId, password }) => {
  const { data } = await api.post(API_PATHS.LOGIN, {
    loginId,
    password,
  });

  return data;
};

/* ----------------------------- Login Hook ------------------------------- */

export const useLogin = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationKey: ["login"],
    mutationFn: loginRequest,
    retry: 0,

    onSuccess: (data) => {
      if (!data.success) return;

      setAuth({
        token: data.token,
        role: data.user.role,
      });

      navigate(getRoleHomeRoute(data.user.role), {
        replace: true,
      });
    },
  });
};

export default api;
