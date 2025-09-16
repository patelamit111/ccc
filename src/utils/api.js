/**
 * API utility functions for consistent data fetching with error handling
 */

export class APIError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Makes an authenticated API request
 * @param {string} endpoint - API endpoint
 * @param {object} options - Fetch options
 * @returns {Promise} - Response data or throws APIError
 */
export const apiRequest = async (endpoint, options = {}) => {
  const config = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  try {
    const response = await fetch(`/api${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new APIError(
        data.error || `HTTP error! status: ${response.status}`,
        response.status,
        data
      );
    }

    return data;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    // Network or other errors
    throw new APIError(error.message || 'Network error', 0, null);
  }
};

/**
 * GET request wrapper
 */
export const apiGet = (endpoint) => apiRequest(endpoint, { method: 'GET' });

/**
 * POST request wrapper
 */
export const apiPost = (endpoint, data) => apiRequest(endpoint, {
  method: 'POST',
  body: JSON.stringify(data)
});

/**
 * PUT request wrapper
 */
export const apiPut = (endpoint, data) => apiRequest(endpoint, {
  method: 'PUT',
  body: JSON.stringify(data)
});

/**
 * DELETE request wrapper
 */
export const apiDelete = (endpoint) => apiRequest(endpoint, { method: 'DELETE' });

/**
 * Card-related API functions
 */
export const cardAPI = {
  // Get all available cards
  getAll: () => apiGet('/cards'),

  // Get single card with benefits
  getById: (cardId) => apiGet(`/cards/${cardId}`),

  // Get card benefits
  getBenefits: (cardId) => apiGet(`/cards/${cardId}/benefits`),

  // Get card image
  getImage: (cardId) => apiGet(`/card-image/${cardId}`),
};

/**
 * User card-related API functions
 */
export const userCardAPI = {
  // Get user's cards
  getUserCards: (userId) => apiGet(`/users/${userId}/cards`),

  // Add card to wallet
  addCard: (userId, cardData) => apiPost(`/users/${userId}/cards`, cardData),

  // Update card details
  updateCard: (userCardId, updates) => apiPut(`/user-cards/${userCardId}`, updates),

  // Delete card from wallet
  deleteCard: (userCardId) => apiDelete(`/user-cards/${userCardId}`),

  // Track benefit usage
  trackBenefit: (userCardId, benefitData) => apiPost(`/user-cards/${userCardId}/benefits`, benefitData),

  // Update benefit usage
  updateBenefit: (userCardId, benefitId, updates) => apiPut(`/user-cards/${userCardId}/benefits/${benefitId}`, updates),
  // Reminder settings
  getSettings: (userCardId) => apiGet(`/user-card-settings/${userCardId}`),
  updateSettings: (userCardId, updates) => apiPut(`/user-card-settings/${userCardId}`, updates),
};

/**
 * Category-related API functions
 */
export const categoryAPI = {
  // Get all categories
  getAll: () => apiGet('/categories'),

  // Get single category
  getById: (categoryId) => apiGet(`/categories/${categoryId}`),
};

/**
 * Authentication API functions
 */
export const authAPI = {
  // Login
  login: (email, password) => apiPost('/auth/login', { email, password }),

  // Register
  register: (email, password, name) => apiPost('/auth/register', { email, password, name }),

  // Check auth status
  me: () => apiGet('/auth/me'),

  // Logout
  logout: () => apiPost('/auth/logout', {}),
};

/**
 * Reminder API
 */
export const reminderAPI = {
  generate: (userId, userCardId) => apiPost(`/users/${userId}/reminders/generate`, userCardId ? { userCardId } : {}),
  list: (userId) => apiGet(`/users/${userId}/reminders`),
  sendDue: () => apiPost('/reminders/send-due', {}),
  snooze: (id, days = 7) => apiPost(`/reminders/${id}/snooze`, { days }),
  dismiss: (id) => apiPost(`/reminders/${id}/dismiss`, {}),
};

/**
 * Hook for handling async operations with loading/error states
 */
import { useState, useCallback } from 'react';

export const useAsyncOperation = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (operation) => {
    setLoading(true);
    setError(null);

    try {
      const result = await operation();
      setLoading(false);
      return { success: true, data: result };
    } catch (err) {
      setLoading(false);
      setError(err.message);
      return { success: false, error: err };
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return { loading, error, execute, clearError };
};

/**
 * Retry mechanism for failed requests
 */
export const withRetry = async (operation, maxRetries = 3, delay = 1000) => {
  let lastError;

  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      // Don't retry on authentication errors
      if (error.status === 401 || error.status === 403) {
        throw error;
      }

      // Don't retry on the last attempt
      if (i === maxRetries) {
        break;
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }

  throw lastError;
};
