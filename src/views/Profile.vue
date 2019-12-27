<template>
  <div>
    <div>
      <img :src="$auth.user.picture" />
      <h2>{{ $auth.user.name }}</h2>
      <p>{{ $auth.user.email }}</p>
    </div>

    Global Admin: <br />
    {{ $auth.isGlobalAdmin }}
    {{ $auth.accessToken }}
    <div>
      <pre>{{ JSON.stringify($auth.accessTokenClaims, null, 2) }}</pre>
    </div>
    <div>
      <pre>{{ JSON.stringify($auth.user, null, 2) }}</pre>
    </div>
  </div>
</template>

<script lang="ts">
export default {
  created() {
    this.$http
      .get("/items")
      .then(resp => {
        console.log("items response", resp, resp.data);
      })
      .catch(err => {
        console.log("items error", err);
      });
  }
};
</script>

<style scoped lang="scss"></style>
