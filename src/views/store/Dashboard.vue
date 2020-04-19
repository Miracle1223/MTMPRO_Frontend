<template>
  <v-container>
    <v-row>
      <v-col>
        store admin
        {{ dashboardData }}
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
export default {
  async created() {
    this.setLoading(true);
    try {
      const resp = await this.$http.get(`/stores/${this.storeId}`);
      this.dashboardData = resp.data;
      this.setLoading(false);
    } catch (error) {
      const obj = {
        message: `${error.response.status}: ${error.response.statusText}`,
        color: "error"
      };
      vm.$root.openSnackbar(obj);
    }
  },
  data() {
    return {
      dashboardData: null
    };
  },
  computed: {
    ...mapGetters(["storeId"])
  },
  methods: {
    ...mapActions(["setLoading"]),
    manageDefaultTemplate(gt) {
      this.$refs.mt.open(gt);
    }
  }
};
</script>

<style scoped lang="scss"></style>
