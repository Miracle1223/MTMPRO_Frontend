<template>
  <v-container>
    <v-row>
      <v-col>
        <!-- RAHUL TODO
          MOVE THIS FUNCTIONALITY TO REVIEW AND LOCK SCREEN OF ORDER
         -->
        <v-btn @click="print()">Print</v-btn>
      </v-col>
    </v-row>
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
    IconCard
  },
  methods: {
    // RAHUL TODO
    // MOVE THIS FUNCTIONALITY TO REVIEW AND LOCK SCREEN OF ORDER
    async print() {
      const resp = await this.$http.post("/garment/download-garment-pdf/1");
      const arr = new Uint8Array(resp.data.data);
      const blob = new Blob([arr], { type: "application/pdf" });
      const a = document.createElement("a");
      a.style.display = "none";
      const url = window.URL.createObjectURL(blob);
      a.href = url;
      a.download = "test.pdf";
      a.click();
      window.URL.revokeObjectURL(url);
    }
  }
};
</script>

<style scoped lang="scss"></style>
