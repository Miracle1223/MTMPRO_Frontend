<template>
  <v-container>
    <v-row>
      <v-col cols="12" md="6">
        <store-list-table></store-list-table>
      </v-col>
      <v-col cols="12" md="3" sm="4">
        <icon-card
          to="/manufacturers"
          icon="mdi-office-building"
          title="Manage Manufacturers"
        >
        </icon-card>
      </v-col>
      <v-col cols="12" md="3" sm="4">
        <icon-card
          to="/garment-types"
          icon="mdi-tshirt-crew"
          title="Manage Garment Types"
        >
        </icon-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts">
import StoreListTable from "@/components/global/stores/StoreListTable.vue";
import IconCard from "@/components/utility/IconCard.vue";
export default {
  components: {
    StoreListTable,
    IconCard,
  },
};
</script>

<style scoped lang="scss"></style>
