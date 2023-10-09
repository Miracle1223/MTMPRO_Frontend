<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="700">
    <v-card min-width="500" elevation="6">
      <!--                 style="margin-top: 56px" -->
      <div class="d-flex flex-row secondary">
        <v-card-title class="white--text">
          <!-- <v-icon size="26" class="mr-3" color="white"
            >mdi-package-variant</v-icon
          > -->
          Shipment
        </v-card-title>
      </div>
      <!-- <v-card-subtitle
        class="grey--text grey--lighten-3 pl-16 mt-n6"
        >{{ addedGarments.length }} garments</v-card-subtitle
      > -->
      <template v-if="addedGarments.length">
        <!-- Shipment Table -->
        <v-data-table
          :items="addedGarments"
          :items-per-page="-1"
          mobile-breakpoint="200"
          fixed-header
          hide-default-footer
          class="shipment-table custom-scroll mt-3 mx-4"
          disable-pagination
          :headers="header"
          flat
          no-data-text="No garments"
        >
          <template v-slot:[`item.created`]="{ item }">
            {{ item.created | twoformatyear1 }}
          </template>
          <template v-slot:[`item.store`]="{ item }">
            {{ storeName(item) }}
          </template>
          <template v-slot:[`item.customer`]="{ item }">
            {{ item.customer }}
          </template>
          <template v-slot:[`item.priority`]="{ item }">
            <span class="text-capitalize">{{ item.priority }}</span>
          </template>
          <template v-slot:[`item.fabric`]="{ item }">
            <div class="d-flex flex-column">
              <div class="d-flex align-center">
                <div>{{ item.fabricName }}</div>
                <div v-if="item.fabricNumber">
                  &nbsp;{{ item.fabricNumber }}
                </div>
                <div class="ml-auto">
                  <fabric-order-status
                    isPOEnabled
                    :fabricStatus="item.firstFabricStatus"
                    :sendDate="item.firstFabricSendDate"
                  />
                </div>
              </div>
              <div class="d-flex align-center">
                <div>{{ item.fabricName2 }}</div>
                <div v-if="item.fabricNumber2">
                  &nbsp;{{ item.fabricNumber2 }}
                </div>
                <div class="ml-auto">
                  <fabric-order-status
                    isPOEnabled
                    :fabricStatus="item.secondFabricStatus"
                    :sendDate="item.secondFabricSendDate"
                  />
                </div>
              </div>
            </div>
          </template>
          <template v-slot:[`item.priorityCol`]="{ item }">
            <v-icon v-if="item.priority === 'rush'" color="error lighten-1">
              mdi-timer
            </v-icon>
          </template>
        </v-data-table>
      </template>
      <template v-else>
        <v-card-text class="pt-6">
          Add garment to begin this shipment
        </v-card-text>
        <div class="table-placeholder"></div>
      </template>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn depressed @click="cancel">Close</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import {
  garmentStatuses,
  importantStatuses,
  orderStatuses,
  invalidStatus,
} from "@/utils/statusUtils";
import { filters } from "@/utils/filters";
import FabricOrderStatus from "@/components/store/garments/FabricOrderStatus.vue";

export default {
  props: {
    activator: String,
    selectedGarments: Array,
  },
  components: {
    FabricOrderStatus,
  },
  filters,
  data() {
    return {
      garmentStatuses,
      importantStatuses,
      orderStatuses,
      invalidStatus,
      dialog: false,
      mfrRef: false,
      savingTag: false,
      addedGarments: [],
      shipmentId: null,
      header: [
        // { text: "Submitted", value: "created", width: 60 },
        {
          text: "Customer",
          value: "customer",
          cellClass: "customer-name",

          // width: "180px",
        },
        { text: "Type", value: "garmentType" },
        // { text: "Manf", value: "manf" },
        { text: "Garment #", value: "garmentNumber" },
        {
          text: "Mfr Ref #",
          value: "mfrRef",
        },
        { text: "Fabric #", value: "fabric", sortable: false },
        { value: "priorityCol", width: "1%", sortable: false },
      ],
    };
  },
  methods: {
    open(shipment) {
      this.shipmentId = shipment.id;
      this.addedGarments = [];
      this.dialog = true;
      this.mfrRef = "";
      this.fetchShipmentById();
    },
    cancel() {
      this.dialog = false;
    },
    async fetchShipmentById() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/m/portals/shipment/${vm.shipmentId}`);
        const garments = resp.data.garments;
        vm.addedGarments = garments.map((garment) => {
          const obj = {};
          vm.updateGarment(obj, garment);
          return obj;
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    updateGarment(obj, item) {
      obj.id = item.id;
      obj.order = item.order;
      obj.isExpired = item.isExpired;
      if (item.createdDate) {
        obj.created = new Date(item.createdDate);
      } else {
        obj.created = null;
      }
      obj.created_org = item.createdDate;
      obj.garmentId = item.id;
      obj.submittedUser = item.submittedUser;
      obj.status = item.statusWorkflow;
      let statusWorkflow = item.statusWorkflow.toUpperCase();
      if (statusWorkflow == "SUBMITTED") {
        obj.statuses = this.orderStatuses[0];
      } else {
        obj.statuses = this.orderStatuses.find(
          (o) => o.name.toUpperCase() === item.statusWorkflow.toUpperCase()
        );
      }
      if (!obj.statuses) {
        obj.statuses = { ...invalidStatus };
      }
      obj.fabricName = item.fabric_source;
      obj.fabricSourceId = item.fabric_source_id;
      obj.fabricNumber = item.fabric_number;
      obj.isStockFabric = item.isStockFabric;
      obj.fabricName2 = item.fabric_source2;
      obj.fabricSourceId2 = item.fabric_source_id2;
      obj.fabricNumber2 = item.fabric_number2;
      obj.isStockFabric2 = item.isStockFabric2;
      obj.firstFabricStatus = item.firstFabricStatus;
      obj.firstFabricSendDate = item.firstFabricSendDate;
      obj.secondFabricStatus = item.secondFabricStatus;
      obj.secondFabricSendDate = item.secondFabricSendDate;
      obj.fabric = { fabricImage: item.garmentImage };
      obj.garmentNumber = item.garmentNumber ? item.garmentNumber : "";
      obj.customer_id = item.order.customer.id;
      if (item.expected_by) {
        obj.expectedBy = new Date(item.expected_by);
      } else {
        obj.expectedBy = null;
      }
      obj.estShippingDate = filters.normalDate1(item.estShippingDate);
      obj.shipToClient = item.shipToClient;
      obj.garmentType = item.form
        ? item.form.garmentType
          ? item.form.garmentType.name
          : item.form.compositeGarmentType.name
        : item.garmentTypeName;
      obj.customer = item.order.customer.lastName;

      obj.customerObj = item.order.customer;
      obj.storeUserId = item.order ? item.order.storeUserId : "";
      obj.createdBy = item.storeUserPicture;
      obj.createdByName =
        item.storeUserFirstName + " " + item.storeUserLastName;
      obj.garmentStatus = item.garmentStatus;
      obj.priority = item.priority;
      obj.productionStatus = item.productionStatus;
      obj.form = item.form;
      obj.status_date = item.status_date;
      obj.showName = item.showName;
      obj.storeUserFirstName = item.storeUserFirstName;
      obj.mfrRef = item.mfrRef;
      obj.storeLocation = item.order.storeLocation;
      obj.selected = false;
    },
  },
};
</script>
<style scoped lang="scss"></style>
