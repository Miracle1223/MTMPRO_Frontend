<template>
  <v-container>
    <v-row justify="center">
      <v-btn @click="login">Login</v-btn>
    </v-row>
  </v-container>
</template>

<script>
export default {
  methods: {
    login() {
      // this.$route.push("/signin");
      this.$auth.loginWithRedirect();
    },
  },
};
</script>

<style scoped lang="scss"></style>
