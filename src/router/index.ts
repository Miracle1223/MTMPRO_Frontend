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
import InternalApp from "@/views/InternalApp.vue";
import PdfGen from "@/views/PdfGen.vue";
const newR = [
  {
    path: "/",
    component: InternalApp,
    children: routes
  },
  {
    path: "/pdf-gen",
    component: PdfGen
  }
];
const router = new VueRouter({
  mode: "history",
  base: process.env.BASE_URL,
  routes: newR
});

export default router;
