<template>
  <v-container>
    <v-row>
      {{ id }}
    </v-row>
  </v-container>
</template>

<script>
export default {
  props: {
    id: {
      type: String
    }
  },
  data() {
    return {
      store: null
    };
  },
  async created() {
    const vm = this;
    try {
      const resp = vm.$http.get("/customers/" + vm.id);
      let r = await resp;
      vm.store = resp.data;
    } catch (error) {
      const obj = {
        message: `${error.response.status}: ${error.response.statusText}`,
        color: "error"
      };
      vm.$root.openSnackbar(obj);
    }
  }
};
</script>

<style scoped lang="scss"></style>
