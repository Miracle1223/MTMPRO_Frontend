import { getInstance } from './index';

// Like storeAdminGuard but excludes associates (store users) — for routes
// limited to store owners/admins (and global admins managing a store).
export const storeOwnerAdminGuard = (to, from, next) => {
  const authService = getInstance();

  const fn = () => {
    if (
      authService.isGlobalAdmin ||
      authService.isStoreOwner ||
      authService.isStoreAdmin
    ) {
      return next();
    }

    next('/unauthorized');
  };

  // if not authenticated, redirect to unauthorized
  if (!authService.isAuthenticated) {
    return next('/unauthorized');
  }
  // authed && access token retrieved
  else if (authService.accessTokenClaims) {
    return fn();
  }

  // Watch for the accessTokenClaims to be defined to check role
  authService.$watch('accessTokenClaims', (atc) => {
    if (atc !== null) {
      return fn();
    }
  });
};
