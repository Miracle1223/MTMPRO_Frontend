import { getInstance } from "./index";

export const checkLoginGuard = (to, from, next) => {
  const authService = getInstance();

  const fn = () => {
    // If the user is authenticated, continue with the route
    if (!authService.isAuthenticated) {
      // return next("/signin");
      return authService.loginWithRedirect();
    }
    // console.log(authService);
    if (authService.isGlobalAdmin) {
      next({ name: "manage-stores" });
      return;
    } else if (
      authService.isStoreOwner ||
      authService.isStoreAdmin ||
      authService.isStoreUser
    ) {
      // next({ name: "store-dashboard" });
      next({ name: "customers" });
      return;
    }

    // Otherwise, log in
  };

  // If loading has already finished, check our auth state using `fn()`
  if (!authService.authLoading) {
    return fn();
  }

  // Watch for the loading property to change before we check isAuthenticated
  authService.$watch("authLoading", (loading) => {
    if (loading === false) {
      return fn();
    }
  });
};
