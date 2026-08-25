import store from '../store/index';
import { getInstance } from './index';

// Only a global admin may be moved into another store by a URL. Every other role
// is listed here explicitly rather than inferred, so a new role added later is
// denied by default instead of silently inheriting this.
const GLOBAL_ADMIN_ROLE = 'mtmproGlobalAdmin';
const DISALLOWED_ROLES = [
  'mtmproStoreOwner',
  'mtmproStoreAdmin',
  'mtmproStoreUser',
  'mtmproManufAdmin',
  'mtmproManufRep',
];

// Second, independent read of the role claim. authService.isGlobalAdmin already
// answers this, but that computed is a single point of failure and it throws if
// the roles claim is missing, so re-derive it here from the raw claim and also
// refuse anyone holding a retail or manufacturer role alongside it.
function isGlobalAdminOnly(authService) {
  const claims = authService.accessTokenClaims;
  if (!claims) {
    return false;
  }
  const roles = claims[`${process.env.VUE_APP_AUDIENCE}/roles`];
  if (!Array.isArray(roles)) {
    return false;
  }
  return (
    roles.includes(GLOBAL_ADMIN_ROLE) &&
    !DISALLOWED_ROLES.some((role) => roles.includes(role))
  );
}

// Order links carry the store id in the path (/orders/:storeid/:aliasid), but the
// page reads the store from vuex rather than from the URL. A global admin opening
// one of those links directly has either no store selected - nullStoreGuard sends
// them to /stores - or a different store left over from the last "Manage" click,
// in which case they silently get that store's order with the same alias.
// Adopt the id from the URL first, which is what the Manage button does.
//
// For every other role this guard is a no-op: it never widens access, it only
// picks which store an already-permitted user is looking at. The real boundary is
// the backend, which resolves the store from the request and rejects a retail user
// asking for someone else's store.
export const routeStoreIdGuard = (to, from, next) => {
  const authService = getInstance();

  const fn = () => {
    const routeStoreId = parseInt(to.params.storeid, 10);
    if (
      authService.isGlobalAdmin &&
      isGlobalAdminOnly(authService) &&
      routeStoreId &&
      store.getters.storeId !== routeStoreId
    ) {
      store.dispatch('setStoreId', routeStoreId);
      localStorage.setItem('storeIdLocal', routeStoreId);
    }
    return next();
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
