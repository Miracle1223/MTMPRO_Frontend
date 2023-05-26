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
import auth0 from "auth0-js";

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
  created() {
    this.auth0Client = new auth0.WebAuth({
      domain: "YOUR_AUTH0_DOMAIN",
      clientID: "YOUR_AUTH0_CLIENT_ID",
      redirectUri: "http://localhost:8080/callback",
      responseType: "token id_token",
      scope: "openid",
    });
  },
  methods: {
    login() {
      this.auth0Client.login({
        realm: "Username-Password-Authentication",
        email: this.email,
        password: this.password,
      });
    },
    getImageUrl() {
      const currentUrl = window.location.hostname;
      return this.imageUrlMap[currentUrl] || "/path/to/default-image.jpg";
    },
  },
};
</script>
