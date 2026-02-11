import { defineStore } from "pinia";
import api from "@/config/axios";

const unwrap = (response) => response?.data?.data ?? response?.data;
const getErrorMessage = (error, fallback) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.error ||
  error?.response?.data?.message ||
  fallback;

function normalizeUser(payload) {
  if (!payload) return null;
  if (payload.user) {
    return { ...payload.user, user: payload.user };
  }
  return { ...payload, user: payload };
}

export const useAuthStore = defineStore("auth", {
  state: () => ({
    token: null,
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null,
  }),

  getters: {
    currentUser: (state) => state.user?.user || state.user || null,
    role: (state) => (state.user?.user?.role || state.user?.role || ""),

    // Check if user is an admin
    isAdmin: (state) => {
      return (state.user?.user?.role || state.user?.role) === "admin";
    },

    // Check if user is a designer
    isDesigner: (state) => {
      return (state.user?.user?.role || state.user?.role) === "designer";
    },

    // Check if user is a client
    isClient: (state) => {
      return (state.user?.user?.role || state.user?.role) === "client";
    },

    // Get the user's full name
    fullName: (state) => {
      const user = state.user?.user || state.user;
      if (!user) return "";
      return `${user.first_name || ""} ${user.last_name || ""}`.trim();
    },

    hasRole: (state) => (role) => {
      return (state.user?.user?.role || state.user?.role) === role;
    },
  },

  actions: {
    async register(userData) {
      this.loading = true;
      this.error = null;

      try {
        const response = await api.post("/auth/register", userData);

        const payload = unwrap(response);
        this.token = payload.access_token;
        localStorage.setItem("auth_token", this.token);
        this.isAuthenticated = true;

        await this.fetchCurrentUser();

        return payload;
      } catch (error) {
        this.error = getErrorMessage(error, "Registration failed");
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async login(credentials) {
      this.loading = true;
      this.error = null;
      this.user = null;

      try {
        this.isAuthenticated = false;
        const response = await api.post("/auth/login", credentials);
        const payload = unwrap(response);

        this.token = payload.access_token;
        localStorage.setItem("auth_token", this.token);

        this.user = normalizeUser(payload);
        this.isAuthenticated = true;
      } catch (error) {
        this.error = getErrorMessage(error, "Login failed");
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async fetchCurrentUser() {
      try {
        const response = await api.get("/users/me");
        const payload = unwrap(response);
        this.user = normalizeUser(payload);
        this.isAuthenticated = true;
      } catch (error) {
        throw error;
      }
    },

    async updateProfile(userData) {
      this.loading = true;
      this.error = null;

      try {
        const response = await api.put("/users/me", userData);
        const payload = unwrap(response);
        const current = this.user?.user || this.user || {};
        const merged = { ...current, ...payload };
        this.user = { ...merged, user: merged };

        return payload;
      } catch (error) {
        this.error = getErrorMessage(error, "Failed to update profile");
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async changePassword(passwordData) {
      this.loading = true;
      this.error = null;

      try {
        const response = await api.put("/users/me/password", passwordData);
        return unwrap(response);
      } catch (error) {
        this.error = getErrorMessage(error, "Failed to change password");
        throw error;
      } finally {
        this.loading = false;
      }
    },

    logout() {
      this.token = null;
      this.user = null;
      this.isAuthenticated = false;
      this.error = null;
      localStorage.removeItem("auth_token");
    },

    clearError() {
      this.error = null;
    },
  },
  persist: true,
});
