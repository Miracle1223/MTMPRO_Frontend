<template>
  <v-hover>
    <template v-slot="{ hover }">
      <v-card class="mx-auto transition-swing mb-4" :elevation="hover ? 10 : 2">
        <v-img
          height="100px"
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
            <span v-if="garment.form.garmentType">
              {{ garment.form.garmentType.name }}
            </span>
            <span v-if="garment.form.compositeGarmentType">
              {{ garment.form.compositeGarmentType.name }}
            </span>
          </div>
        </v-card-title>

        <!--Name and Garment Number-->
        <v-card-subtitle class="pb-3" style="min-height:34px">
          <v-status-transition leave-absolute
            ><span v-if="visible"
              >{{ garment.form.manufacturer.name
              }}<span class="text-sep" v-if="garment.garmentNumber"
                >·</span
              ></span
            ></v-status-transition
          >{{ garment.garmentNumber }}
        </v-card-subtitle>

        <v-divider></v-divider>
        <v-card-text class="py-0">
          <v-row>
            <v-col col="6" class="grey--text text--darken-3">Details</v-col>
            <v-col col="6" class="d-flex justify-space-between">
              <transition name="slide-fade" mode="out-in">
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
                  >Locked
                </v-chip>
                <!-- details available -->
                <v-chip key="3" v-else small pill id="status-available"
                  >Available
                </v-chip>
              </transition>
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

              <v-btn
                icon
                v-if="garment.garmentStatus !== 'locked'"
                @click="openEditDesignModal(garment)"
                class="edit-pencil"
                ><v-icon>mdi-pencil</v-icon></v-btn
              >
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-text class="py-0">
          <v-row>
            <v-col col="6" class="grey--text text--darken-3"
              >Measurements</v-col
            >
            <v-col col="6" class="d-flex justify-space-between">
              <transition name="slide-fade" mode="out-in">
                <!-- measurements none -->
                <v-chip
                  v-if="isMasterMeasurementAvailable.toLowerCase() === 'none'"
                  small
                  pill
                  id="status-none"
                  >None
                </v-chip>
                <!-- measurements locked -->
                <v-chip
                  v-else-if="garment.garmentStatus === 'locked'"
                  small
                  pill
                  class="grey--text"
                  >Locked
                </v-chip>
                <!-- measurements modified -->
                <v-chip
                  v-else-if="garment.statusMeasurement === 'MODIFIED'"
                  small
                  pill
                  id="status-modified"
                  >Modified
                </v-chip>
                <!-- measurements available -->
                <v-chip v-else small pill id="status-available"
                  >Available
                </v-chip>
              </transition>

              <v-btn
                icon
                class="edit-pencil"
                v-if="
                  isMasterMeasurementAvailable.toLowerCase() !== 'none' &&
                    garment.garmentStatus !== 'locked'
                "
                @click="openEMModal(garment, 'master-set')"
              >
                <v-icon>mdi-pencil</v-icon>
              </v-btn>
              <!-- @click="$refs.editMeasurements.open()" -->
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>

        <!--lock button-->
        <v-card-text v-if="isReadyForLock" class="pa-3">
          <v-btn
            large
            :depressed="garment.garmentStatus !== 'locked'"
            :outlined="garment.garmentStatus == 'locked'"
            color="primary"
            @click="$refs.reviewAndLock.open()"
            class="w-100 py-6"
          >
            <span v-if="garment.garmentStatus !== 'locked'">
              Review and Lock
            </span>
            <span v-else class="primary--text">
              View Garment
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
      linearLoading: 0
    };
  },
  computed: {
    ...mapGetters(["ongoingCustomer"]),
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
        if (this.garment.statusMeasurement === "MODIFIED") {
          status = "Modified";
        } else {
          status = "Available";
        }
      }
      // for composite garment
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.form.compositeGarmentType &&
        Object.keys(this.garment.form.compositeGarmentType).length
      ) {
        const { garmentTypeData } = this.garment.form.compositeGarmentType;
        const availableMM = garmentTypeData.filter(el => !el.availableMM);
        if (availableMM.length) {
          return status;
        } else {
          if (this.garment.statusMeasurement === "MODIFIED") {
            status = "Modified";
          } else {
            status = "Available";
          }
        }
      }
      if (
        this.garment &&
        Object.keys(this.garment).length &&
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
    openEditDesignModal(item) {
      const vm = this;
      if (item.statusDesign === "DRAFT") {
        if (vm.garment.gtfs && vm.garment.gtfs.length) {
          if (
            vm.garment.form.garmentType &&
            vm.garment.form.garmentType.childFields
          ) {
            vm.garment.form.garmentType.childFields.map(mapel => {
              vm.garment.gtfs.forEach(gtfsel => {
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
                    mapel["selected"] = selectedArray[0];
                  } else {
                    mapel["selected"] = gtfsel.value;
                  }
                  return mapel;
                }
              });
            });
          }
          // composite garment
          if (vm.garment.form.compositeGarmentType) {
            for (const iterator of vm.garment.form.compositeGarmentType
              .garmentTypeData) {
              iterator.childFields.map(mapel => {
                vm.garment.gtfs.forEach(gtfsel => {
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
                      mapel["selected"] = selectedArray[0];
                    } else {
                      mapel["selected"] = gtfsel.value;
                    }
                    return mapel;
                  }
                });
              });
            }
          }
          setTimeout(() => {
            vm.$refs.editDesign.open();
          }, 0);
        }
      } else {
        vm.$refs.editDesign.open();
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
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.loadingRLModal = false;
      }
    },
    async addSpecificMeasurements(item) {
      const vm = this;
      vm.loadingEMModal = true;
      let payload = [];
      for (const itemEl of item) {
        const garmentId = item.garmentId;
        const manufactureId = itemEl.manufacturer.id;
        const customerId = this.ongoingCustomer.id;
        for (const formEl of itemEl.form) {
          const typeOF = typeof formEl.selected;
          let obj = {};
          if (typeOF !== "number" && formEl.selected) {
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
            if (formEl.inputType === "MULTI_SELECT") {
              let selectedItem = [];
              for (let i of formEl.selected) {
                selectedItem.push(formEl.options[i].value);
              }
              obj["value"] = selectedItem.toString();
            } else if (formEl.inputType === "SINGLE_SELECT") {
              obj["value"] = formEl.options[formEl.selected].value.toString();
            } else {
              obj["value"] = formEl.selected.toString();
            }
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE"
          ) {
            obj["fieldId"] = formEl.id;
            var uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          }
          if (typeOF == "number" && formEl.selected >= 0) {
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.options[formEl.selected].value.toString();
          }
          if (Object.keys(obj).length) {
            const pair = {
              garmentId: itemEl.garmentId
            };
            payload.push({ ...pair, ...obj });
          }
        }
      }
      const data = {
        data: payload,
        status: "MODIFIED",
        gstatus: "NONE" // will be rejected
      };
      if (payload && payload.length) {
        try {
          const resp = await vm.$http.put("/garment/assignValue", data);
          const obj = {
            message: "Garment updated",
            color: "info"
          };
          vm.$root.openSnackbar(obj);
          vm.loadingEMModal = false;
          vm.$refs.addMeasurementsModal.close();
          vm.$emit("updateCard", resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.loadingEMModal = false;
          vm.$root.openSnackbar(obj);
        }
      } else {
        const obj = {
          message: "Form is empty",
          color: "info"
        };
        vm.$root.openSnackbar(obj);
        vm.loadingEMModal = false;
        vm.$refs.addMeasurementsModal.close();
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
      if (this.garment.form.compositeGarmentType) {
        garmentTypeId = itemEl.garmentType.id;
      } else {
        garmentTypeId = itemEl.garmentId;
      }
      const manufactureId = itemEl.manufacturer ? itemEl.manufacturer.id : null;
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
        obj["fieldId"] = null;
        obj["fieldName"] = formEl.name;
        obj["inputType"] = formEl.inputType;
        obj["type"] = formEl.bookendType;
        obj["value"] = formEl.selected.toString();
        obj["sortOrder"] = formEl.sortOrder;
      } else if (typeOF !== "number" && formEl.bookendType) {
        obj["fieldId"] = null;
        obj["fieldName"] = formEl.name;
        obj["inputType"] = formEl.inputType;
        obj["type"] = formEl.bookendType;
        obj["value"] = "";
        obj["sortOrder"] = formEl.sortOrder;
      }
      if (
        typeOF == "object" &&
        formEl.selected &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = null;
        obj["fieldName"] = formEl.name;
        obj["inputType"] = formEl.inputType;
        obj["type"] = formEl.bookendType;
        let uploadedImage = await vm.handleImgUpload(formEl.selected);
        obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
        obj["sortOrder"] = formEl.sortOrder;
      } else if (
        typeOF == "object" &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = null;
        obj["fieldName"] = formEl.name;
        obj["inputType"] = formEl.inputType;
        obj["type"] = formEl.bookendType;
        obj["value"] = "";
        obj["sortOrder"] = formEl.sortOrder;
      }
      if (typeOF == "number" && formEl.selected >= 0 && formEl.bookendType) {
        obj["fieldId"] = null;
        obj["fieldName"] = formEl.name;
        obj["inputType"] = formEl.inputType;
        obj["type"] = formEl.bookendType;
        obj["value"] = formEl.selected.toString();
        obj["sortOrder"] = formEl.sortOrder;
      } else if (typeOF == "number" && formEl.bookendType) {
        obj["fieldId"] = null;
        obj["fieldName"] = formEl.name;
        obj["inputType"] = formEl.inputType;
        obj["type"] = formEl.bookendType;
        obj["value"] = "";
        obj["sortOrder"] = formEl.sortOrder;
      }
      if (Object.keys(obj).length) {
        const pair = {
          customerId: customerId,
          manufactureId: manufactureId ? manufactureId : null,
          garmentTypeId: garmentTypeId ? garmentTypeId : null
        };
        payload.push({ ...pair, ...obj });
      }
      if (payload && payload.length) {
        try {
          const resp = await vm.$http.post("measurement/master", {
            data: payload.filter(el => !el.type),
            info: payload.filter(el => el.type)
          });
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
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            !formEl.bookendType
          ) {
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF == "number" && !formEl.bookendType) {
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            obj["value"] = formEl.selected.toString();
            obj["sortOrder"] = formEl.sortOrder;
          } else if (typeOF !== "number" && formEl.bookendType) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            obj["value"] = "";
            obj["sortOrder"] = formEl.sortOrder;
          }
          if (
            typeOF == "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
            obj["sortOrder"] = formEl.sortOrder;
          } else if (
            typeOF == "object" &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            obj["value"] = "";
            obj["sortOrder"] = formEl.sortOrder;
          }
          if (
            typeOF == "number" &&
            formEl.selected >= 0 &&
            formEl.bookendType
          ) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            obj["value"] = formEl.selected.toString();
            obj["sortOrder"] = formEl.sortOrder;
          } else if (typeOF == "number" && formEl.bookendType) {
            obj["fieldId"] = null;
            obj["fieldName"] = formEl.name;
            obj["inputType"] = formEl.inputType;
            obj["type"] = formEl.bookendType;
            obj["value"] = "";
            obj["sortOrder"] = formEl.sortOrder;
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
      if (payload && payload.length) {
        try {
          const resp = await vm.$http.post("measurement/master", {
            data: payload.filter(el => !el.type),
            info: payload.filter(el => el.type)
          });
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
    openEMModal(item, emFor) {
      const { mastermeasurement } = this.ongoingCustomer || {};
      const vm = this;
      if (item && Object.keys(item).length && item.form.garmentType) {
        const { manufacturer } = item.form;
        let cfArray = [];
        let obj = {};
        obj["form"] = item.form.garmentType.childFields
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
              item = vm.garment.gtfs.find(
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
              } else if (inputType === "SINGLE_SELECT") {
                ele.selected = vm.setValueSingleselect(item);
              } else {
                ele.selected = item.gtfs.value;
              }
            }
            return ele;
          });
        obj["manufacturer"] = item.form.manufacturer;
        // obj["name"] = item.value ? item.value[0] : item.form.garmentType.name;
        obj["name"] = item.form.garmentType.name;
        obj["garmentId"] = item.id;
        obj["emFor"] = emFor;
        obj["garmentType"] = item.form.garmentType;
        cfArray.push(obj);
        vm.childFields = cfArray;
        if (emFor === "master-set") {
          mBookendTop.forEach(el => {
            el.form.map(mapel => {
              const { bookendType, inputType, name } = mapel;
              const item = mastermeasurement.find(
                elem =>
                  elem.field.type === bookendType &&
                  elem.field.inputType === inputType &&
                  elem.field.name === name
              );
              if (item) {
                mapel.selected = item.gtfs.value;
              }
              return mapel;
            });
          });
          mBookendBottom.forEach(el => {
            el.form.map(mapel => {
              const { bookendType, inputType, name } = mapel;
              const item = mastermeasurement.find(
                elem =>
                  elem.field.type === bookendType &&
                  elem.field.inputType === inputType &&
                  elem.field.name === name
              );
              if (item) {
                mapel.selected = item.gtfs.value;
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
      if (item && Object.keys(item).length && item.form.compositeGarmentType) {
        const { garmentTypeData } = item.form.compositeGarmentType;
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
                item = vm.garment.gtfs.find(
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
                } else if (inputType === "SINGLE_SELECT") {
                  ele.selected = vm.setValueSingleselect(item);
                } else {
                  ele.selected = item.gtfs.value;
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
              const { bookendType, inputType, name } = mapel;
              const item = mastermeasurement.find(
                elem =>
                  elem.field.type === bookendType &&
                  elem.field.inputType === inputType &&
                  elem.field.name === name
              );
              if (item) {
                mapel.selected = item.gtfs.value;
              }
              return mapel;
            });
          });
          mBookendBottom.forEach(el => {
            el.form.map(mapel => {
              const { bookendType, inputType, name } = mapel;
              const item = mastermeasurement.find(
                elem =>
                  elem.field.type === bookendType &&
                  elem.field.inputType === inputType &&
                  elem.field.name === name
              );
              if (item) {
                mapel.selected = item.gtfs.value;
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
    }
  },
  filters
};
</script>

<style lang="scss" scoped>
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
  transition: all 2s ease;
}
.slide-fade-leave-active {
  transition: all 0.8s cubic-bezier(1, 0.5, 0.8, 1);
  transition-delay: 2s;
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
  opacity: 0.65;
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
  letter-spacing: 0.05rem;
  border-bottom-left-radius: 10px;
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
