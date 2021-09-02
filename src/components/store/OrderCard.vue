<template>
  <v-hover>
    <template v-slot="{ hover }">
      <v-card
        class="mx-auto transition-swing mb-3 mx-2"
        :elevation="hover ? 5 : 2"
      >
        <v-img
          height="90px"
          :src="Image"
          class="grey lighten-4"
          :class="{ 'default-image': !hasImage }"
          @mouseover="hoverFabric = true"
          @mouseleave="hoverFabric = false"
        >
          <!-- Add Image Button -->
          <div
            class="photo-container d-flex justify-center align-center"
            v-if="!hasImage && garment.garmentStatus !== 'locked'"
          >
            <div
              v-ripple
              class="photo-icon-bg"
              id="upload-fabricImage-button"
              @click="openFabricImage()"
            >
              <v-icon size="30" dark>mdi-camera</v-icon>
            </div>
          </div>
          <!-- Rush Status -->
          <v-slide-x-transition>
            <span v-if="garment.priority === 'rush'" class="rush-tag"
              >RUSH {{ garment.expected_by | twoformatyear }}</span
            ></v-slide-x-transition
          >
          <!-- Drag Handle -->
          <span class="handle"
            ><v-icon size="30" dark class="pl-2 pt-2">mdi-drag</v-icon></span
          >
          <!-- Fabric Number -->
          <v-slide-y-reverse-transition>
            <div
              v-if="hasImage && hoverFabric"
              class="d-flex transition-fast-in-fast-out fabric-hover-gradient mt-n12"
            >
              <v-card-subtitle
                class="d-flex align-self-end white--text pb-8 px-6"
              >
                <span v-if="garment.fabric_source || garment.fabric_number"
                  >{{ garment.fabric_source }} {{ garment.fabric_number }}</span
                >
                <span v-else>No fabric info</span>
              </v-card-subtitle>
            </div>
          </v-slide-y-reverse-transition>
        </v-img>
        <v-divider class="grey lighten-3"></v-divider>
        <div style="position:absolute; right:16px; margin-top: 14px;">
          <v-menu
            v-model="garmentInfoMenu"
            :close-on-content-click="false"
            :close-on-click="false"
            offset-x
            left
            min-width="280"
            transition="slide-y-reverse-transition"
            nudge-top="110"
            flat
          >
            <template v-slot:activator="{ on: onMenu }">
              <v-tooltip bottom nudge-top="10">
                <template v-slot:activator="{ on: onTooltip }">
                  <v-btn
                    v-on="{ ...onMenu, ...onTooltip }"
                    icon
                    @click="getGarmentIds"
                    class="mr-1"
                    plain
                  >
                    <v-icon size="23">mdi-square-edit-outline</v-icon>
                  </v-btn> </template
                >Garment Info</v-tooltip
              >
            </template>
            <v-card>
              <v-card-title class="pb-0">Garment Info</v-card-title>
              <div
                @keyup.enter="updateGarmentInfo()"
                tabindex="0"
                id="updateGarmentInfo"
                ref="updateGarmentDiv"
              >
                <v-card-text class="pb-0 pt-1">
                  <form autocomplete="off">
                    <v-text-field
                      v-model="garmentNumber"
                      label="Order #"
                      clearable
                      hide-details
                      tabindex="1"
                      :autofocus="!garmentNumber"
                    ></v-text-field>
                    <v-text-field
                      clearable
                      hide-details
                      v-model="previousOrder"
                      class="mt-2"
                      label="Previous Order #"
                      tabindex="2"
                    ></v-text-field>
                    <v-menu
                      ref="expectedBymenu"
                      v-model="expectedBymenu"
                      :close-on-content-click="false"
                      :return-value.sync="expectedBy"
                      transition="scale-transition"
                      offset-y
                    >
                      <template v-slot:activator="{ on }">
                        <v-text-field
                          v-model="expectedBy"
                          label="Need By"
                          prepend-inner-icon="mdi-calendar-star"
                          readonly
                          v-on="on"
                          clearable
                          class="mt-2"
                          tabindex="3"
                          hide-details
                        ></v-text-field>
                      </template>
                      <v-date-picker
                        :min="new Date().toISOString().slice(0, 10)"
                        ref="picker"
                        v-model="defaultFormatDate"
                        color="accent"
                        no-title
                        class="pb-3"
                        @input="$refs.updateGarmentDiv.focus()"
                      >
                        <!-- <v-card-actions>
                        <v-btn
                          depressed
                          color="primary"
                          @click="$refs.expectedBymenu.save(expectedBy)"
                          >OK</v-btn
                        >
                        <v-btn
                          text
                          color="primary"
                          @click="expectedBymenu = false"
                          >Cancel</v-btn
                        >
                      </v-card-actions> -->
                      </v-date-picker>
                    </v-menu>
                    <v-checkbox
                      v-model="priority"
                      class="pt-3"
                      color="error"
                      label="Rush"
                      tabindex="4"
                      style="width: min-content"
                    ></v-checkbox>
                  </form>
                </v-card-text>
                <v-card-actions class="pt-2 px-6 pb-4">
                  <v-btn
                    @click="updateGarmentInfo"
                    @submit="updateGarmentInfo"
                    color="primary"
                    :class="$vuetify.breakpoint.mdAndUp ? 'pl-4' : ''"
                  >
                    Save
                    <v-chip
                      v-if="$vuetify.breakpoint.mdAndUp"
                      class="keyboard-hint ml-4 white text white--text"
                      small
                      label
                      >Enter
                    </v-chip>
                  </v-btn>
                  <v-btn @click="closeGarmentInfo" text>
                    Cancel
                  </v-btn>
                </v-card-actions>
              </div>
            </v-card>
          </v-menu>
          <!-- <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                v-bind="attrs"
                v-on="on"
                icon
                plain
                class="mr-2"
                  >
                    <v-icon size="23">mdi-bookmark-outline</v-icon>
              </v-btn>
            </template>
            Bookmark
          </v-tooltip>
          -->
          <v-tooltip bottom nudge-top="10">
            <template v-slot:activator="{ on: onTooltip }">
              <v-btn
                icon
                class="mr-1"
                plain
                @click.prevent="viewForm(garment)"
                v-on="{ ...onTooltip }"
              >
                <v-icon size="23">mdi-file-outline</v-icon>
              </v-btn>
            </template>
            View Order
          </v-tooltip>
          <v-menu left offset-x transition="slide-y-transition">
            <template v-slot:activator="{ on, attrs }">
              <v-btn icon v-bind="attrs" v-on="on" plain>
                <v-icon size="23">mdi-menu</v-icon></v-btn
              >
            </template>
            <v-list v-if="!loadingEDModal">
              <v-list-item
                class="pl-4 pr-10"
                @click="duplicateGarment(garment)"
              >
                <v-list-item-icon class="mr-3">
                  <v-icon size="21">mdi-content-copy</v-icon>
                </v-list-item-icon>
                <v-list-item-title>Duplicate</v-list-item-title>
              </v-list-item>
              <v-list-item class="pl-4 pr-10" @click="downloadPdf(garment)">
                <v-list-item-icon class="mr-3">
                  <v-icon size="23">mdi-cloud-download-outline</v-icon>
                </v-list-item-icon>
                <v-list-item-title>Download PDF</v-list-item-title>
              </v-list-item>
              <v-list-item
                @click="$refs.lockPromptModal.open()"
                :disabled="garment.garmentStatus === 'locked'"
                class="pl-4 pr-10"
              >
                <v-list-item-icon class="mr-3">
                  <v-icon
                    size="22"
                    :disabled="garment.garmentStatus === 'locked'"
                    >mdi-lock-outline</v-icon
                  >
                </v-list-item-icon>
                <v-list-item-title>Lock</v-list-item-title>
              </v-list-item>

              <v-divider class="my-2"></v-divider>
              <v-list-item
                @click="$refs.removeModal.open()"
                :disabled="
                  garment.garmentStatus === 'locked' && $auth.isStoreUser
                "
                class="pl-4 pr-10"
              >
                <v-list-item-icon class="mr-3">
                  <v-icon
                    color="error"
                    size="22"
                    :disabled="
                      garment.garmentStatus === 'locked' && $auth.isStoreUser
                    "
                    >mdi-trash-can-outline</v-icon
                  >
                </v-list-item-icon>
                <v-list-item-title class="error--text">
                  <span
                    v-if="
                      garment.garmentStatus === 'locked' && !$auth.isStoreUser
                    "
                    >Delete (Admin)</span
                  >
                  <span v-else>Delete</span>
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </div>

        <!--Garment Type-->
        <v-card-title class="headline pb-0">
          <span v-if="garment.form && garment.form.garmentType">
            {{ garment.form.garmentType.name }}
          </span>
          <span v-else-if="garment.form && garment.form.compositeGarmentType">
            {{ garment.form.compositeGarmentType.name }}
          </span>
          <span v-else>
            {{ garment.garmentTypeName }}
          </span>
        </v-card-title>

        <!--Name and Garment Number-->
        <v-card-text class="pb-2">
          <v-fade-transition leave-absolute>
            <span v-if="garment.form && garment.form.manufacturer"
              >{{ garment.form.manufacturer.showName }}
              <span class="text-sep" v-if="garment.garmentNumber">·</span>
            </span>
            <span
              v-else-if="
                garment.garmentStatus === 'locked' && garment.lockedData
              "
              >{{
                garment.lockedData.manufacturerDisplayName
                  ? garment.lockedData.manufacturerDisplayName
                  : garment.lockedData.manufacturerName
              }}<span class="text-sep" v-if="garment.garmentNumber">·</span>
            </span>
          </v-fade-transition>
          {{ garment.garmentNumber }}
        </v-card-text>

        <!-- <v-divider class="mt-0"></v-divider> -->
        <v-chip
          small
          outlined
          color="blue"
          class="ml-6"
          :style="
            garment.productionStatus === 'Submitted'
              ? 'visibility: visible'
              : 'visibility: hidden'
          "
          >{{ garment.productionStatus }}
        </v-chip>
        <v-card-text class="px-0">
          <v-hover v-slot:default="{ hover }">
            <v-btn
              @click="openEditDesignModal(garment)"
              tile
              large
              text
              class="pl-6 d-block w-100 edit-btn"
              :disabled="garment.garmentStatus === 'locked'"
            >
              <!-- details none -->
              <v-icon
                class="pr-2"
                size="24"
                color="grey lighten-1"
                v-if="
                  (garment.statusDesign === 'NEW' ||
                    garment.statusDesign === 'NONE') &&
                    garment.garmentStatus !== 'locked'
                "
                >mdi-checkbox-blank-circle-outline
              </v-icon>

              <!-- details available -->
              <v-icon size="23" v-else color="success" class="pr-2"
                >mdi-check-circle
              </v-icon>
              Design Details
              <v-fade-transition>
                <v-icon
                  size="18"
                  color="grey darken-3"
                  class="pl-4 transition-fast-in-fast-out"
                  v-if="hover"
                >
                  mdi-pencil
                </v-icon>
              </v-fade-transition>
            </v-btn>
          </v-hover>
          <v-hover v-slot:default="{ hover }">
            <v-btn
              @click="openEMModal(garment, 'master-set')"
              large
              text
              class="pl-6 d-block w-100 edit-btn"
              :disabled="garment.garmentStatus === 'locked'"
            >
              <!-- measurements none -->
              <v-icon
                class="pr-2"
                size="24"
                v-if="isMasterMeasurementAvailable.toLowerCase() === 'none'"
                color="grey lighten-1"
              >
                mdi-checkbox-blank-circle-outline
              </v-icon>

              <!-- measurements modified -->
              <!-- <v-chip
              key="3"
              v-elsFe-if="garment.statusMeasurement === 'MODIFIED'"
              small
              pill
              id="status-modified"
              >Modified
            </v-chip> -->

              <!-- measurements available -->
              <v-icon size="23" v-else color="success" class="pr-2"
                >mdi-check-circle
              </v-icon>
              Measurements
              <v-fade-transition>
                <v-icon
                  size="18"
                  color="grey darken-3"
                  class="pl-4 transition-fast-in-fast-out"
                  v-if="hover"
                >
                  mdi-pencil
                </v-icon>
              </v-fade-transition>
            </v-btn>
          </v-hover>

          <!-- <v-list ripple class="pt-0 pb-2">
            <v-list-item
              @click="openEditDesignModal(garment)"
              class="rounded-lg px-5 mb-2 form-button"
              :disabled="garment.garmentStatus === 'locked'"
            > -->
          <!-- <v-list-item-icon class="mr-2">
                <v-icon
                  size="22"
                  disabled
                  v-if="garment.garmentStatus === 'locked'"
                  >mdi-lock
                </v-icon>
                <v-icon v-else size="19" style="margin-top: -3px"
                  >mdi-pencil</v-icon
                >
              </v-list-item-icon> -->
          <!-- <v-list-item-content>Design Details</v-list-item-content>
              <v-list-item-action> -->
          <!-- details none -->
          <!-- <v-icon
                  size="23"
                  color="grey lighten-1"
                  v-if="
                    (garment.statusDesign === 'NEW' ||
                      garment.statusDesign === 'NONE') &&
                      garment.garmentStatus !== 'locked'
                  "
                  >mdi-checkbox-blank-circle-outline
                </v-icon> -->

          <!-- details available -->
          <!-- <v-icon size="23" v-else color="success"
                  >mdi-check-circle
                </v-icon>
              </v-list-item-action>
            </v-list-item>
            <v-list-item
              @click="openEMModal(garment, 'master-set')"
              class="rounded-lg px-5 form-button"
              :disabled="garment.garmentStatus === 'locked'"
            > -->
          <!-- <v-list-item-icon class="mr-2">
                <v-icon
                  size="22"
                  disabled
                  v-if="garment.garmentStatus === 'locked'"
                  >mdi-lock
                </v-icon>
                <v-icon v-else size="19" style="margin-top: -3px"
                  >mdi-pencil</v-icon
                >
              </v-list-item-icon> -->
          <!-- <v-list-item-content>Measurements</v-list-item-content>
              <v-list-item-action> -->
          <!-- measurements none -->
          <!-- <v-icon
                  size="23"
                  v-if="isMasterMeasurementAvailable.toLowerCase() === 'none'"
                  color="grey lighten-1"
                >
                  mdi-checkbox-blank-circle-outline
                </v-icon> -->

          <!-- measurements modified -->
          <!-- <v-chip
                  key="3"
                  v-else-if="garment.statusMeasurement === 'MODIFIED'"
                  small
                  pill
                  id="status-modified"
                  >Modified
                </v-chip> -->

          <!-- measurements available -->
          <!-- <v-icon size="23" v-else color="success"
                  >mdi-check-circle
                </v-icon>
              </v-list-item-action>
            </v-list-item>
          </v-list> -->
        </v-card-text>
        <!-- fabric image modal -->
        <FabricImageModal :garment="garment" ref="fabricImageModal" />

        <remove-prompt-modal
          :isLoading="loading"
          @remove="removeItem()"
          ref="removeModal"
        />
        <edit-measurements-prompt-modal
          ref="editMeasurements"
          @click="handleEditMeasurementsPrompt"
        />
        <edit-design-modal
          :garment="editGarment"
          :fields="fields"
          :gtfsData="gtfsData"
          :templates="templates"
          @close="close"
          ref="editDesign"
        />
        <!-- full screen dialog for editing Master Measurements -->
        <edit-measurement-modal
          :loading="loadingEMModal"
          :garment="childFields"
          @done="handleEditMeasurements"
          @beforeExit="saveIndividual"
          :linearLoading="linearLoading"
          ref="addMeasurementsModal"
        />
        <!-- full screen dialog for Review And Lock -->
        <review-and-lock
          :loading="loadingRLModal"
          :garment="garment"
          :fields="fields"
          :gtfsData="gtfsData"
          :order="order"
          :viewReport="viewReport"
          @done="handleReviewAndLock"
          @closeDownloadModal="closeDownloadModal"
          ref="reviewAndLock"
          @modalhide="$emit('softreset')"
        />

        <LockPromptModal ref="lockPromptModal" @lock-confirm="lockGarment" />
        <DownloadPdfSnack ref="downloadPdfSnack" :timeout="150 * 1000" />
      </v-card>
    </template>
  </v-hover>
</template>

<script>
import FabricImageModal from "@/components/store/order/FabricImageModal";
import RemovePromptModal from "@/components/store/RemovePromptModal";
import EditMeasurementsPromptModal from "@/components/store/EditMeasurementsPromptModal";
import EditMeasurementModal from "@/components/store/edit-measurement/EditMeasurementModal";
import EditDesignModal from "@/components/store/edit-design/EditDesignModal";
import mBookendTop from "@/utils/mBookendTop.json";
import mBookendBottom from "@/utils/mBookendBottom.json";
import ReviewAndLock from "@/components/store/review-and-lock/ReviewAndLock";
import LockPromptModal from "@/components/store/review-and-lock/LockPromptModal";
// import DownloadModal from "@/components/store/DownloadModal";
import DownloadPdfSnack from "@/components/store/DownloadPdfSnack";
import { mapActions, mapGetters } from "vuex";
import { filters } from "@/utils/utils";
import mixin from "@/utils/mixin";
import { log } from "logrocket";

export default {
  name: "OrderCard",
  mixins: [mixin],
  components: {
    FabricImageModal,
    RemovePromptModal,
    EditMeasurementsPromptModal,
    EditMeasurementModal,
    EditDesignModal,
    ReviewAndLock,
    LockPromptModal,
    // DownloadModal,
    DownloadPdfSnack
  },
  props: {
    garment: {
      type: Object,
      default: () => {}
    },
    order: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      loading: false,
      loadingEMModal: false,
      loadingEDModal: false,
      loadingRLModal: false,
      childFields: [],
      linearLoading: 0,
      fields: {},
      gtfsData: [],
      MMformData: [],
      viewReport: [],
      ReviewLockParam: {
        openModal: true,
        action: ""
      },
      templates: [],
      garmentInfoMenu: false,
      garmentInfoData: {},
      garmentNumber: "",
      previousOrder: "",
      expectedBy: "",
      expectedBymenu: false,
      defaultFormatDate: "",
      priority: false,
      hoverFabric: false
    };
  },
  computed: {
    ...mapGetters({
      ongoingCustomer: "ongoingCustomer",
      storeId: "storeId"
    }),
    editGarment() {
      if (this.garment && Object.keys(this.garment).length) {
        return this.garment;
      } else {
        return {};
      }
    },
    Image() {
      let img = require("../../assets/imgs/fabric_bg.png");
      if (this.garment && Object.keys(this.garment).length) {
        img = this.garment.garmentImage ? this.garment.garmentImage : img;
      }
      return img;
    },
    hasImage() {
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.garmentImage
      ) {
        return true;
      }
      return false;
    },
    isMasterMeasurementAvailable() {
      //  NONE / AVAILABLE / MODIFIED
      let status = "None";
      if (this.garment.garmentStatus === "locked") {
        return (status = "Locked");
      }
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.availableMM &&
        Object.keys(this.garment.availableMM).length
      ) {
        if (this.garment.statusMeasurement === "NONE") {
          status = "None";
        } else {
          status = "Available";
        }
      }
      // for composite garment
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.form &&
        this.garment.form.compositeGarmentType &&
        Object.keys(this.garment.form.compositeGarmentType).length
      ) {
        const { garmentTypeData } = this.garment.form.compositeGarmentType;
        const availableMM = garmentTypeData.filter(
          el => el.availableMM && !Object.keys(el.availableMM).length
        );
        if (availableMM.length) {
          return status;
        } else {
          if (this.garment.statusMeasurement === "NONE") {
            status = "None";
          } else {
            status = "Available";
          }
        }
      }
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.form &&
        this.garment.form.garmentType &&
        !this.garment.availableMM
      ) {
        status = this.garment.statusMeasurement;
      }
      return status;
    },
    isReadyForLock() {
      let isready = false;
      if (
        this.isMasterMeasurementAvailable.toLowerCase() !== "none" &&
        this.garment.statusDesign !== "NEW" &&
        this.garment.statusDesign !== "NONE"
      ) {
        isready = true;
      }
      return isready;
    }
  },

  watch: {
    defaultFormatDate(value) {
      this.expectedBy = this.formatDate(value);
    },
    expectedBy(val) {
      if (!val) {
        this.defaultFormatDate = "";
      } else if (val && this.$refs.expectedBymenu) {
        this.$refs.expectedBymenu.save(val);
      }
    }
  },

  methods: {
    ...mapActions({
      handleImgUpload: "measurement/handleImgUpload"
    }),
    openFabricImage() {
      this.$refs.fabricImageModal.open();
    },
    closeGarmentInfo() {
      this.garmentInfoMenu = false;
    },
    async updateGarmentInfo() {
      const vm = this;
      const payload = {
        status: vm.garment.garmentStatus,
        data: []
      };
      const array = Object.entries(vm.garmentInfoData);
      array.forEach(keyData => {
        let obj = { id: "", value: "", garmentId: "" };
        if (keyData[0] === "priority") {
          obj.id = keyData[1];
          if (vm.priority) {
            obj.value = "Rush";
          } else {
            obj.value = "Standard";
          }
          obj.garmentId = vm.garment.id;
        } else if (keyData[0] === "garment_number") {
          obj.id = keyData[1];
          obj.value = vm.garmentNumber;
          obj.garmentId = vm.garment.id;
        } else if (keyData[0] === "last_order") {
          obj.id = keyData[1];
          obj.value = vm.previousOrder;
          obj.garmentId = vm.garment.id;
        } else {
          obj.id = keyData[1];
          obj.value = vm.expectedBy;
          obj.garmentId = vm.garment.id;
        }
        payload.data.push(obj);
      });
      try {
        await vm.$http.post("garment/designFields/add", payload);
        vm.garment.garmentNumber = vm.garmentNumber;
        vm.garment.priority = vm.priority ? "rush" : "standard";
        vm.garment.expected_by = vm.expectedBy;
        vm.garment.last_order = vm.previousOrder;
        const obj = {
          message: "Order info updated",
          color: "success"
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
      vm.closeGarmentInfo();
    },
    async removeItem() {
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.delete(`/garment/${vm.garment.id}`);
        vm.$emit("delete", vm.garment.id);
        vm.loading = false;
        const obj = {
          message: `${resp.data}`,
          color: "info"
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.removeModal.cancel();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async openReviewLock(item) {
      const vm = this;
      if (vm.garment.garmentStatus === "locked") {
        const manufacturerID = {
          id: ""
        };
        if (item.form && item.form.manufacturer) {
          manufacturerID.id = item.form.manufacturer.id;
        } else {
          manufacturerID.id = item.manufacturerId;
        }
        const data = await vm.getFieldsData(manufacturerID);
        vm.viewReport = data;
      } else {
        const data = await vm.getFieldsData(item.form.manufacturer);
        vm.fields = data;
        const gtfs = await vm.getGTFS();
        vm.gtfsData = gtfs;
      }
      if (vm.ReviewLockParam.openModal) {
        setTimeout(() => {
          vm.$refs.reviewAndLock.open();
        }, 0);
      } else {
        if (vm.ReviewLockParam.action === "download") {
          vm.$refs.downloadPdfSnack.open();
          vm.$refs.reviewAndLock.print("orderCard"); //HERE
        } else if (vm.ReviewLockParam.action === "lock") {
          await vm.$refs.reviewAndLock.setBackBookendDesign();
          await vm.$refs.reviewAndLock.setItemGI();
          await vm.$refs.reviewAndLock.setFabricAndButton();
          await vm.$refs.reviewAndLock.setItemMeasurementBasicInfo();
          await vm.$refs.reviewAndLock.setUserGeneratedFormFields();
          await vm.$refs.reviewAndLock.setBackBookendMeasurements();
          setTimeout(() => {
            vm.$refs.reviewAndLock.lockGarment("orderCard");
          }, 0);
        }
      }
    },
    async getGTFS() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/garment/gtfs/${vm.garment.id}`);
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        return false;
      }
    },
    async getFieldsData(param) {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/garment/form/${this.storeId}/${vm.garment.id}/${param.id}`
        );
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        return false;
      }
    },
    async openEditDesignModal(item) {
      const vm = this;
      vm.loadingEDModal = true;
      vm.fetchTemplates(item.form.manufacturer);
      const gtfs = await vm.getGTFS();
      this.gtfsData = gtfs;
      const data = await vm.getFieldsData(item.form.manufacturer);
      this.fields = data;
      if (gtfs && gtfs.length) {
        if (data.garmentType && data.garmentType.childFields) {
          data.garmentType.childFields.map(mapel => {
            gtfs.forEach(gtfsel => {
              if (gtfsel.fieldId === mapel.id) {
                if (mapel.inputType === "MULTI_SELECT") {
                  const gtfselArray = gtfsel.value.split(",");
                  let selectedArray = [];
                  mapel.options.forEach((optionsel, i) => {
                    const valFound = gtfselArray.find(
                      str => str === optionsel.value
                    );
                    if (valFound) {
                      selectedArray.push(i);
                    }
                  });
                  if (selectedArray && selectedArray.length === 0) {
                    mapel.options.forEach(el => {
                      if (el.defaultStatus) {
                        selectedArray.push(el.displayOrder);
                      }
                    });
                  }
                  mapel["selected"] = selectedArray;
                } else if (mapel.inputType === "SINGLE_SELECT") {
                  const gtfselArray = gtfsel.value.split();
                  let selectedArray = [];
                  mapel.options.forEach((optionsel, i) => {
                    const valFound = gtfselArray.find(
                      str => str === optionsel.value
                    );
                    if (valFound) {
                      selectedArray.push(i);
                    }
                  });
                  if (selectedArray && selectedArray.length === 0) {
                    mapel.options.forEach(el => {
                      if (el.defaultStatus) {
                        selectedArray.push(el.displayOrder);
                      }
                    });
                  }
                  mapel["selected"] = selectedArray[0];
                } else {
                  mapel["selected"] = gtfsel.value;
                }
                mapel["gtfsId"] = gtfsel.id;
                return mapel;
              }
            });
          });
        }
        // composite garment
        if (
          data.compositeGarmentType &&
          data.compositeGarmentType.garmentTypeData.length
        ) {
          for (const iterator of data.compositeGarmentType.garmentTypeData) {
            iterator.childFields.map(mapel => {
              gtfs.forEach(gtfsel => {
                if (gtfsel.fieldId === mapel.id) {
                  if (mapel.inputType === "MULTI_SELECT") {
                    const gtfselArray = gtfsel.value.split(",");
                    let selectedArray = [];
                    mapel.options.forEach((optionsel, i) => {
                      const valFound = gtfselArray.find(
                        str => str === optionsel.value
                      );
                      if (valFound) {
                        selectedArray.push(i);
                      }
                    });
                    if (selectedArray && selectedArray.length === 0) {
                      mapel.options.forEach(el => {
                        if (el.defaultStatus) {
                          selectedArray.push(el.displayOrder);
                        }
                      });
                    }
                    mapel["selected"] = selectedArray;
                  } else if (mapel.inputType === "SINGLE_SELECT") {
                    const gtfselArray = gtfsel.value.split();
                    let selectedArray = [];
                    mapel.options.forEach((optionsel, i) => {
                      const valFound = gtfselArray.find(
                        str => str === optionsel.value
                      );
                      if (valFound) {
                        selectedArray.push(i);
                      }
                    });
                    if (selectedArray && selectedArray.length === 0) {
                      mapel.options.forEach(el => {
                        if (el.defaultStatus) {
                          selectedArray.push(el.displayOrder);
                        }
                      });
                    }
                    mapel["selected"] = selectedArray[0];
                  } else {
                    mapel["selected"] = gtfsel.value;
                  }
                  mapel["gtfsId"] = gtfsel.id;
                  return mapel;
                }
              });
            });
          }
        }
        setTimeout(() => {
          vm.$refs.editDesign.open();
        }, 0);
      } else {
        if (data.garmentType && data.garmentType.childFields) {
          data.garmentType.childFields.map(mapel => {
            if (mapel.inputType === "MULTI_SELECT") {
              let selectedArray = [];
              if (selectedArray && selectedArray.length === 0) {
                mapel.options.forEach(el => {
                  if (el.defaultStatus) {
                    selectedArray.push(el.displayOrder);
                  }
                });
              }
              mapel["selected"] = selectedArray;
            } else if (mapel.inputType === "SINGLE_SELECT") {
              let selectedArray = [];
              if (selectedArray && selectedArray.length === 0) {
                mapel.options.forEach(el => {
                  if (el.defaultStatus) {
                    selectedArray.push(el.displayOrder);
                  }
                });
              }
              mapel["selected"] = selectedArray[0];
            }
            return mapel;
          });
        }
        // composite garment
        if (
          data.compositeGarmentType &&
          data.compositeGarmentType.garmentTypeData.length
        ) {
          for (const iterator of data.compositeGarmentType.garmentTypeData) {
            iterator.childFields.map(mapel => {
              if (mapel.inputType === "MULTI_SELECT") {
                let selectedArray = [];
                if (selectedArray && selectedArray.length === 0) {
                  mapel.options.forEach(el => {
                    if (el.defaultStatus) {
                      selectedArray.push(el.displayOrder);
                    }
                  });
                }
                mapel["selected"] = selectedArray;
              } else if (mapel.inputType === "SINGLE_SELECT") {
                let selectedArray = [];
                if (selectedArray && selectedArray.length === 0) {
                  mapel.options.forEach(el => {
                    if (el.defaultStatus) {
                      selectedArray.push(el.displayOrder);
                    }
                  });
                }
                mapel["selected"] = selectedArray[0];
              }
              return mapel;
            });
          }
        }
        setTimeout(() => {
          vm.$refs.editDesign.open();
        }, 0);
      }
      vm.loadingEDModal = false;
    },
    close() {
      this.$emit("closeEditDesign");
    },
    handleEditMeasurementsPrompt(item) {
      this.openEMModal(this.garment, item);
    },
    handleEditMeasurements(item) {
      this.editMasterMeasurements(item);
    },
    async handleReviewAndLock(payload) {
      const vm = this;
      vm.loadingRLModal = true;
      try {
        const resp = await vm.$http.post("garment/lock", payload);
        const obj = {
          message: "Garment locked",
          color: "info"
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.reviewAndLock.close();
        vm.$emit("reviewed");
        vm.$set(vm.garment, ["garmentStatus"], "locked");
        vm.loadingRLModal = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.loadingRLModal = false;
      }
    },
    async saveIndividual(item) {
      const vm = this;
      const formEl = item.val;
      const itemEl = item.res;
      vm.linearLoading++;
      let payload = [];
      //check for composite
      let garmentTypeId = null;
      if (this.MMformData.compositeGarmentType && itemEl.garmentType) {
        garmentTypeId = itemEl.garmentType.id;
      } else if (itemEl.garmentType) {
        garmentTypeId = itemEl.garmentType.id;
      }
      const manufactureId = itemEl.manufacturer ? itemEl.manufacturer.id : null;
      const gtfsId = formEl.gtfsId ? formEl.gtfsId : null;
      const customerId = this.ongoingCustomer.id;
      const typeOF = typeof formEl.selected;
      let obj = {};
      if (typeOF !== "number" && formEl.selected && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF !== "number" && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (
        typeOF == "object" &&
        formEl.selected &&
        formEl.inputType === "IMAGE" &&
        !formEl.bookendType
      ) {
        obj["fieldId"] = formEl.id;
        let uploadedImage = await vm.handleImgUpload(formEl.selected);
        obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
      } else if (
        typeOF == "object" &&
        formEl.inputType === "IMAGE" &&
        !formEl.bookendType
      ) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (typeOF == "number" && formEl.selected >= 0 && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF == "number" && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF !== "number" && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (
        typeOF == "object" &&
        formEl.selected &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = formEl.fieldId;
        let uploadedImage = await vm.handleImgUpload(formEl.selected);
        obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
      } else if (
        typeOF == "object" &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (typeOF == "number" && formEl.selected >= 0 && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF == "number" && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (Object.keys(obj).length) {
        const pair = {
          customerId: customerId,
          manufactureId: manufactureId ? manufactureId : null,
          garmentTypeId: garmentTypeId ? garmentTypeId : null,
          gtfsId: gtfsId ? gtfsId : null
        };
        payload.push({ ...pair, ...obj });
      }
      if (payload && payload.length) {
        const param = {
          customerId: payload[0].customerId,
          update: [],
          create: []
        };
        if (payload[0].gtfsId) {
          param.update[0] = {
            gtfsId: payload[0].gtfsId,
            value: payload[0].value
          };
        } else {
          param.create[0] = {
            manufactureId: payload[0].manufactureId,
            garmentTypeId: payload[0].garmentTypeId,
            fieldId: payload[0].fieldId,
            value: payload[0].value
          };
        }
        try {
          const resp = await vm.$http.post("measurement/master/solo", param);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
      }
      if (vm.linearLoading > 0) {
        vm.linearLoading--;
      }
    },
    async editMasterMeasurements(item) {
      const vm = this;
      vm.loadingEMModal = true;
      let payload = [];
      for (const itemEl of item) {
        const garmentTypeId = itemEl.garmentType ? itemEl.garmentType.id : null;
        const manufactureId = itemEl.manufacturer
          ? itemEl.manufacturer.id
          : null;
        const customerId = this.ongoingCustomer.id;
        for (const formEl of itemEl.form) {
          const typeOF = typeof formEl.selected;
          let obj = {};
          if (typeOF !== "number" && formEl.selected && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF !== "number" && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          } else if (
            typeOF == "object" &&
            formEl.inputType === "IMAGE" &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF == "number" && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF !== "number" && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = "";
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          } else if (
            typeOF == "object" &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = "";
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF == "number" && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = formEl.fieldId;
            obj["value"] = "";
          }
          if (Object.keys(obj).length) {
            const pair = {
              customerId: customerId,
              manufactureId: manufactureId,
              garmentTypeId: garmentTypeId
            };
            payload.push({ ...pair, ...obj });
          }
        }
      }
      let EmptyFlag = true;
      for (var i = 0; i < payload.length; i++) {
        if (payload[i].value) {
          EmptyFlag = false;
          break;
        }
      }
      if (payload && payload.length && !EmptyFlag) {
        const param = {
          customerId: payload[0].customerId,
          update: [],
          create: []
        };
        param.create = payload.filter(
          el => el.gtfsId == null && el.gtfsId == undefined
        );
        param.update = payload.filter(el => el.gtfsId || el.gtfsId === "");
        try {
          const resp = await vm.$http.post("measurement/master", param);
          const obj = {
            message: "Measurements updated",
            color: "info"
          };
          vm.$root.openSnackbar(obj);
          vm.$emit("updateOngoingCustomer");
          vm.$refs.addMeasurementsModal.close();
          vm.loadingEMModal = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
          vm.loadingEMModal = false;
        }
        vm.$emit("updateCard");
      } else {
        const obj = {
          message: "Form is empty",
          color: "info"
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.addMeasurementsModal.close();
        vm.loadingEMModal = false;
      }
    },
    async getMMdata() {
      try {
        const resp = await this.$http.get(
          `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
        );
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      }
    },
    async fetchTemplates(param) {
      const vm = this;
      try {
        const resp = await this.$http.get(
          `/template/details/${vm.storeId}?manu=${param.id}`
        );
        vm.templates = resp.data;
        if (vm.garment.form.garmentType) {
          vm.templates = vm.templates.filter(
            el => el.garmentType.name === vm.garment.form.garmentType.name
          );
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async openEMModal(item, emFor) {
      const vm = this;
      const gtfs = await vm.getGTFS();
      const data = await vm.getFieldsData(item.form.manufacturer);
      this.MMformData = data;
      try {
        const resp = await vm.$http.get(
          `measurement/master/${this.ongoingCustomer.id}/${this.storeId}`
        );
        const mastermeasurement = resp.data;
        if (item && Object.keys(item).length && data && data.garmentType) {
          const { manufacturer } = item.form;
          let cfArray = [];
          let obj = {};
          obj["form"] = data.garmentType.childFields
            .filter(el => el.type === "MEASUREMENT")
            .map(ele => {
              let item = null;
              if (vm.garment.statusMeasurement !== "MODIFIED") {
                item = mastermeasurement.find(
                  elem =>
                    elem.gtfs.fieldId === ele.id &&
                    elem.manufacturer.name === manufacturer.name
                );
              } else {
                item = gtfs.find(
                  elem =>
                    elem.fieldId === ele.id &&
                    vm.garment.form.manufacturer.name === manufacturer.name
                );
                item.gtfs = { ...item };
              }
              if (item) {
                const { inputType } = item.field;
                if (inputType === "MULTI_SELECT") {
                  ele.selected = vm.setValueMultiselect(item);
                  const checkSelectedExist = isNaN(ele.selected[0]);
                  if (checkSelectedExist) {
                    ele.selected = [];
                    item.field.options.forEach(el => {
                      if (el.defaultStatus) {
                        ele.selected.push(el.displayOrder);
                      }
                    });
                  }
                  ele.gtfsId = item.gtfs.id;
                } else if (inputType === "SINGLE_SELECT") {
                  ele.selected = vm.setValueSingleselect(item);
                  const checkSelectedExist = isNaN(ele.selected);
                  if (checkSelectedExist) {
                    item.field.options.forEach(el => {
                      if (el.defaultStatus) {
                        ele.selected = el.displayOrder;
                      }
                    });
                  }
                  ele.gtfsId = item.gtfs.id;
                } else {
                  ele.gtfsId = item.gtfs.id;
                  ele.selected = item.gtfs.value;
                }
              } else {
                if (ele.inputType === "SINGLE_SELECT") {
                  ele.options.forEach(el => {
                    if (el.defaultStatus) {
                      ele.selected = el.displayOrder;
                    }
                  });
                } else if (ele.inputType === "MULTI_SELECT") {
                  const keyExist = ele.hasOwnProperty("selected");
                  if (keyExist) {
                    ele.options.forEach(el => {
                      if (el.defaultStatus) {
                        ele.selected.push(el.displayOrder);
                      }
                    });
                  } else {
                    ele["selected"] = [];
                    ele.options.forEach(el => {
                      if (el.defaultStatus) {
                        ele.selected.push(el.displayOrder);
                      }
                    });
                  }
                }
              }
              return ele;
            });
          obj["manufacturer"] = item.form.manufacturer;
          obj["name"] = data.garmentType.name;
          obj["garmentId"] = item.id;
          obj["emFor"] = emFor;
          obj["garmentType"] = data.garmentType;
          cfArray.push(obj);
          vm.childFields = cfArray;
          if (emFor === "master-set") {
            mBookendTop.forEach(el => {
              el.form.map(mapel => {
                const { type, inputType, name } = mapel;
                const item = mastermeasurement.find(
                  elem =>
                    elem.field.type === type &&
                    elem.field.inputType === inputType &&
                    elem.field.name === name
                );
                if (item) {
                  mapel.selected = item.gtfs.value;
                  mapel["gtfsId"] = item.gtfs.id;
                  mapel["fieldId"] = item.field.id;
                  mapel["garmentType"] = item.garmentType;
                }
                return mapel;
              });
            });
            mBookendBottom.forEach(el => {
              el.form.map(mapel => {
                const { type, inputType, name } = mapel;
                const item = mastermeasurement.find(
                  elem =>
                    elem.field.type === type &&
                    elem.field.inputType === inputType &&
                    elem.field.name === name
                );
                if (item) {
                  mapel.selected = item.gtfs.value;
                  mapel["gtfsId"] = item.gtfs.id;
                  mapel["fieldId"] = item.field.id;
                  mapel["garmentType"] = item.garmentType;
                }
                return mapel;
              });
            });
            vm.childFields = mBookendTop.concat(vm.childFields, mBookendBottom);
          }
          setTimeout(() => {
            vm.$refs.addMeasurementsModal.open();
          }, 0);
        }
        if (
          item &&
          Object.keys(item).length &&
          data &&
          data.compositeGarmentType
        ) {
          const { garmentTypeData } = data.compositeGarmentType;
          const { manufacturer } = item.form;
          let cfArray = [];
          garmentTypeData.forEach(element => {
            var obj = {};
            obj["form"] = element.childFields
              .filter(el => el.type === "MEASUREMENT")
              .map(ele => {
                let item = null;
                if (vm.garment.statusMeasurement !== "MODIFIED") {
                  item = mastermeasurement.find(
                    elem =>
                      elem.gtfs.fieldId === ele.id &&
                      elem.manufacturer.name === manufacturer.name
                  );
                } else {
                  item = gtfs.find(
                    elem =>
                      elem.fieldId === ele.id &&
                      vm.garment.form.manufacturer.name === manufacturer.name
                  );
                  item.gtfs = { ...item };
                }
                if (item) {
                  const { inputType } = item.field;
                  if (inputType === "MULTI_SELECT") {
                    ele.selected = vm.setValueMultiselect(item);
                    const checkSelectedExist = isNaN(ele.selected[0]);
                    if (checkSelectedExist) {
                      ele.selected = [];
                      item.field.options.forEach(el => {
                        if (el.defaultStatus) {
                          ele.selected.push(el.displayOrder);
                        }
                      });
                    }
                    ele.gtfsId = item.gtfs.id;
                  } else if (inputType === "SINGLE_SELECT") {
                    ele.selected = vm.setValueSingleselect(item);
                    const checkSelectedExist = isNaN(ele.selected);
                    if (checkSelectedExist) {
                      item.field.options.forEach(el => {
                        if (el.defaultStatus) {
                          ele.selected = el.displayOrder;
                        }
                      });
                    }
                    ele.gtfsId = item.gtfs.id;
                  } else {
                    ele.selected = item.gtfs.value;
                    ele.gtfsId = item.gtfs.id;
                  }
                } else {
                  if (ele.inputType === "SINGLE_SELECT") {
                    ele.options.forEach(el => {
                      if (el.defaultStatus) {
                        ele.selected = el.displayOrder;
                      }
                    });
                  } else if (ele.inputType === "MULTI_SELECT") {
                    const keyExist = ele.hasOwnProperty("selected");
                    if (keyExist) {
                      ele.options.forEach(el => {
                        if (el.defaultStatus) {
                          ele.selected.push(el.displayOrder);
                        }
                      });
                    } else {
                      ele["selected"] = [];
                      ele.options.forEach(el => {
                        if (el.defaultStatus) {
                          ele.selected.push(el.displayOrder);
                        }
                      });
                    }
                  }
                }
                return ele;
              });
            obj["manufacturer"] = item.form.manufacturer;
            obj["name"] = item.value ? item.value[0] : element.name;
            obj["garmentId"] = item.id;
            obj["emFor"] = emFor;
            obj["garmentType"] = element;
            cfArray.push(obj);
          });
          vm.childFields = cfArray;
          if (emFor === "master-set") {
            mBookendTop.forEach(el => {
              el.form.map(mapel => {
                const { type, inputType, name } = mapel;
                const item = mastermeasurement.find(
                  elem =>
                    elem.field.type === type &&
                    elem.field.inputType === inputType &&
                    elem.field.name === name
                );
                if (item) {
                  mapel.selected = item.gtfs.value;
                  mapel["gtfsId"] = item.gtfs.id;
                  mapel["fieldId"] = item.field.id;
                  mapel["garmentType"] = item.garmentType;
                }
                return mapel;
              });
            });
            mBookendBottom.forEach(el => {
              el.form.map(mapel => {
                const { type, inputType, name } = mapel;
                const item = mastermeasurement.find(
                  elem =>
                    elem.field.type === type &&
                    elem.field.inputType === inputType &&
                    elem.field.name === name
                );
                if (item) {
                  mapel.selected = item.gtfs.value;
                  mapel["gtfsId"] = item.gtfs.id;
                  mapel["fieldId"] = item.field.id;
                  mapel["garmentType"] = item.garmentType;
                }
                return mapel;
              });
            });
            vm.childFields = mBookendTop.concat(vm.childFields, mBookendBottom);
          }
          setTimeout(() => {
            vm.$refs.addMeasurementsModal.open();
          }, 0);
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    viewForm(param) {
      this.ReviewLockParam = {
        openModal: true,
        action: "viewForm"
      };
      this.openReviewLock(param);
    },
    downloadPdf(param) {
      this.ReviewLockParam = {
        openModal: false,
        action: "download"
      };
      this.openReviewLock(param);
    },
    lockGarment() {
      this.ReviewLockParam = {
        openModal: false,
        action: "lock"
      };
      this.openReviewLock(this.garment);
    },
    closeDownloadModal() {
      this.$refs.downloadPdfSnack.close();
    },
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split("-");
      return `${month}/${day}/${year}`;
    },
    async getGarmentIds() {
      const vm = this;
      vm.garmentNumber = vm.garment.garmentNumber;
      vm.previousOrder = vm.garment.last_order;
      vm.expectedBy = vm.garment.expected_by;
      vm.priority = vm.garment.priority === "rush" ? true : false;
      const manufacturerId = vm.garment.form
        ? vm.garment.form.manufacturer.id
        : vm.garment.manufacturerId;
      if (manufacturerId) {
        try {
          const resp = await vm.$http.get(
            `/garment/designFields/${vm.storeId}/${vm.garment.id}/${manufacturerId}`
          );
          vm.garmentInfoData = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
      }
    },
    async duplicateGarment(param) {
      const vm = this;
      if (!param.form) {
        const obj = {
          message: "Action not supported",
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        return;
      }
      const payload = {
        garmentId: parseInt(param.id),
        orderId: vm.order.id
      };
      try {
        const resp = await this.$http.post("/garment/duplicate", payload);
        if (resp.data === "action not supported") {
          const obj = {
            message: "Action not supported",
            color: "error"
          };
          vm.$root.openSnackbar(obj);
          return;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
      vm.$emit("updateCard");
    }
  },
  filters
};
</script>

<style lang="scss" scoped>
#updateGarmentInfo:focus {
  outline: none;
}
.keyboard-hint::v-deep {
  cursor: pointer;
  background-color: rgba(255, 255, 255, 0.1) !important;
}
// .form-button {
//   border: 1px #f0f0f0 solid;
// }
.v-list-item::v-deep {
  max-height: 48px;
}
// .card-hover:hover {
//   box-shadow: 0 0 0 1px #ccc;
// }
.handle {
  cursor: move;
  text-shadow: black 0px 1px 0px;
  opacity: 0.8;
  transition: all 0.2s ease;
}
.default-image::v-deep .v-image__image {
  background-size: 500px !important;
  background-repeat: repeat !important;
  background-position: center;
}
.rush-tag {
  background-color: rgba(135, 25, 25, 0.85);
  color: white;
  font-weight: 400;
  top: 8px;
  right: 10px;
  position: absolute;
  font-size: 0.78rem;
  letter-spacing: 0.12rem;
  padding: 8px 15px;
  border-radius: 4px;
}
.photo-container {
  height: 100%;
  width: 100%; //calc(100% - 250px); for hover
  position: absolute;
  // right: 125px;

  // &:hover .photo-icon-bg {
  //   opacity: 1;
  //   margin-top: 12px;
  // }

  .photo-icon-bg {
    position: relative;
    margin-left: auto;
    margin-right: auto;
    z-index: 0;
    opacity: 1; //0 for hover
    height: 70px;
    width: 70px;
    border-radius: 50%;
    transition: all 0.2s;
    background: rgba(0, 0, 0, 0.13);
    cursor: pointer;
    transition: all 0.3s ease;
    &:hover {
      background: rgba(0, 0, 0, 0.18);
    }
    > i {
      // position:absolute;
      left: 20px;
      top: 20px;
      z-index: 999;
    }
  }
}
.edit-btn::v-deep > .v-btn__content {
  justify-content: flex-start;
}
.v-picker::v-deep .v-date-picker-table {
  height: auto;
}
</style>
