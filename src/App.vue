<template>
  <v-app id="screen">
    <router-view></router-view>
  </v-app>
</template>

<style lang="scss">
  body {
    top: 0px !important;
  }
  body > .skiptranslate {
    display: none;
  }
</style>
