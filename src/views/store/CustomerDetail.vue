<template>
  <v-container>
    <v-row>
      {{ id }}
      <v-card flat outlined>
        <div class="d-flex">
          <v-icon size="50" dark color="grey" class="ml-3"
            >mdi-account-box-outline</v-icon
          >
          <div>
            <v-card-title>Customer Info</v-card-title>
            <v-card-subtitle>
              Phone: {{ customer.phonePrimary }}
            </v-card-subtitle>
          </div>
        </div>
      </v-card>
    </v-row>
  </v-container>
</template>

<script>
import { mapActions } from "vuex";
export default {
  props: {
    id: {
      type: String
    }
  },
  data() {
    return {
      customer: {}
    };
  },
  async created() {
    const vm = this;
    vm.setLoading(true);
    try {
      const resp = await vm.$http.get("/customers/" + vm.id);
      vm.customer = resp.data;
      vm.setLoading(false);
    } catch (error) {
      const obj = {
        message: `${error.response.status}: ${error.response.statusText}`,
        color: "error"
      };
      vm.$root.openSnackbar(obj);
    }
  },
  methods: {
    ...mapActions(["setLoading"])
  }
};
</script>

<style scoped lang="scss"></style>
