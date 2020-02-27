import store from "../store/index";
export const resetStoreIdGuard = (to, from, next) => {
  store.dispatch("setStoreId", null);
  next();
};
