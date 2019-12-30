<template>
  <v-container>
    <v-row>
      <v-col cols="6">
        <store-list :stores="stores" class="mt-4"></store-list>
      </v-col>
      <v-row justify="center"> </v-row>
    </v-row>
  </v-container>
</template>

<script lang="ts">
import StoreList from "@/components/global/StoreList.vue";
export default {
  components: {
    StoreList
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
