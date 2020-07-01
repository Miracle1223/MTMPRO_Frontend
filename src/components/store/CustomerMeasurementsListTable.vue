<template>
  <div>
    <v-card flat outlined width="100%">
      <v-card-title>
        Measurements
        <v-spacer />
        <v-btn
          @click="$refs.addOrderMeasurements.open()"
          color="primary"
          id="add-measurements-button"
        >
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
    <!-- dialogue / modal for selecting garment-type -->
    <AddOrderMeasurementsModal
      @continue="openEMModal"
      :itemsForMeasurements="itemsForMeasurements"
      ref="addOrderMeasurements"
    />
    <!-- full screen dialog for editing Master Measurements -->
    <edit-measurement-modal
      :loading="loadingEMModal"
      :garment="childFields"
      @done="addMasterMeasurements"
      ref="addMeasurementsModal"
    />
  </div>
</template>

<script>
import AddOrderMeasurementsModal from "@/components/store/AddOrderMeasurementsModal.vue";
import EditMeasurementModal from "@/components/store/edit-measurement/EditMeasurementModal";
export default {
  name: "customerMeasurementsListTable",
  components: {
    AddOrderMeasurementsModal,
    EditMeasurementModal
  },
  props: {
    garmentTypes: {
      type: Array,
      default: () => []
    }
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
      ],
      childFields: [],
      loadingEMModal: false
    };
  },
  computed: {
    itemsForMeasurements() {
      const vm = this;
      if (vm.garmentTypes && vm.garmentTypes.length) {
        let output = [];
        vm.garmentTypes.forEach(element => {
          output.push({
            id: element.id,
            name: element.name,
            manufacturer: null,
            form: element.childFields
          });
        });
        return output;
      } else {
        return [];
      }
    }
  },
  methods: {
    openEMModal(item) {
      const vm = this;
      item.forEach(element => {
        element.form = element.form.filter(el => el.type === "MEASUREMENT");
      });
      vm.childFields = item;
      vm.$refs.addMeasurementsModal.open();
    },
    addMasterMeasurements(item) {
      const vm = this;
      vm.$refs.addMeasurementsModal.close();
    }
  }
};
</script>

<style lang="scss" scoped></style>
