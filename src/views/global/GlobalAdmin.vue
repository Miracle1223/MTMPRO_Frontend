<template>
  <v-container>
    <v-row>
      <v-col cols="6">
        <store-list-table :stores="stores"></store-list-table>
      </v-col>
      <v-col cols="3">
        <v-card
          class="mx-auto text-center"
          to="/global-admin/manage-manufacturers"
        >
          <v-icon size="150px" color="primary" class="ma-4">mdi-cogs</v-icon>
          <v-card-title>
            Manage Manufacturers
          </v-card-title>
        </v-card>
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
export default {
  components: {
    StoreListTable,
    CreateGarmentTypeModal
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
