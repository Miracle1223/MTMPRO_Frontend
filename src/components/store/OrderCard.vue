<template>
  <v-hover>
    <template v-slot="{ hover }" v-if="garment && order">
      <v-card class="mx-auto transition-swing mb-2" :elevation="hover ? 6 : 2">
        <v-img
          height="95px"
          :src="Image"
          :class="{ 'default-image': !hasImage }"
        >
          <span v-if="garment.priority === 'rush'" class="rush-tag"
            >RUSH {{ garment.expected_by }}</span
          >
          <span class="handle"
            ><v-icon size="30" dark class="pl-2 pt-2">mdi-drag</v-icon></span
          >
        </v-img>
        <div style="position:absolute; right:12px; margin-top: 19px;">
          <v-menu offset-x transition="slide-x-transition">
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                icon
                :disabled="garment.garmentStatus === 'locked'"
                v-bind="attrs"
                v-on="on"
              >
                <v-icon size="22">mdi-dots-vertical</v-icon></v-btn
              >
            </template>
            <v-list condensed>
              <!--<v-list-item>
                <v-list-item-title>view report</v-list-item-title>
              </v-list-item>-->
              <v-list-item @click="$refs.removeModal.open()">
                <v-list-item-title class="error--text"
                  >Delete Garment</v-list-item-title
                >
              </v-list-item>
            </v-list>
          </v-menu>
        </div>

        <!--Garment Type-->
        <v-card-title class="font-weight-regular pt-5">
          <div>
            <span v-if="garment.form && garment.form.garmentType">
              {{ garment.form.garmentType.name }}
            </span>
            <span v-else-if="garment.form && garment.form.compositeGarmentType">
              {{ garment.form.compositeGarmentType.name }}
            </span>
            <span v-else>
              {{ garment.garmentTypeName }}
            </span>
          </div>
        </v-card-title>

        <!--Name and Garment Number-->
        <v-card-subtitle class="pb-3" style="min-height:34px">
          <v-fade-transition leave-absolute>
            <span v-if="visible && garment.form && garment.form.manufacturer"
              >{{ garment.form.manufacturer.showName }}
              <span class="text-sep" v-if="garment.garmentNumber">·</span>
            </span>
            <span
              v-else-if="
                visible &&
                  garment.garmentStatus === 'locked' &&
                  garment.lockedData
              "
              >{{
                garment.lockedData.manufacturerDisplayName
                  ? garment.lockedData.manufacturerDisplayName
                  : garment.lockedData.manufacturerName
              }}<span class="text-sep" v-if="garment.garmentNumber">·</span>
            </span>
          </v-fade-transition>
          {{ garment.garmentNumber }}
        </v-card-subtitle>

        <v-divider></v-divider>
        <v-card-text
          class="card-row py-3"
          @click="openEditDesignModal(garment)"
        >
          <v-row>
            <v-col col="6" class="grey--text text--darken-3">Details</v-col>
            <v-col col="6" class="d-flex justify-space-between">
              <!-- <transition name="slide-fade" mode="out-in"> -->
              <!-- details none -->
              <v-chip
                key="1"
                v-if="
                  (garment.statusDesign === 'NEW' ||
                    garment.statusDesign === 'NONE') &&
                    garment.garmentStatus !== 'locked'
                "
                small
                pill
                id="status-none"
                >None
              </v-chip>
              <!-- details locked -->
              <v-chip
                key="2"
                v-else-if="garment.garmentStatus === 'locked'"
                small
                pill
                class="grey--text"
                >Finalized
              </v-chip>
              <!-- details available -->
              <v-chip key="3" v-else small pill id="status-available"
                >Available
              </v-chip>
              <!-- </transition> -->
              <!-- <v-chip
                key=0
                :id="(garment.statusDesign === 'NEW' ||
                      garment.statusDesign === 'NONE') &&
                      garment.garmentStatus !== 'locked'
                    ? 'status-none'
                    : garment.garmentStatus === 'locked'
                    ? 'status-locked'
                    : 'status-available'"
                small
                pill 
              >
              text
              </v-chip> -->
              <!-- <v-btn
              small
              depressed
              v-if="garment.garmentStatus !== 'locked'"
              @click="openEditDesignModal(garment)"
              class="float-right"
            >
              <v-icon size="18" class="mr-2">mdi-pencil</v-icon>
              Edit
            </v-btn> -->
              <v-icon
                v-if="garment.garmentStatus !== 'locked'"
                @click="openEditDesignModal(garment)"
                size="23"
                class="mr-n1 pencil-hover"
                >mdi-pencil</v-icon
              >
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-text
          class="card-row py-3"
          @click="openEMModal(garment, 'master-set')"
        >
          <v-row>
            <v-col col="6" class="grey--text text--darken-3"
              >Measurements</v-col
            >
            <v-col col="6" class="d-flex justify-space-between">
              <!-- <transition name="slide-fade" mode="out-in"> -->
              <!-- measurements none -->
              <v-chip
                key="1"
                v-if="isMasterMeasurementAvailable.toLowerCase() === 'none'"
                small
                pill
                id="status-none"
                >None
              </v-chip>
              <!-- measurements locked -->
              <v-chip
                key="2"
                v-else-if="garment.garmentStatus === 'locked'"
                small
                pill
                class="grey--text"
                >Finalized
              </v-chip>
              <!-- measurements modified -->
              <v-chip
                key="3"
                v-else-if="garment.statusMeasurement === 'MODIFIED'"
                small
                pill
                id="status-modified"
                >Modified
              </v-chip>
              <!-- measurements available -->
              <v-chip key="4" v-else small pill id="status-available"
                >Available
              </v-chip>
              <!-- </transition> -->

              <!-- v-if="
                  isMasterMeasurementAvailable.toLowerCase() !== 'none' &&
                  garment.garmentStatus !== 'locked'
                " -->
              <v-icon
                v-if="garment.garmentStatus !== 'locked'"
                icon
                class="pencil-hover mr-n1"
                size="23"
                >mdi-pencil</v-icon
              >

              <!-- @click="$refs.editMeasurements.open()" -->
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>

        <!--lock button-->
        <!-- <v-card-text v-if="isReadyForLock" class="pa-3"> -->
        <v-card-text class="pa-3">
          <v-btn
            :disabled="garment.garmentStatus !== 'locked' && !isReadyForLock"
            :depressed="garment.garmentStatus !== 'locked'"
            :outlined="garment.garmentStatus == 'locked'"
            color="primary"
            @click.prevent="openReviewLock(garment)"
            class="w-100 py-6"
            :loading="loading"
          >
            <span v-if="garment.garmentStatus !== 'locked'">
              Review and Finalize
            </span>
            <span v-else class="primary--text">
              View Finalized Garment
            </span>
          </v-btn>
        </v-card-text>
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
          ref="reviewAndLock"
          @modalhide="$emit('softreset')"
        />
      </v-card>
    </template>
  </v-hover>
</template>

<script>
import RemovePromptModal from "@/components/store/RemovePromptModal";
import EditMeasurementsPromptModal from "@/components/store/EditMeasurementsPromptModal";
import EditMeasurementModal from "@/components/store/edit-measurement/EditMeasurementModal";
import EditDesignModal from "@/components/store/edit-design/EditDesignModal";
import mBookendTop from "@/utils/mBookendTop.json";
import mBookendBottom from "@/utils/mBookendBottom.json";
import ReviewAndLock from "@/components/store/review-and-lock/ReviewAndLock";
import { mapActions, mapGetters } from "vuex";
import { filters } from "../../utils/utils";
import mixin from "@/utils/mixin";
export default {
  name: "OrderCard",
  mixins: [mixin],
  components: {
    RemovePromptModal,
    EditMeasurementsPromptModal,
    EditMeasurementModal,
    EditDesignModal,
    ReviewAndLock
  },
  props: {
    garment: {
      type: Object,
      default: () => {}
    },
    order: {
      type: Object,
      default: () => {}
    },
    visible: {
      type: Boolean,
      required: true
    }
  },
  data() {
    return {
      loading: false,
      loadingEMModal: false,
      loadingRLModal: false,
      childFields: [],
      linearLoading: 0,
      fields: {},
      gtfsData: [],
      MMformData: [],
      viewReport: []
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
      let img = require("../../assets/imgs/garment_card.png");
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
        const availableMM = garmentTypeData.filter(el => !el.availableMM);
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

  methods: {
    ...mapActions({
      handleImgUpload: "measurement/handleImgUpload"
    }),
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
          message: `${error.response.status}: ${error.response.statusText}`,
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
        const gtfs = await vm.getGTFS();
        vm.gtfsData = gtfs;
        const data = await vm.getFieldsData(item.form.manufacturer);
        vm.fields = data;
      }
      setTimeout(() => {
        vm.$refs.reviewAndLock.open();
      }, 0);
    },
    async getGTFS() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/garment/gtfs/${vm.garment.id}`);
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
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
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        return false;
      }
    },
    async openEditDesignModal(item) {
      const vm = this;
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
        if (data.compositeGarmentType) {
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
        if (data.compositeGarmentType) {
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
    },
    close() {
      this.$emit("closeEditDesign");
    },
    handleEditMeasurementsPrompt(item) {
      this.openEMModal(this.garment, item);
    },
    handleEditMeasurements(item) {
      // if (item[0].emFor === "this-garment-only") {
      //   this.addSpecificMeasurements(item);
      // } else {
      this.editMasterMeasurements(item);
      // }
    },
    async handleReviewAndLock(payload) {
      const vm = this;
      vm.loadingRLModal = true;
      try {
        const resp = await vm.$http.post("garment/lock", payload);
        const obj = {
          message: "Garment finalized",
          color: "info"
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.reviewAndLock.close();
        vm.$emit("reviewed");
        vm.$set(vm.garment, ["garmentStatus"], "locked");
        vm.loadingRLModal = false;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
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
            message: `${error.response.status}: ${error.response.statusText}`,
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
            message: `${error.response.status}: ${error.response.statusText}`,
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
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      }
    },
    async openEMModal(item, emFor) {
      // const { mastermeasurement } = this.ongoingCustomer || {};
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
          // obj["name"] = item.value ? item.value[0] : data.garmentType.name;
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
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    }
  },
  filters
};
</script>

<style lang="scss" scoped>
.card-row {
  cursor: pointer;
  .pencil-hover {
    opacity: 1;
  }
  &:hover {
    background-color: $hover-row-background-color;
    // font-weight: 700;
    // box-shadow: 0 0 0 1pt var(--v-primary-base);

    .pencil-hover {
      opacity: 1;
    }
  }
  .v-chip {
    cursor: inherit;
  }
}

#status-none {
  background-color: #a15454;
  color: white;
}
#status-available {
  background: #6da192;
  color: white;
}
#status-modified {
  background: #338a6e;
  color: white;
}

.slide-fade-enter-active {
  transition: all 0.5s ease;
}
.slide-fade-leave-active {
  transition: all 0.5s cubic-bezier(1, 0.5, 0.8, 1);
  transition-delay: 1s;
}
.slide-fade-enter,
.slide-fade-leave-to {
  opacity: 0;
}
.slide-fade-enter {
  transform: translatex(-8px);
}
.slide-fade-leave-to {
  transform: translatex(8px);
}

.v-chip.v-size--small {
  font-size: 13px;
  height: 24px;
}
.theme--light.v-divider {
  border-color: rgba(0, 0, 0, 0.08);
  border-width: 1px 0 0 0;
}
.handle {
  cursor: move;
  text-shadow: black 0px 1px 3px;
  opacity: 0.75;
  transition: all 0.2s ease;
}
.default-image::v-deep .v-image__image {
  background-size: 500px !important;
  background-repeat: repeat !important;
  background-position: center;
}
.rush-tag {
  background-color: rgba(135, 25, 25, 0.72);
  color: white;
  font-weight: 400;
  top: 0px;
  right: 0px;
  position: absolute;
  font-size: 0.88rem;
  letter-spacing: 0.12rem;
  border-bottom-left-radius: 25px;
  padding: 12px 24px;
}

.text-sep {
  display: inline-block;
  font-size: 23px;
  line-height: 0;
  margin: 0px 8px;
  position: relative;
  top: 2px;
  opacity: 0.3;
}
.edit-pencil {
  position: absolute;
  right: 12px;
  margin-top: -6px;
}
</style>
