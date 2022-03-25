import Dashboard from "../views/store/Home.vue";
import Customers from "../views/store/Customers.vue";
import CustomerDetail from "../views/store/CustomerDetail.vue";
import Orders from "../views/store/Orders.vue";
// import Garments from "../views/store/Garments.vue";
import OrderDetail from "../views/store/OrderDetail.vue";
import Garments from "../views/store/Garments.vue";
// import Forms from "../views/store/Forms.vue";
import AdminSettings from "../views/store/AdminSettings.vue";
import { storeAdminGuard } from "../auth/storeAdminGuard.js";
import { authGuard } from "../auth/authGuard";
import { nullStoreGuard } from "../auth/nullStoreGuard";
import { multiguard } from "../auth/multiguard";
export const storeRoutes = [
  {
    path: "/home",
    name: "home",
    component: () => import("../views/store/Home.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },

  // {
  //   path: "/tour",
  //   name: "tour",
  //   component: Tour,
  //   // children: [
  //   //   {
  //   //     path: "/",
  //   //     component: Tour,
  //   //     name: "Tour",
  //   //   },
  //   // ],
  // },
  {
    path: "/clients",
    name: "Customers",
    component: Customers,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/clients/:id",
    name: "customer-detail",
    component: CustomerDetail,
    props: true,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/orders",
    name: "orders",
    component: Orders,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/orders/:storeid/:aliasid",
    name: "orders-details",
    component: OrderDetail,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/garments",
    name: "garments",
    component: Garments,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/admin-settings",
    name: "admin-settings",
    component: AdminSettings,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/:path?",
    name: "/",
    component: () => import("../views/store/Home.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
];
