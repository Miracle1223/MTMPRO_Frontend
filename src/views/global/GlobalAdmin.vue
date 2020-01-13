<template>
  <v-container>
    <v-row>
      <v-col cols="12" md="6">
        <store-list-table></store-list-table>
      </v-col>
      <v-col cols="12" md="3" sm="4">
        <icon-card
          to="/global-admin/manage-manufacturers"
          icon="mdi-cogs"
          title="Manage Manufacturers"
        >
        </icon-card>
      </v-col>
      <v-col cols="12" md="3" sm="4">
        <icon-card
          to="/global-admin/manage-garment-types"
          icon="mdi-cogs"
          title="Manage Garment Types"
        >
        </icon-card>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <v-btn id="newGarmentType">New Garment Type</v-btn>
        <create-garment-type-modal
          activator="#newGarmentType"
        ></create-garment-type-modal>
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts">
import StoreListTable from "@/components/global/StoreListTable.vue";
import CreateGarmentTypeModal from "@/components/global/CreateGarmentTypeModal.vue";
import IconCard from "@/components/IconCard.vue";
export default {
  components: {
    StoreListTable,
    CreateGarmentTypeModal,
    IconCard
  }
};
</script>

<style scoped lang="scss"></style>
