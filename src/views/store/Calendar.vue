<template>
  <v-container class="pt-0">
    <v-row style="height: 100vh">
      <v-col class="col-md-4 text-right px-7 pt-10" style="background: #f9f9f9">
        <v-card outlined>
          <v-date-picker
            header-color="secondary"
            color="primary"
            full-width
            v-model="date"
            min="2022-05-11"
            max="2022-12-30"
            @change="onChangeDate"
          ></v-date-picker>
          <!-- :allowed-dates="allowedDates" -->
        </v-card>
      </v-col>
      <v-divider vertical></v-divider>
      <v-col class="col-md-8">
        <!-- <v-tabs class="mt-5">
  <v-tab>Due Dates</v-tab>
  <v-tab>Statuses</v-tab>
  <v-tab-item></v-tab-item>
  <v-tab-item></v-tab-item>
</v-tabs> -->

        <v-card flat>
          <!-- <v-card-title class="title headline pt-7 pb-7">
            Status Updates
          </v-card-title> -->

          <v-card-text class="pt-7">
            <div class="mb-2">
              <v-chip label small dark color="grey darken-3">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                  >mdi-calendar-alert</v-icon
                >
                Client Need-By Date
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon left size="16" color="grey darken-2"
                  >mdi-calendar-today</v-icon
                >
                Due Today
              </v-chip>
            </div>
            <v-divider class="mb-2"></v-divider>
            <!-- <div class="mb-8">
              <v-data-table
                :headers="headers"
                :items="manufacturers ? manufacturers : []"
                :items-per-page="-1"
                sort-by="name"
                :loading="manufacturers === null"
                no-data-text="No manufacturer shipping info available. Please add order forms to get started."
                :mobile-breakpoint="200"
                :search="search"
                hide-default-footer
              >
                <template v-slot:[`item.shippingAddress`]="{ item }">
                  <div class="show-note" v-html="item.shippingAddress"></div>
                </template>
                <template v-slot:[`item.action`]="{ item }">
                  <v-btn
                    small
                    depressed
                    id="manage-manufacturer-displayName"
                    class="mr-2 primary--text"
                    @click="editShippingAddress(item)"
                  >
                    <v-icon size="15" class="mr-2" color="primary"
                      >mdi-pencil</v-icon
                    >
                    Shipping Address
                  </v-btn>
                </template>
              </v-data-table>
            </div> -->

            <div>
              <v-chip label small dark color="grey darken-3">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                  >mdi-airplane-clock</v-icon
                >
                Est Shipping Date
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon left size="16" color="grey darken-2"
                  >mdi-calendar-today</v-icon
                >
                Due Today
              </v-chip>
            </div>
            <v-divider class="mt-2 mb-2"></v-divider>
            <div class="mb-8">
              <v-data-table
                :headers="headers"
                :items="shippingGarments"
                :items-per-page="-1"
                sort-by="name"
                no-data-text="No garments"
                :mobile-breakpoint="200"
                hide-default-footer
              >
                <template v-slot:[`item.customer`]="{ item }">
                  <div class="d-flex align-center">
                    <v-menu
                      right
                      open-on-hover
                      offset-x
                      transition="slide-y-reverse-transition"
                      nudge-top="4"
                      min-width="300"
                      close-on-click
                      :close-on-content-click="false"
                      v-model="item.showCustomerPreviewCard"
                    >
                      <template v-slot:activator="{ on: onMenu }">
                        <!-- <v-icon  size="16" color="grey lighten-1" v-on="onMenu" class="mr-2"
                            >mdi-account-circle</v-icon
                          > -->
                        <!-- show preview on hover -->
                        <div
                          v-if="$vuetify.breakpoint.mdAndUp"
                          v-on="onMenu"
                          class="customer-name"
                        >
                          <router-link
                            class="hover-links"
                            :to="
                              '/clients/' + item.customerObj.id + '?tab=orders'
                            "
                          >
                            {{ item.customer }}
                          </router-link>
                        </div>
                        <!-- else smAndDown do not show on hover -->
                        <div v-else class="customer-name">
                          <router-link
                            class="hover-links"
                            :to="
                              '/clients/' + item.customerObj.id + '?tab=orders'
                            "
                          >
                            {{ item.customer }}
                          </router-link>
                        </div>
                      </template>
                      <customer-preview-card
                        :customer="item.customerObj"
                        :tags="tags"
                        @close="item.showCustomerPreviewCard = false"
                      />
                    </v-menu>
                  </div>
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
                          :isPOEnabled="isPOEnabled"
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
                          :isPOEnabled="isPOEnabled"
                          :fabricStatus="item.secondFabricStatus"
                          :sendDate="item.secondFabricSendDate"
                        />
                      </div>
                    </div>
                  </div>
                </template>
                <template v-slot:[`item.garmentType`]="{ item }">
                  {{
                    item.form.garmentType
                      ? item.form.garmentType.name
                      : item.form.compositeGarmentType.name
                  }}
                </template>
              </v-data-table>
            </div>

            <template v-for="(status, i) in statuses">
              <div :key="i" v-if="status.isTimer">
                <div>
                  <v-chip label small dark :color="status.color">
                    <v-icon
                      size="15"
                      color="white"
                      style="opacity: 0.6"
                      left
                      class="mr-3"
                      >{{ status.icon }}</v-icon
                    >{{ status.name }}
                  </v-chip>
                  <v-chip label small color="grey lighten-3" class="ml-2">
                    <v-icon left size="16" color="grey darken-2"
                      >mdi-timer-outline</v-icon
                    >
                    {{ status.timer }} days
                  </v-chip>
                </div>
                <v-divider class="mt-2"></v-divider>
                <div class="mb-8">list of garments here</div>
              </div>
            </template>

            <!-- <div>
              <v-chip label small dark color="#507eab">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                  >mdi-content-cut</v-icon
                >In Production
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon left size="16" color="grey darken-2"
                  >mdi-timer-outline</v-icon
                >
                20 days
              </v-chip>
            </div>
            <v-divider class="mt-2"></v-divider>
            <div class="mb-8">list of garments here</div>
            <div>
              <v-chip label small dark color="#723d5a">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                  >mdi-tag</v-icon
                >In Alterations
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon left size="16" color="grey darken-2"
                  >mdi-calendar-today</v-icon
                >
                Due Today
              </v-chip>
              <v-icon class="mx-4" size="25" color="grey"
                >mdi-arrow-right-thin</v-icon
              >
              <v-chip label small dark color="#99567a">
                <v-icon
                  size="16"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                  >mdi-tag-check</v-icon
                >Alterations Ready
              </v-chip>
            </div>
            <v-divider class="mt-2"></v-divider>
            <div class="mb-8">list of garments here</div>
            <div>
              <v-chip label small dark color="#39417e">
                <v-icon
                  size="15"
                  color="white"
                  style="opacity: 0.6"
                  left
                  class="mr-3"
                  >mdi-airplane</v-icon
                >Shipped from Mfr
              </v-chip>
              <v-chip label small color="grey lighten-3" class="ml-2">
                <v-icon size="16" left color="grey darken-2"
                  >mdi-timer-outline</v-icon
                >
                4 days
              </v-chip>
            </div>
            <v-divider class="mt-2"></v-divider>
            <div class="mb-8">list of garments here</div> -->
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import {
  garmentStatuses,
  importantStatuses,
  filters,
  invalidStatus,
} from "@/utils/utils";
import { mapGetters } from "vuex";
import moment from "moment";
import CustomerPreviewCard from "@/components/store/CustomerPreviewCard";
import FabricOrderStatus from "@/components/store/garments/FabricOrderStatus";

export default {
  components: {
    FabricOrderStatus,
    CustomerPreviewCard,
  },
  created() {
    this.garmentStatuses.forEach((garmentStatus) => {
      let obj = { ...garmentStatus };
      obj.isVisible = true;
      obj.isTimer = false;
      obj.isHighlight = false;
      obj.isDueDate = false;
      obj.timer = 0;

      if (
        this.importantStatuses.find(
          (status) => status.toUpperCase() == obj.name.toUpperCase()
        )
      ) {
        obj.isVisible = 2;
      }

      this.statuses.push(obj);
    });

    this.fetchStatuses();
    this.fetchGarmentsForCalendar();
  },
  data() {
    return {
      date: moment().format("YYYY-MM-DD"),
      headers: [
        { text: "Customer name", value: "customer" },
        { text: "Fabric", value: "fabric", sortable: false },
        { text: "Garment Type", value: "garmentType" },
        { text: "Garment Number", value: "garmentNumber" },
      ],
      statuses: [],
      shippingGarments: [],
      garmentStatuses,
      importantStatuses,
    };
  },
  computed: {
    ...mapGetters(["storeId", "isPOEnabled"]),
  },
  methods: {
    async fetchStatuses() {
      try {
        const resp = await this.$http.get("/stores/statuses/" + this.storeId);

        resp.data.forEach((item) => {
          let index = this.statuses.findIndex(
            (status) => status.name.toUpperCase() == item.name.toUpperCase()
          );
          if (index != -1) {
            if (this.statuses[index].isVisible != 2) {
              this.statuses[index].isVisible = item.isVisible;
            }
            this.statuses[index].isTimer = item.isTimer;
            this.statuses[index].isHighlight = item.isHighlight;
            this.statuses[index].timer = item.timer || 0;
            this.statuses[index].isDueDate = item.isDueDate;
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async fetchGarmentsForCalendar() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/garment/calendar/${vm.storeId}/${vm.date}`
        );
        const { shippingGarments, timerStatuses } = resp.data;
        this.shippingGarments = shippingGarments.map((garment) => {
          const obj = {};
          this.updateGarment(obj, garment);
          return obj;
        });
        console.log(timerStatuses);
      } catch (error) {
        console.log(error);
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    onChangeDate() {
      this.fetchGarmentsForCalendar();
    },
    updateGarment(obj, item) {
      obj.id = item.id;
      obj.order = item.order;
      obj.showCustomerPreviewCard = false;
      if (item.createdDate) {
        obj.created = new Date(item.createdDate);
      } else {
        obj.created = null;
      }
      obj.created_org = item.createdDate;
      obj.garmentId = item.id;
      obj.submittedUser = item.submittedUser;
      obj.status = item.statusWorkflow;
      obj.statuses = this.garmentStatuses.find(
        (o) => o.name.toUpperCase() === item.statusWorkflow.toUpperCase()
      );
      if (!obj.statuses) {
        obj.statuses = { ...invalidStatus };
      }
      obj.fabricName = item.fabric_source;
      obj.fabricSourceId = item.fabric_source_id;
      obj.fabricNumber = item.fabric_number;
      obj.fabricName2 = item.fabric_source2;
      obj.fabricSourceId2 = item.fabric_source_id2;
      obj.fabricNumber2 = item.fabric_number2;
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
      obj.customer =
        item.order.customer.firstName + " " + item.order.customer.lastName;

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
    },
    // allowedDates: (val) => parseInt(val.split("-")[2], 10) % 2 === 0,
  },
};
</script>

<style scoped lang="scss">
tbody tr {
  .hover-icon {
    opacity: 0;
    margin-top: 4px;
  }
  &:hover .hover-icon {
    opacity: 1;
  }
}
</style>
