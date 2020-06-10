import Dashboard from "../views/store/Dashboard.vue";
import Customers from "../views/store/Customers.vue";
import CustomerDetail from "../views/store/CustomerDetail.vue";
import Orders from "../views/store/Orders.vue";
import OrderDetail from "../views/store/OrderDetail.vue";
import Forms from "../views/store/Forms.vue";

import { storeAdminGuard } from "../auth/storeAdminGuard.js";
import { authGuard } from "../auth/authGuard";
import { nullStoreGuard } from "../auth/nullStoreGuard";

import { multiguard } from "../auth/multiguard";
export const storeRoutes = [
  {
    path: "/store-dashboard",
    name: "store-dashboard",
    component: Dashboard,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard])
  },
  {
    path: "/customers",
    name: "customers",
    component: Customers,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard])
  },
  {
    path: "/customers/:id",
    name: "customer-detail",
    component: CustomerDetail,
    props: true,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard])
  },
  {
    path: "/orders",
    name: "orders",
    component: Orders,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard])
  },
  {
    path: "/orders/:id",
    name: "orders-details",
    component: OrderDetail,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard])
  },
  {
    path: "/manage-forms",
    name: "manage-forms",
    component: Forms,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard])
  }

  //   {
  //     path: "/stores",
  //     name: "manage-stores",
  //     component: Stores,
  //     beforeEnter: multiguard([authGuard, globalAdminGuard])
  //   },
  //   {
  //     path: "/global-admin/manage-manufacturers",
  //     name: "manage-manufacturers",
  //     component: ManageManufacturers,
  //     beforeEnter: multiguard([authGuard, globalAdminGuard])
  //   },
  //   {
  //     path: "/global-admin/manage-garment-types",
  //     name: "manage-garment-types",
  //     component: ManageGarmentTypes,
  //     beforeEnter: multiguard([authGuard, globalAdminGuard])
  //   }
];
