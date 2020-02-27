import store from "../store/index";
export const nullStoreGuard = (to, from, next) => {
  if (store.getters.storeId !== null) {
    next();
  } else {
    next({ name: "global-dashboard" });
  }
};
