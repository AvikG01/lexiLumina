// LexiLumina Centralized HTTP Client Engine
// Connects to Express 4 REST API on Port 5001 with Automatic Bearer Token Authorization

import { securityService } from './security';

const API_BASE = 'http://localhost:5001/api';

// Helper to construct HTTP headers with active Bearer token
const getHeaders = (customToken) => {
  const token = customToken || securityService.getToken();
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// Core Request Interceptor
const request = (endpoint, options = {}) => {
  const url = `${API_BASE}${endpoint}`;
  const headers = getHeaders(options.token);

  const config = {
    ...options,
    headers: {
      ...headers,
      ...(options.headers || {})
    }
  };

  return fetch(url, config)
    .then(async (res) => {
      let data = {};
      try {
        data = await res.json();
      } catch (_) {
        data = { success: res.ok, status: res.status };
      }

      if (res.status === 401) {
        console.warn(`[HTTP 401] Unauthorized access to ${endpoint}. Token may be expired.`);
      }

      return data;
    })
    .catch((err) => {
      console.error(`[API Network Error] ${endpoint}:`, err.message);
      return { success: false, error: err.message, status: 'offline' };
    });
};

// Safe query string builder across browser and jsdom/test environments
const buildQueryString = (params) => {
  if (!params) return '';
  if (typeof URLSearchParams !== 'undefined') {
    return new URLSearchParams(params).toString();
  }
  return Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
    .join('&');
};

export const apiService = {
  // -----------------------------------------------------------
  // 1. System Health & Platform Information
  // -----------------------------------------------------------
  getHealth: () => {
    return request('/health');
  },

  getInfo: () => {
    return request('/info');
  },

  // -----------------------------------------------------------
  // 2. Authentication & User Profile
  // -----------------------------------------------------------
  login: (email, password) => {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },

  register: (userData) => {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },

  getMe: (token) => {
    return request('/auth/me', { token });
  },

  updateProfile: (profileData, token) => {
    return request('/auth/profile', {
      method: 'PUT',
      token,
      body: JSON.stringify(profileData)
    });
  },

  // -----------------------------------------------------------
  // 3. User Assistive Preferences & Reader Settings
  // GET /api/user/settings & PUT /api/user/settings
  // -----------------------------------------------------------
  getSettings: (token) => {
    return request('/user/settings', { token });
  },

  updateSettings: (settings, token) => {
    return request('/user/settings', {
      method: 'PUT',
      token,
      body: JSON.stringify(settings)
    });
  },

  // -----------------------------------------------------------
  // 4. UNESCO Curated Library Content
  // GET /api/articles (supports ?search=, ?difficulty=, ?category=, ?language=)
  // -----------------------------------------------------------
  getArticles: (params = {}) => {
    const queryObj = {};
    if (params) {
      if (params.search && params.search.trim()) {
        queryObj.search = params.search.trim();
      }
      if (params.difficulty && params.difficulty !== 'All') {
        queryObj.difficulty = params.difficulty;
      }
      if (params.category && params.category !== 'All') {
        queryObj.category = params.category;
      }
      if (params.language && params.language !== 'All') {
        queryObj.language = params.language;
      }
    }

    const qs = buildQueryString(queryObj);
    const endpoint = qs ? `/articles?${qs}` : '/articles';
    return request(endpoint);
  },

  getArticle: (id) => {
    return request(`/articles/${id}`);
  },

  createArticle: (articleData, token) => {
    return request('/articles', {
      method: 'POST',
      token,
      body: JSON.stringify(articleData)
    });
  },

  deleteArticle: (id, token) => {
    return request(`/articles/${id}`, {
      method: 'DELETE',
      token
    });
  },

  // -----------------------------------------------------------
  // 5. NLP Assistive Text Processing
  // POST /api/reader/process-text
  // -----------------------------------------------------------
  processText: (text) => {
    return request('/reader/process-text', {
      method: 'POST',
      body: JSON.stringify({ text })
    });
  },

  // -----------------------------------------------------------
  // 6. Cognitive Reading Sessions & Telemetry
  // POST /api/sessions/complete & GET /api/analytics/dashboard
  // -----------------------------------------------------------
  completeSession: (sessionData, token) => {
    return request('/sessions/complete', {
      method: 'POST',
      token,
      body: JSON.stringify(sessionData)
    });
  },

  getAnalytics: (token) => {
    return request('/analytics/dashboard', { token });
  }
};
