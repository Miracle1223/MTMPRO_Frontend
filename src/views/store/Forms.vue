<template>
  <v-container>
    <v-row>
      {{ forms }}
    </v-row>
  </v-container>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
export default {
  async created() {
    const vm = this;
    vm.setLoading(true);
    const resp = await this.$http.get(`/forms?storeId=${vm.storeId}`);
    if (resp.status === 200) {
      vm.forms = resp.data;
    }

    vm.setLoading(false);
  },
  data() {
    return {
      forms: []
    };
  },
  computed: {
    ...mapGetters(["storeId"])
  },
  methods: {
    ...mapActions(["setLoading"])
  }
};
</script>

<style scoped lang="scss"></style>
