<template>
  <v-container>
    <v-row>
      <v-col cols="6">
        <store-list-table :stores="stores" class="mt-4"></store-list-table>
      </v-col>
      <v-row justify="center"> </v-row>
    </v-row>
  </v-container>
</template>

<script lang="ts">
import StoreListTable from "@/components/global/StoreListTable.vue";
export default {
  components: {
    StoreListTable
  },
  data() {
    return {
      stores: null
    };
  },
  async created() {
    const resp = await this.$http.get("/stores");
    if (resp.status === 200) {
      this.stores = resp.data;
    }
  }
};
</script>

<style scoped lang="scss"></style>
