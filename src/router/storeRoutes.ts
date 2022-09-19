// import Dashboard from "../views/store/Home.vue";
// import Customers from "../views/store/Customers.vue";
// import CustomerDetail from "../views/store/CustomerDetail.vue";
// import Orders from "../views/store/Orders.vue";
// import Garments from "../views/store/Garments.vue";
// import OrderDetail from "../views/store/OrderDetail.vue";
// import Garments from "../views/store/Garments.vue";
// import Forms from "../views/store/Forms.vue";
// import AdminSettings from "../views/store/AdminSettings.vue";
import { storeAdminGuard } from "../auth/storeAdminGuard.js";
import { authGuard } from "../auth/authGuard";
import { nullStoreGuard } from "../auth/nullStoreGuard";
import { multiguard } from "../auth/multiguard";
export const storeRoutes = [
  {
    path: "/home",
    name: "home-store",
    component: () => import("../views/store/Home.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/clients",
    name: "Customers",
    component: () => import("../views/store/Customers.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/clients/:id",
    name: "customer-detail",
    component: () => import("../views/store/CustomerDetail.vue"),
    props: true,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/orders",
    name: "orders",
    component: () => import("../views/store/Orders.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/orders/:storeid/:aliasid",
    name: "orders-details",
    component: () => import("../views/store/OrderDetail.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/garments",
    name: "garments",
    component: () => import("../views/store/Garments.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/calendar",
    name: "calendar",
    component: () => import("../views/store/Calendar.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/alterations",
    name: "alterations-global",
    component: () => import("../views/store/Alterations.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/fabric-orders",
    name: "fabric-orders",
    component: () => import("../views/store/FabricOrders.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/admin-settings",
    name: "admin-settings",
    component: () => import("../views/store/AdminSettings.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
    alias: ["/admin-settings/edit", "/admin-settings/edit/field"],
  },
  // {
  //   path: "/help",
  //   name: "help",
  //   component: () => import("../views/store/Help.vue"),
  //   beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  // },
  {
    path: "/help",
    component: () => import("@/views/store/Help.vue"),
    children: [
      {
        path: "",
        component: () => import("@/components/help/Landing.vue"),
      },
      {
        path: "1",
        component: () => import("@/components/help/HelpContent1.vue"),
      },
      {
        path: "2",
        component: () => import("@/components/help/HelpContent2.vue"),
      },
      {
        path: "3",
        component: () => import("@/components/help/HelpContent3.vue"),
      },
      {
        path: "4",
        component: () => import("@/components/help/HelpContent4.vue"),
      },
    ],
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
  {
    path: "/:path?",
    name: "/",
    component: () => import("../views/store/Home.vue"),
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard]),
  },
];
