import GlobalAdmin from "../views/global/GlobalAdmin.vue";
import Stores from "../views/global/Stores.vue";
import ManageManufacturers from "../views/global/ManageManufacturers.vue";
import ManageGarmentTypes from "../views/global/ManageGarmentTypes.vue";
import { globalAdminGuard } from "../auth/globalAdminGuard";
import { authGuard } from "../auth/authGuard";

import { multiguard } from "../auth/multiguard";
export const globalRoutes = [
  {
    path: "/global-dashboard",
    name: "global-dashboard",
    component: GlobalAdmin,
    beforeEnter: multiguard([authGuard, globalAdminGuard])
  },
  {
    path: "/stores",
    name: "manage-stores",
    component: Stores,
    beforeEnter: multiguard([authGuard, globalAdminGuard])
  },
  {
    path: "/global-admin/manage-manufacturers",
    name: "manage-manufacturers",
    component: ManageManufacturers,
    beforeEnter: multiguard([authGuard, globalAdminGuard])
  },
  {
    path: "/global-admin/manage-garment-types",
    name: "manage-garment-types",
    component: ManageGarmentTypes,
    beforeEnter: multiguard([authGuard, globalAdminGuard])
  }
];
