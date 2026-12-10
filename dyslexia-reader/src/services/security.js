// LexiLumina Security & JWT Management Engine
// Handles 7-day token persistence, decoding, validity verification, and route guards

const TOKEN_KEY = 'lexilumina_jwt_token';
const USER_KEY = 'lexilumina_auth_user';

export const securityService = {
  // Decode JWT payload without external libraries
  parseJwt: (token) => {
    if (!token || typeof token !== 'string') return null;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (err) {
      console.warn('Failed to parse JWT token:', err);
      return null;
    }
  },

  // Check if token exists and has not expired
  isTokenValid: (token) => {
    if (!token) return false;
    const decoded = securityService.parseJwt(token);
    if (!decoded || !decoded.exp) return false;
    const nowInSeconds = Math.floor(Date.now() / 1000);
    return decoded.exp > nowInSeconds;
  },

  // Retrieve valid token from persistent client storage
  getToken: () => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) return null;
      if (!securityService.isTokenValid(token)) {
        securityService.clearAuth();
        return null;
      }
      return token;
    } catch (_) {
      return null;
    }
  },

  // Save token and cached user
  saveAuth: (token, user) => {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('Error persisting auth session:', e);
    }
  },

  // Clear auth session (Logout)
  clearAuth: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (_) {}
  },

  // Get cached user profile
  getStoredUser: () => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },

  // Telemetry helper: calculates remaining token lifetime in days/hours
  getTokenExpiryMeta: (token) => {
    const decoded = securityService.parseJwt(token);
    if (!decoded || !decoded.exp) return { valid: false, text: 'No Token' };
    const secondsRemaining = decoded.exp - Math.floor(Date.now() / 1000);
    if (secondsRemaining <= 0) return { valid: false, text: 'Expired' };

    const hours = Math.floor(secondsRemaining / 3600);
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;

    return {
      valid: true,
      issuedAt: decoded.iat ? new Date(decoded.iat * 1000).toLocaleString() : null,
      expiresAt: new Date(decoded.exp * 1000).toLocaleString(),
      text: days > 0 ? `${days}d ${remHours}h remaining` : `${hours}h remaining`
    };
  },

  // Navigation Guard Specification
  checkRouteAccess: (route, token, user) => {
    const isAuth = Boolean(token && securityService.isTokenValid(token));

    // Public Routes
    if (route === 'reader' || route === 'login-gateway') {
      return { allowed: true };
    }

    // Private Routes requiring authentication
    if (!isAuth) {
      return {
        allowed: false,
        redirectTo: 'login-gateway',
        reason: '🔒 Authentication required: Please sign in to access this portal.'
      };
    }

    // Role-Guarded: Researcher & Administrator Portal
    if (route === 'researcher-portal') {
      const role = user && user.role ? user.role.toLowerCase() : '';
      if (role !== 'admin' && role !== 'researcher') {
        return {
          allowed: false,
          redirectTo: 'learner-dashboard',
          reason: '⛔ Access Denied: UNESCO Researcher & Admin clearance required. Learner accounts cannot access administrative telemetry.'
        };
      }
    }

    // Private Routes allowed for all authenticated users
    if (route === 'learner-dashboard' || route === 'profile-editor') {
      return { allowed: true };
    }

    return { allowed: true };
  }
};
