import Dashboard from "../views/store/Dashboard.vue";
import Customers from "../views/store/Customers.vue";
import CustomerDetail from "../views/store/CustomerDetail.vue";
import Orders from "../views/store/Orders.vue";
import OrderDetail from "../views/store/OrderDetail.vue";
// import Forms from "../views/store/Forms.vue";
import AdminSettings from "../views/store/AdminSettings.vue";
import FormBuilder from "../components/global/garmentTypes/ManageTemplate.vue";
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
  // {
  //   path: "/manage-forms",
  //   name: "manage-forms",
  //   component: Forms,
  //   beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard])
  // },
  {
    path: "/admin-settings",
    name: "admin-settings",
    component: AdminSettings,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard])
  },
  {
    path: "/form-builder",
    name: "form-builder",
    component: FormBuilder,
    beforeEnter: multiguard([authGuard, storeAdminGuard, nullStoreGuard])
  }
];
