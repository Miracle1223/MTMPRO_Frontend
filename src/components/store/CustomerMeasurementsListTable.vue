<template>
  <div>
    <v-card flat outlined width="100%">
      <v-card-title>
        Measurements
        <v-spacer />
        <v-btn color="primary" id="add-measurements-button">
          <v-icon size="20" dark color="grey">mdi-plus</v-icon>Add Measurements
        </v-btn>
      </v-card-title>
      <v-card-text class="py-0">
        <v-data-table
          :headers="headers"
          :items="items"
          :items-per-page="5"
          sort-by="id"
          class="elevation-1"
          :loading="false"
          no-data-text="No Data"
        >
          <template v-slot:item.action>
            <v-btn icon>
              <v-icon small color="grey">mdi-pencil</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <add-measurements-modal
      activator="#add-measurements-button"
    ></add-measurements-modal>
  </div>
</template>

<script>
import AddMeasurementsModal from "./AddMeasurementsModal.vue";
export default {
  name: "customerMeasurementsListTable",
  components: {
    AddMeasurementsModal
  },
  data() {
    return {
      stores: null,
      headers: [
        { text: "Manufacturer", value: "manufacturer" },
        { text: "Garments", value: "garments" },
        { text: "", value: "action" }
      ],
      items: [
        {
          id: "1",
          manufacturer: "Adrian Jules",
          garments: "coat"
        },
        {
          id: "2",
          manufacturer: "Adrian Jules",
          garments: "pant"
        }
      ]
    };
  }
};
</script>

<style lang="scss" scoped></style>
