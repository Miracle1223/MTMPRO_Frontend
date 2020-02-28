<template>
  <v-container>
    <v-row>
      <template v-for="f in forms">
        <v-col :key="f.id" cols="12" sm="4" md="3">
          <v-card class="" :to="'/manage-forms/' + f.id">
            <v-icon :size="iconSize" color="primary" class=" d-flex">
              mdi-pencil-outline
            </v-icon>
            <!-- <v-divider class='mx-5'/> -->
            <v-card-title>
              {{ f.garmentType.name }}
            </v-card-title>
            <v-card-subtitle v-if="subtitle">
              {{ f.manufacturer.name }}
            </v-card-subtitle>
          </v-card>
        </v-col>
      </template>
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
    ...mapGetters(["storeId"]),
    iconSize() {
      switch (this.$vuetify.breakpoint.name) {
        case "sm":
          return "100px";
        case "xs":
          return "100px";
        default:
          return "150px";
      }
    }
  },
  methods: {
    ...mapActions(["setLoading"])
  }
};
</script>

<style scoped lang="scss"></style>
