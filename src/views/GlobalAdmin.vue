<template>
  <v-container>
    <v-row>
      <v-col cols="4">
        <v-btn id="create-store-button">Create Store</v-btn>

        <store-list :stores="stores" class="mt-4"></store-list>
      </v-col>
      <v-row justify="center">
        <store-modal activator="#create-store-button"></store-modal>
      </v-row>
    </v-row>
  </v-container>
</template>

<script lang="ts">
import StoreModal from "@/components/global/StoreModal.vue";

import StoreList from "@/components/global/StoreList.vue";
export default {
  components: {
    StoreModal,
    StoreList
  },
  data() {
    return {
      stores: []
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
