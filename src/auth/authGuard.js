import { getInstance } from './index';

export const authGuard = (to, from, next) => {
  const authService = getInstance();
  const fn = () => {
    // If the user is authenticated, continue with the route
    if (authService.isAuthenticated) {
      return next();
    }

    // Otherwise, log in, carrying the destination through as returnTo so a
    // pasted deep link survives the sign-in round trip instead of dropping the
    // user on their default landing page. If the user previously had a session
    // that just expired, also surface that on the sign-in page.
    const safeReturn =
      to.fullPath &&
      to.fullPath.startsWith('/') &&
      !to.fullPath.startsWith('//') &&
      !to.fullPath.startsWith('/signin')
        ? to.fullPath
        : '/';
    if (authService.sessionExpired) {
      return next({
        path: '/signin',
        query: { reason: 'session_expired', returnTo: safeReturn },
      });
    }
    if (safeReturn === '/') {
      return next('/signin');
    }
    return next({ path: '/signin', query: { returnTo: safeReturn } });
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
