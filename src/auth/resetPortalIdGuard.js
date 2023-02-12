import store from "../store/index";
export const resetPortalIdGuard = (to, from, next) => {
  store.dispatch("setPortalId", null);
  next();
};
