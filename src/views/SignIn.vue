<template>
  <div>
    <div>
      <img :src="getImageUrl()" alt="User Image" />
    </div>
    <div>
      <form @submit.prevent="login">
        <input type="email" v-model="email" placeholder="Email" required />
        <input
          type="password"
          v-model="password"
          placeholder="Password"
          required
        />
        <button type="submit">Login</button>
      </form>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      email: "",
      password: "",
      auth0Client: null,
      imageUrlMap: {
        "my.mtmpro.com": "/path/to/defaultlogo.jpg",
        "italianmaker.mtmpro.com": "/path/to/ItalianMaker.jpg",
      },
    };
  },
  methods: {
    login() {
      this.$auth.loginWithCredentials(this.email, this.password);
    },
    getImageUrl() {
      const currentUrl = window.location.hostname;
      return this.imageUrlMap[currentUrl] || "/path/to/default-image.jpg";
    },
  },
};
</script>
