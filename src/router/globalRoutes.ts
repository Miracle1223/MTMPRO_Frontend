import GlobalAdmin from "../views/global/GlobalAdmin.vue";
import ManageManufacturers from "../views/global/ManageManufacturers.vue";
import { globalAdminGuard } from "../auth/globalAdminGuard";
import { authGuard } from "../auth/authGuard";

import { multiguard } from "../auth/multiguard";
export const globalRoutes = [
  {
    path: "/global-admin",
    name: "global-admin",
    component: GlobalAdmin,
    beforeEnter: multiguard([authGuard, globalAdminGuard])
  },
  {
    path: "/global-admin/manage-manufacturers",
    name: "manage-manufacturers",
    component: ManageManufacturers,
    beforeEnter: multiguard([authGuard, globalAdminGuard])
  }
];
