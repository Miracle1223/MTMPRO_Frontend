<template>
  <v-container>
    <v-row>
      <v-col cols="12" md="6">
        <manufacturer-list></manufacturer-list>
      </v-col>
      <v-col cols="12" md="6">
        <v-btn id="newManufacturer">New Manufacturer</v-btn>
        <create-manufacturer-modal
          activator="#newManufacturer"
        ></create-manufacturer-modal>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import ManufacturerList from "@/components/global/ManufacturerList.vue";
import CreateManufacturerModal from "@/components/global/CreateManufacturerModal.vue";
export default {
  components: {
    ManufacturerList,
    CreateManufacturerModal
  }
};
</script>

<style scoped lang="scss"></style>
