import axios from "axios";
import { queryClient } from "./queryClient";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

export const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  // Without a timeout, a stalled network request never resolves or
  // rejects — meaning anything waiting on it (like the logout button's
  // cleanup, which must always run) would hang indefinitely too.
  timeout: 15000,
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // The server says our session is no longer valid (expired/invalid
    // token, logged out elsewhere, etc). Mark the person as logged out
    // immediately instead of leaving every other query on the page to
    // keep silently failing — and, for polling queries like the friend
    // request badge, retrying forever — against a session that's gone.
    // App.jsx reacts to authUser becoming falsy by redirecting to /login,
    // which unmounts everything still polling.
    if (error.response?.status === 401) {
      queryClient.setQueryData(["authUser"], null);
    }
    return Promise.reject(error);
  }
);
