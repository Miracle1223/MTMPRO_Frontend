import { getInstance } from './index';

export const authGuard = (to, from, next) => {
  const authService = getInstance();
  const fn = () => {
    // If the user is authenticated, continue with the route
    if (authService.isAuthenticated) {
      return next();
    }

    // Otherwise, log in. If the user previously had a session that just
    // expired, surface that on the sign-in page and route them back here
    // after they sign in again.
    if (authService.sessionExpired) {
      const safeReturn =
        to.fullPath &&
        to.fullPath.startsWith('/') &&
        !to.fullPath.startsWith('//') &&
        !to.fullPath.startsWith('/signin')
          ? to.fullPath
          : '/';
      return next({
        path: '/signin',
        query: { reason: 'session_expired', returnTo: safeReturn },
      });
    }
    return next('/signin');
  };

  // If loading has already finished, check our auth state using `fn()`
  if (!authService.authLoading) {
    return fn();
  }

  // Watch for the loading property to change before we check isAuthenticated
  authService.$watch('authLoading', (loading) => {
    if (loading === false) {
      return fn();
    }
  });
};
