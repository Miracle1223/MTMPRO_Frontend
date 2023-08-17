import { manufacturerAdminGuard } from "../auth/manufacturerAdminGuard";
import { authGuard } from "../auth/authGuard";
import { nullManufacturerGuard } from "../auth/nullManufacturerGuard";
import { multiguard } from "../auth/multiguard";
export const manufacturerRoutes = [
  {
    path: "/m/processing",
    name: "home-manufacturer",
    component: () => import("../views/manufacturer/Processing.vue"),
    beforeEnter: multiguard([
      authGuard,
      manufacturerAdminGuard,
      nullManufacturerGuard,
    ]),
  },
  {
    path: "/m/accounts",
    name: "accounts",
    component: () => import("../views/manufacturer/Accounts.vue"),
    beforeEnter: multiguard([
      authGuard,
      manufacturerAdminGuard,
      nullManufacturerGuard,
    ]),
  },
  {
    path: "/m/shipping",
    name: "accounts",
    component: () => import("../views/manufacturer/Shipping.vue"),
    beforeEnter: multiguard([
      authGuard,
      manufacturerAdminGuard,
      nullManufacturerGuard,
    ]),
  },
  {
    path: "/m/settings",
    name: "accounts",
    component: () => import("../views/manufacturer/MfrSettings.vue"),
    beforeEnter: multiguard([
      authGuard,
      manufacturerAdminGuard,
      nullManufacturerGuard,
    ]),
  },
  {
    path: "/m/accounts/:id",
    name: "account-detail",
    props: true,
    component: () => import("../views/manufacturer/AccountsDetail.vue"),
    beforeEnter: multiguard([
      authGuard,
      manufacturerAdminGuard,
      nullManufacturerGuard,
    ]),
  },
  {
    path: "/m/:path?",
    name: "/home-manufacturer-redirect",
    component: () => import("../views/manufacturer/Processing.vue"),
    beforeEnter: multiguard([
      authGuard,
      manufacturerAdminGuard,
      nullManufacturerGuard,
    ]),
  },
];
