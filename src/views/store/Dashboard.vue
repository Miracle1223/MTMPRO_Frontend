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
    const resp = await this.$http.get(`/stores/${this.storeId}`);
    if (resp.status === 200) {
      this.dashboardData = resp.data;
    }
    this.setLoading(false);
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
