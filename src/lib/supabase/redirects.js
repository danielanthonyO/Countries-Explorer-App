export const getBaseUrl = () => {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return import.meta.env.NEXT_PUBLIC_SITE_URL || import.meta.env.VITE_SITE_URL || 'http://localhost:5173';
};

export const DEFAULT_AUTHENTICATED_PATH = '/dashboard';

export const getPostLoginUrl = (nextPath = DEFAULT_AUTHENTICATED_PATH) => {
  const next = nextPath?.startsWith('/') ? nextPath : DEFAULT_AUTHENTICATED_PATH;
  return new URL(next, getBaseUrl()).toString();
};
