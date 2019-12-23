<template>
  <v-container>
    <v-row>
      <v-col>
        <v-btn id="create-store-button">Create Store</v-btn>
      </v-col>
      <v-row justify="center">
        <store-modal activator="#create-store-button"></store-modal>
      </v-row>
    </v-row>
  </v-container>
</template>

<script lang="ts">
import StoreModal from "@/components/StoreModal.vue";
export default {
  components: {
    StoreModal
  }
};
</script>

<style scoped lang="scss"></style>
