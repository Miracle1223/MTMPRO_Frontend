<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="1000">
    <v-card class="pt-3 pl-3 pr-5 pb-5">
      <!-- <template v-if="itemsforTemplate.length !== 0"> -->
      <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="reset()"
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>

      <v-stepper class="pb-5" v-model="formStep" style="box-shadow: none">
        <v-stepper-header>
          <v-stepper-step :complete="formStep > 1" step="1">
            <span class="stepper-caption">Select Garment</span>
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step :complete="formStep > 2" step="2">
            <span class="stepper-caption">Make Adjustments</span>
          </v-stepper-step>
          <v-divider></v-divider>
          <v-stepper-step step="3">
            <span class="stepper-caption">Review and Finalize</span>
          </v-stepper-step>
        </v-stepper-header>
        <v-stepper-items>
          <v-stepper-content step="1">
            <v-data-table
              v-model="selectedGarments"
              class="status-check"
              show-select
              :headers="header"
              :items="items"
              :items-per-page="10"
              :search="search"
              :custom-sort="customSort"
              flat
              no-data-text="No Data"
            >
              <template v-slot:expanded-item="{ headers, item }">
                <td :colspan="headers.length">
                  More info about {{ item.name }}
                </td>
              </template>
              <template v-slot:[`item.customer`]="{ item }">
                <div class="d-flex align-center">
                  <router-link
                    class="hover-links"
                    :to="'/clients/' + item.customerObj.id + '?tab=orders'"
                  >
                    {{ item.customer }}
                  </router-link>
                </div>
              </template>
              <template v-slot:[`item.fabric`]="{ item }">
                <div class="d-flex align-center">
                  <div>
                    <v-menu
                      offset-x
                      open-on-hover
                      nudge-top="96"
                      transition="slide-x-transition"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-avatar
                          tile
                          size="42"
                          class="swatch"
                          v-if="item.fabric.fabricImage"
                          v-on="on"
                          v-bind="attrs"
                        >
                          <img
                            :src="UpdateFabricURL(item.fabric.fabricImage)"
                          />
                        </v-avatar>
                        <v-avatar
                          tile
                          size="42"
                          color="grey lighten-2"
                          class="swatch"
                          v-else
                          ><img class="img-optimize"
                        /></v-avatar>
                      </template>
                      <v-card
                        height="230"
                        width="230"
                        :img="item.fabric.fabricImage"
                      ></v-card>
                    </v-menu>
                  </div>
                  <div v-if="$vuetify.breakpoint.smAndUp" class="ml-2">
                    <div>{{ item.fabricName }}</div>
                    <div>{{ item.fabricNumber }}</div>
                  </div>
                </div>
              </template>
              <template v-slot:[`item.status`]="{ item }">
                <v-chip
                  class="px-2"
                  dark
                  small
                  label
                  :color="item.statuses.color"
                  v-if="item.statuses"
                  @click="
                    $refs.garmentStatusTimeline.open(
                      item.garmentId,
                      item.submittedUser,
                      item.createdBy,
                      item.garmentType,
                      item.fabric.fabricImage,
                      item.garmentNumber,
                      item.form &&
                        item.form.manufacturer &&
                        item.form.manufacturer.showName
                    )
                  "
                >
                  <!-- <v-icon
                    class="mr-1"
                    size="14"
                    style="opacity: 0.5"
                    v-if="item.statuses"
                    >{{ item.statuses.icon }}</v-icon
                  >
                  <v-icon
                    size="13"
                    style="
                      position: absolute;
                      margin-left: 3px;
                      margin-top: -4px;
                      opacity: 0.6;
                    "
                    v-if="item.statuses.prependIcon"
                  >
                    {{ item.statuses.prependIcon }}
                  </v-icon> -->
                  <span> {{ item.statuses.name }}</span>
                </v-chip>
              </template>
              <template v-slot:[`item.createdBy`]="{ item }">
                <v-tooltip bottom>
                  <template v-slot:activator="{ on }">
                    <v-avatar size="28" v-on="on">
                      <img
                        alt="Avatar"
                        :src="item.createdBy"
                        class="img-optimize user"
                      />
                    </v-avatar>
                  </template>
                  <span>{{ item.createdByName }}</span>
                </v-tooltip>
              </template>
              <template v-slot:[`item.created`]="{ item }">
                {{ item.created | twoformatyear1 }}
              </template>
              <template v-slot:[`item.expectedBy`]="{ item }">
                {{ item.expectedBy | twoformatyear1 }}
              </template>
              <template v-slot:[`item.status_date`]="{ item }">
                {{ diffDate(item.status_date) }}
              </template>
              <template v-slot:[`item.action`]="{ item }">
                <v-menu
                  offset-x
                  left
                  transition="slide-x-reverse-transition"
                  nudge-top="4"
                >
                  <template v-slot:activator="{ on: onMenu }">
                    <v-btn
                      icon
                      :small="$vuetify.breakpoint.smAndUp"
                      class="float-right"
                      v-on="onMenu"
                    >
                      <v-icon size="20">mdi-dots-vertical</v-icon>
                    </v-btn>
                  </template>
                  <v-card>
                    <v-list dense class="py-0">
                      <v-list-item
                        class="pl-4 pr-10"
                        @click="navToOrderDetail(item.order, item.customer_id)"
                      >
                        <v-list-item-icon class="mr-3">
                          <v-icon size="19">mdi-arrow-right-thin</v-icon>
                        </v-list-item-icon>
                        <v-list-item-title>Go to order</v-list-item-title>
                      </v-list-item>

                      <v-list-item class="pl-4 pr-10" @click="viewForm(item)">
                        <v-list-item-icon class="mr-3">
                          <v-icon size="19">mdi-file-document-outline</v-icon>
                        </v-list-item-icon>
                        <v-list-item-title>Preview</v-list-item-title>
                      </v-list-item>

                      <v-list-item
                        class="pl-4 pr-10"
                        @click="downloadPdf(item)"
                      >
                        <v-list-item-icon class="mr-3">
                          <v-icon size="19">mdi-tray-arrow-down</v-icon>
                        </v-list-item-icon>
                        <v-list-item-title>Download PDF</v-list-item-title>
                      </v-list-item>
                    </v-list>
                  </v-card>
                </v-menu>
              </template>

              <!-- <template v-slot:[`item.status`]="{ item }">
                  <v-chip
                    outlined
                    small
                    label
                    color="blue"
                    @click="$refs.garmentStatusTimeline.open()"
                  >
                    Status Label
                  </v-chip>
                </template> -->
            </v-data-table>
            <div class="mb-5 d-flex justify-space-between">
              <v-btn
                color="primary"
                elevation="0"
                :disabled="
                  manufacturerId == null ||
                  manufacturerId == '' ||
                  manfAlreadyExist
                "
                @click="formStep = 2"
                class="mr-2"
              >
                <!-- :disabled="garmentTypes.length && !loading && (manufacturerId != null)" -->
                Next
              </v-btn>
              <v-btn text @click="reset()">Cancel</v-btn>
            </div>
          </v-stepper-content>
          <v-stepper-content step="2">
            <v-card-text class="pa-0" v-if="!isVerified">
              Which order forms would you like to add?
            </v-card-text>
            <v-card-text class="pt-2 pb-10" v-else>
              Good news! MTMPRO will automatically load all of the necessary
              forms for this manufacturer. Click "Add Forms" to continue.
            </v-card-text>

            <v-row class="garment-list d-block mt-3 mb-7" v-if="!isVerified">
              <v-col
                col="12"
                v-for="(gt, index) in garmentTypes"
                :key="index"
                class="py-0"
              >
                <div class="garment-item d-inline-block">
                  <v-checkbox
                    v-if="alreadyExist(gt)"
                    dense
                    v-model="selected"
                    :label="gt.name"
                    :disabled="!manufacturerId || alreadyExist(gt)"
                    hide-details
                    color="accent"
                  ></v-checkbox>
                  <v-checkbox
                    v-else
                    dense
                    v-model="garmentTypeId"
                    :value="gt.id"
                    :label="gt.name"
                    hide-details
                    color="accent"
                  ></v-checkbox>
                </div>
              </v-col>
            </v-row>

            <div class="pb-3">
              <v-btn
                elevation="0"
                color="primary"
                :loading="creating"
                class="mr-2"
                :disabled="
                  !manufacturerId || (!isVerified && !garmentTypeId.length)
                "
              >
                Add Order Forms
              </v-btn>
              <v-btn text @click="formStep = 1"> Back </v-btn>
            </div>
          </v-stepper-content>
        </v-stepper-items>
      </v-stepper>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils.js";
export default {
  props: {
    activator: String,
    existingforms: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      formStep: 1,
      steps: 2,
      dialog: false,
      manufacturers: [],
      garmentTypes: [],
      manufacturerId: null,
      manufacturerName: null,
      garmentTypeId: [],
      creating: false,
      rules: formInputRules,
      loading: false,
      selected: true,
      searchInput: "",
      isGlobalAdmin: false,
      isVerified: false,
      existingVerifiedManufacturer: [],
      manfAlreadyExist: false,
      header: [
        { text: "Date", value: "created" },
        // { text: "User", value: "createdBy" },
        {
          text: "Client Name",
          value: "customer",
          cellClass: "customer-name",
          width: "180px",
        },
        { text: "Garment", value: "garmentType" },
        // { text: "Manf", value: "manf" },
        { text: "Garment #", value: "garmentNumber" },
        { text: "Fabric", value: "fabric" },
        { text: "Fabric Source", value: "fabricName", align: " d-none" },
        { text: "Fabric #", value: "fabricNumber", align: " d-none" },
        { text: "Need By", value: "expectedBy" },
        { text: "Status", value: "status" },
        {
          text: "Days in Status",
          value: "status_date",
          align: "center",
          width: 30,
        },
        { text: false, value: "action", sortable: false, width: 26 },
      ],
      items: [
        {
          id: 1,
          createdDate: "1/2/22",
          customerObj: {},
          fabric: {},
        },
      ],
      selectedGarments: [
        {
          id: 1,
          createdDate: "1/2/22",
          customerObj: {},
          fabric: {},
        },
      ],
      search: "",
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open() {
      this.dialog = true;
    },
    resetManf() {
      this.manufacturerId = null;
      this.manufacturerName = null;
      this.isVerified = false;
    },
    reset() {
      this.dialog = false;
      this.formStep = 1;
    },
    customSort(items, index, isDesc) {
      if (index[0] != "status_date") {
        items.sort((a, b) => {
          if (isDesc[0]) {
            return a[index] < b[index] ? -1 : 1;
          } else {
            return b[index] < a[index] ? -1 : 1;
          }
        });
      } else {
        items.sort((a, b) => {
          let da = this.diffDate(a[index]),
            db = this.diffDate(b[index]);

          if (isDesc[0]) {
            return da < db ? -1 : 1;
          } else {
            return db < da ? -1 : 1;
          }
        });
      }

      return items;
    },
    diffDate(arg0) {
      if (!arg0) {
        return 0;
      }
      const firstDate = new Date(arg0);
      const secondDate = new Date();
      return Math.round(Math.abs(+firstDate - +secondDate) / 8.64e7);
    },
  },
  watch: {
    dialog: {
      async handler(open) {},
    },
  },
};
</script>
<style lang="scss" scoped>
.v-stepper::v-deep {
  .step-subtitle {
    font-family: "Lato";
    color: rgba(0, 0, 0, 0.38) !important;
  }
  .v-stepper__step--active {
    padding-bottom: 12px;
  }
  .v-stepper__content {
    padding-top: 0;
  }
}
.garment-list {
  -webkit-columns: 3;
  -moz-columns: 3;
  columns: 3;
  -webkit-column-gap: 0;
  -moz-column-gap: 0;
  column-gap: 0;
}
.garment-item {
  &:hover {
    background: rgba(0, 0, 0, 0.05);
  }
  border-radius: $border-radius-root;
  min-height: 26px;
  overflow: visible;
  min-width: -webkit-fill-available;
}
.v-input--checkbox::v-deep {
  margin-top: 1px;
  padding-top: 0;
  .v-input--selection-controls__ripple:before {
    display: none;
  }
}

.v-stepper__header {
  box-shadow: none;
}
.stepper-caption {
  font-size: 0.9rem;
}
.v-divider {
  border-color: white !important;
}
</style>
