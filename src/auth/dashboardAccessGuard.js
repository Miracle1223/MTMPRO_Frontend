import { getInstance } from './index';

// Beta dashboard (/home) is restricted to Global Admins, Store Owners, and
// Store Admins. Store associates (storeUser) are redirected to /customers.
export const dashboardAccessGuard = (to, from, next) => {
  const authService = getInstance();

  const fn = () => {
    if (
      authService.isGlobalAdmin ||
      authService.isStoreOwner ||
      authService.isStoreAdmin
    ) {
      return next();
    }
    if (authService.isStoreUser) {
      return next('/customers');
    }
    return next('/unauthorized');
  };

  if (!authService.isAuthenticated) {
    return next('/unauthorized');
  }
  if (authService.accessTokenClaims) {
    return fn();
  }
  authService.$watch('accessTokenClaims', (atc) => {
    if (atc !== null) {
      return fn();
    }
  });
};
