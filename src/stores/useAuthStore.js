import { create } from 'zustand';

const useAuthStore = create((set, get) => ({
  user: null,
  loading: false,
  error: null,

  // Check if user is authenticated on app load
  checkAuth: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include'
      });

      if (response.ok) {
        const { user } = await response.json();
        set({ user, loading: false });
        return user;
      } else {
        set({ user: null, loading: false });
        return null;
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      set({ user: null, loading: false, error: error.message });
      return null;
    }
  },

  // Register new user
  register: async (email, password, name) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password, name }),
      });

      const data = await response.json();

      if (response.ok) {
        set({ user: data.user, loading: false });
        return { success: true, user: data.user };
      } else {
        set({ loading: false, error: data.error });
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Registration failed:', error);
      const errorMessage = error.message || 'Registration failed';
      set({ loading: false, error: errorMessage });
      return { success: false, error: errorMessage };
    }
  },

  // Login user
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        set({ user: data.user, loading: false });
        return { success: true, user: data.user };
      } else {
        set({ loading: false, error: data.error });
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Login failed:', error);
      const errorMessage = error.message || 'Login failed';
      set({ loading: false, error: errorMessage });
      return { success: false, error: errorMessage };
    }
  },

  // Logout user
  logout: async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      set({ user: null, loading: false, error: null });
    }
  },

  // Clear error
  clearError: () => set({ error: null }),

  // Get current user ID for API calls
  getUserId: () => {
    const { user } = get();
    return user?.id;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    const { user } = get();
    return !!user;
  },
}));

export default useAuthStore;