import Vue from "vue";
import VueRouter from "vue-router";
import Home from "../views/Home.vue";
import Landing from "../views/Landing.vue";
import Profile from "../views/Profile.vue";

import StoreManagement from "../views/StoreManagement.vue";
import Unauthorized from "../views/Unauthorized.vue";

import { authGuard } from "../auth/authGuard";

import { adminGuard } from "../auth/adminGuard";
import { multiguard } from "../auth/multiguard";
import { checkLoginGuard } from "../auth/checkLoginGuard";
Vue.use(VueRouter);

import { globalRoutes } from "./globalRoutes";
import { storeRoutes } from "./storeRoutes";
const localRoutes = [
  // {
  //   path: "/",
  //   name: "store-dashboard",
  //   component: Dashboard,
  //   redirect: "/store-dashboard",
  // },
  {
    path: "/",
    name: "home",
    component: Landing,
    beforeEnter: checkLoginGuard
  },
  {
    path: "/profile",
    name: "profile",
    component: Profile,
    beforeEnter: authGuard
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

const routes = [...localRoutes, ...globalRoutes, ...storeRoutes];

const router = new VueRouter({
  mode: "history",
  base: process.env.BASE_URL,
  routes
});

export default router;
