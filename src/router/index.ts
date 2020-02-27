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
  //   name: "home",
  //   component: Home
  // },
  // {
  //   path: "/about",
  //   name: "about",
  //   // route level code-splitting
  //   // this generates a separate chunk (about.[hash].js) for this route
  //   // which is lazy-loaded when the route is visited.
  //   component: () =>
  //     import(/* webpackChunkName: "about" */ "../views/About.vue")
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

const routes = localRoutes.concat(globalRoutes).concat(storeRoutes);

const router = new VueRouter({
  mode: "history",
  base: process.env.BASE_URL,
  routes
});

export default router;
