<template>
  <v-container>
    <v-row>orders</v-row>
  </v-container>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
export default {
  name: "Orders",
  created() {
    this.fetchAllOrders();
  },
  computed: {
    ...mapGetters(["storeId"])
  },
  methods: {
    ...mapActions(["setLoading"]),
    async fetchAllOrders() {
      const vm = this;
      vm.setLoading(true);
      try {
        const resp = await vm.$http.get(
          "/orders/store/" + parseInt(vm.storeId)
        );
        vm.setLoading(false);
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    }
  }
};
</script>

<style scoped lang="scss"></style>
