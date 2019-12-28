import Vue from "vue";
import VueRouter from "vue-router";
import Home from "../views/Home.vue";
import Profile from "../views/Profile.vue";
import GlobalAdmin from "../views/GlobalAdmin.vue";
import StoreManagement from "../views/StoreManagement.vue";
import Unauthorized from "../views/Unauthorized.vue";

import { authGuard } from "../auth/authGuard";
import { globalAdminGuard } from "../auth/globalAdminGuard";
import { adminGuard } from "../auth/adminGuard";
import { multiguard } from "../auth/multiguard";
Vue.use(VueRouter);

const routes = [
  {
    path: "/",
    name: "home",
    component: Home
  },
  {
    path: "/about",
    name: "about",
    // route level code-splitting
    // this generates a separate chunk (about.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "about" */ "../views/About.vue")
  },
  {
    path: "/profile",
    name: "profile",
    component: Profile,
    beforeEnter: authGuard
  },
  {
    path: "/global-admin",
    name: "global-admin",
    component: GlobalAdmin,
    beforeEnter: multiguard([authGuard, globalAdminGuard])
  },

  {
    path: "/store/:id",
    name: "StoreManagement",
    component: StoreManagement,
    beforeEnter: multiguard([authGuard, adminGuard]),
    props: true
  },

  {
    path: "/unauthorized",
    name: "unauthorized",
    component: Unauthorized
  }
];

const router = new VueRouter({
  mode: "history",
  base: process.env.BASE_URL,
  routes
});

export default router;
