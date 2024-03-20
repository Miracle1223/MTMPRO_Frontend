<template>
  <div>
    <v-btn
      color="primary"
      @click="$refs.addOrderMeasurements.open(true)"
      class="btn-xs-100"
      style="z-index: 2"
    >
      <v-icon size="16" dark left>mdi-plus</v-icon>
      Add Measurements
    </v-btn>
    <!-- Current Customer Photos -->
    <div class="mt-10 d-flex flex-row relative" style="z-index: 1">
      <!-- Customer Photos Component -->
      <customer-photos
        @updateOngoingCustomer="$emit('updateOngoingCustomer')"
        ref="CustomerPhotos"
        :id="id"
      />
    </div>
    <v-card flat width="550">
      <v-data-table
        data-tour-step="8"
        class="action-icon"
        :headers="headers"
        :items="items"
        item-key="name+showName"
        :sort-by="['name', 'manufacturer.showName']"
        :sort-desc="[false, false]"
        :loading="false"
        no-data-text="No measurements available. Add a new order or click 'Add Measurements' to get started."
        :items-per-page="-1"
        hide-default-footer
        group-by="manufacturer.showName"
        hide-default-header
      >
        <template v-slot:[`group.header`]="{ group }">
          <td>
            <v-card-title class="pt-8 pl-0 pr-0 pb-2">
              {{ group }}
            </v-card-title>
          </td>
          <td></td>
        </template>
        <template v-slot:[`item.showName`]="{ item }">
          {{ item.manufacturer.showName }}
        </template>
        <template v-slot:[`item.profileName`]="{ item, index }">
          <div
            v-if="
              isMeasurementProfileEnabled &&
              checkUseFitProfileEnabledForManu(item.manufacturer)
            "
          >
            <v-menu offset-y transition="slide-y-transition" close-delay="200">
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-bind="attrs"
                  v-on="on"
                  small
                  text
                  class="mr-2 primary--text"
                >
                  <v-icon size="17" left color="primary">mdi-menu-down</v-icon>
                  {{ getCurrentProfile(items.indexOf(item)).name }}
                  <v-icon
                    v-if="!getCurrentProfile(items.indexOf(item)).default"
                    color="success"
                    style="
                      background: rgb(232 250 255);
                      border-radius: 4px;
                      color: #468c98 !important;
                    "
                    size="20"
                    >mdi-call-split</v-icon
                  >
                </v-btn>
              </template>
              <template>
                <v-list dense>
                  <v-list-item-group v-model="curProfiles[items.indexOf(item)]">
                    <v-list-item
                      class="pl-4 pr-10"
                      v-for="(profile, i) in getProfileNames(
                        item.manufacturer,
                        item.parentGarmentType
                      )"
                      :key="i"
                    >
                      <v-list-item-title>
                        {{ profile.name }}
                        <v-icon
                          v-if="!profile.default"
                          color="success"
                          style="
                            background: rgb(232 250 255);
                            border-radius: 4px;
                            color: #468c98 !important;
                          "
                          size="20"
                          >mdi-call-split</v-icon
                        >
                      </v-list-item-title>
                    </v-list-item>
                  </v-list-item-group>
                </v-list>
              </template>
            </v-menu>
          </div>
        </template>
        <template v-slot:[`item.action`]="{ item }">
          <div class="d-flex justify-end">
            <v-btn
              v-if="
                isMeasurementProfileEnabled &&
                checkUseFitProfileEnabledForManu(item.manufacturer)
              "
              small
              elevation="1"
              @click="handleClickRename(item)"
              class="float-right mr-2"
            >
              <v-icon size="14" left>mdi-pencil</v-icon>
              Rename
            </v-btn>
            <v-btn
              small
              elevation="1"
              :loading="item.isLoading"
              @click="openEMModal([item], 'item')"
              class="float-right"
            >
              <v-icon size="14" left>mdi-pencil</v-icon>
              Edit
            </v-btn>
          </div>
        </template>
      </v-data-table></v-card
    >
    <!-- dialogue / modal for selecting garment-type -->
    <AddOrderMeasurementsModal
      @continue="openEMModal"
      :loadingEMModalForAdd="loadingEMModalForAdd"
      :itemsForMeasurements="itemsForMeasurements"
      ref="addOrderMeasurements"
    />
    <!-- full screen dialog for editing Master Measurements -->
    <edit-measurement-modal
      :customerName="customerFullName"
      :loading="loadingEMModal"
      :garment="childFields"
      @done="addMasterMeasurements"
      @beforeExit="saveIndividual"
      :linearLoading="linearLoading"
      :templates="measurementTemplates"
      :isDisplayPostureField="isDisplayPostureField"
      @linked-applied="updateChildFields"
      @replace-fields="openEMModal(curSel, 'master-set', true)"
      ref="addMeasurementsModal"
    />
    <select-profile-name
      @update="$emit('update')"
      :manufacturerId="manufacturerId"
      :garmentTypeId="garmentTypeId"
      :isDefault="isDefault"
      ref="renameModal"
    />
  </div>
</template>

<script>
import AddOrderMeasurementsModal from "@/components/store/DialogAddMeasurements.vue";
import EditMeasurementModal from "@/components/store/edit-form/DialogEditMeasurements";
import CustomerPhotos from "@/components/store/customer-detail/customer-photos/CustomerPhotos.vue";
import SelectProfileName from "@/components/store/order/measurement-profiles/SelectProfileName.vue";
import mBookendTop from "@/utils/mBookendTop.json";
import mBookendBottom from "@/utils/mBookendBottom.json";
import { convertMeasurementTemplates } from "@/utils/utils";
import { mapActions, mapGetters, mapMutations } from "vuex";
import mixin from "@/utils/mixin";
import _ from "lodash";

const defaultForm = Object.freeze({
  id: null,
  firstName: null,
  lastName: null,
  storeId: null,
  profilePicUrl: null,
});

export default {
  name: "customerMeasurementsListTable",
  mixins: [mixin],
  components: {
    SelectProfileName,
    AddOrderMeasurementsModal,
    EditMeasurementModal,
    // CustomerMeasurementPhotosModal,
    CustomerPhotos,
  },
  props: {
    id: {
      type: String,
      default: "",
    },
    garmentTypes: {
      type: Array,
      default: () => [],
    },
    tblData: {
      type: Array,
      default: () => [],
    },
    measurementImages: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      form: Object.assign({}, defaultForm),
      stores: null,
      headers: [
        { text: "Garment Type", value: "name" },
        { text: "Manufacturer", value: "manufacturer.showName" },
        { text: "Fit Profile", value: "profileName", align: "left" },
        { value: "action", sortable: false, width: "1%" },
      ],
      childFields: [],
      loadingEMModal: false,
      loadingEMModalForAdd: false,
      linearLoading: 0,
      measurementTemplates: [],
      curSel: [],
      isDisplayPostureField: true,
      photos: [1, 2, 3], //?? Remove
      mBookendTop: _.cloneDeep(mBookendTop),
      mBookendBottom: _.cloneDeep(mBookendBottom),
      customerProfiles: [],
      manufacturerData: [],
      defaultNames: [],
      manufacturerId: null,
      garmentTypeId: null,
      isDefault: false,
      curProfiles: new Array(100).fill(0),
    };
  },
  mounted() {
    if (this.isOpenMeasurement) {
      this.$refs.addOrderMeasurements.open(true);
      this.setOpenMeasurement(false);
    }
    this.getCustomerProfiles();
    this.getDefaultProfileNames();
  },
  computed: {
    ...mapGetters([
      "ongoingCustomer",
      "storeId",
      "isOpenMeasurement",
      "isMeasurementProfileEnabled",
    ]),
    customerFullName() {
      if (!this.ongoingCustomer) {
        return "";
      }
      return `${this.ongoingCustomer.firstName} ${this.ongoingCustomer.lastName}`;
    },
    itemsForMeasurements() {
      const vm = this;
      if (vm.garmentTypes && vm.garmentTypes.length) {
        let output = [];
        vm.garmentTypes.filter((element) => {
          if (element.garmentType) {
            output.push({
              id: element.garmentType.id,
              name: element.garmentType.name,
              manufacturer: element.manufacturer,
              garmentType: element.garmentType,
              form: element.garmentType.childFields,
            });
          }
        });
        output.forEach((el) => {
          el["action"] = false;
          if (
            el.manufacturer.displayName &&
            el.manufacturer.displayName.length
          ) {
            el.manufacturer.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                el.manufacturer["showName"] = ele.displayName;
              }
            });
          } else {
            el.manufacturer["showName"] = el.manufacturer.name;
          }
          if (!el.manufacturer.showName) {
            el.manufacturer["showName"] = el.manufacturer.name;
          }
        });
        return output;
      } else {
        return [];
      }
    },
    items() {
      let arr = [];
      if (this.tblData && this.tblData.length) {
        this.tblData.forEach((el) => {
          let obj = {};
          obj["form"] = el.parentGarmentType.childFields;
          if (obj["isLoading"] === undefined) {
            obj["isLoading"] = false;
          }
          obj["id"] = el.parentGarmentType.id;
          obj["manufacturer"] = el.manufacturer;
          obj["name"] = el.parentGarmentType.name;
          obj["parentGarmentType"] = el.parentGarmentType;
          obj["garmentTypeId"] = el.parentGarmentType.id;
          arr.push(obj);
        });
        arr.forEach((el) => {
          if (
            el.manufacturer.displayName &&
            el.manufacturer.displayName.length
          ) {
            el.manufacturer.displayName.forEach((ele) => {
              if (ele.storeId === this.storeId) {
                el.manufacturer["showName"] = ele.displayName;
              }
            });
          } else {
            el.manufacturer["showName"] = el.manufacturer.name;
          }
          if (!el.manufacturer.showName) {
            el.manufacturer["showName"] = el.manufacturer.name;
          }
        });
        return arr;
      } else {
        return arr;
      }
    },
    manuIds() {
      const manuIds = this.tblData.map((el) => el.manufacturer.id);
      return [...new Set(manuIds)];
    },
  },
  watch: {
    isOpenMeasurement() {
      if (this.isOpenMeasurement) {
        this.$refs.addOrderMeasurements.open(true);
        this.setOpenMeasurement(false);
      }
    },
    manuIds() {
      if (this.manuIds.length) {
        this.getShowManuCode(this.manuIds);
      }
    },
  },
  methods: {
    ...mapActions({
      handleImgUpload: "measurement/handleImgUpload",
      setOpenMeasurement: "setOpenMeasurement",
    }),
    ...mapMutations({
      updateCustomerToStore: "customer/SET_CUSTOMER",
    }),
    async getForm(item) {
      const vm = this;
      try {
        const resp = await this.$http.get(
          `/forms/get/${vm.storeId}/${item.manufacturer.id}/${item.garmentTypeId}`
        );
        vm.isDisplayPostureField = resp.data.isDisplayPostureField;
      } catch (error) {
        console.log(error);
      }
    },
    async openEMModal(item, emFor, bLinked = false) {
      const vm = this;
      vm.isDisplayPostureField = true;
      if (emFor === "item") {
        item[0].isLoading = true;
        await vm.getForm(item[0]);
      } else if (!bLinked) {
        vm.loadingEMModalForAdd = true;
      }
      let formIds = [];
      let childfieldsData = [];
      let manuIds = [];
      if (item.length) {
        vm.fetchMeasurementTemplates(item[0].manufacturer);
      }
      if (bLinked) {
        item = vm.curSel;
      }
      vm.curSel = _.cloneDeep(item);
      try {
        const resp = await vm.$http.get(
          `measurement/master/${vm.ongoingCustomer.id}/${vm.storeId}`
        );
        if (item.length) {
          let FormData = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
          if (item.length === 1) {
            FormData.data.forEach((el) => {
              if (el && el.garmentType) {
                if (
                  el.garmentType.id == item[0].id &&
                  item[0].manufacturer.id == el.manufacturer.id
                ) {
                  formIds.push(el.id);
                  manuIds.push(el.manufacturer.id);
                  item[0]["garmentType"] = { id: el.garmentType.id };
                }
              }
            });
          } else {
            FormData.data.forEach((el) => {
              for (const data of item) {
                if (el && el.garmentType) {
                  if (
                    el.garmentType.id == data.id &&
                    data.manufacturer.id == el.manufacturer.id
                  ) {
                    formIds.push(el.id);
                    manuIds.push(el.manufacturer.id);
                  }
                }
              }
            });
          }
        }
        const payload = {
          storeId: JSON.stringify(this.storeId),
          formIds: formIds,
        };
        childfieldsData = await vm.$http.post("forms/particular", payload);
        if (item.length === 1) {
          item[0].form = childfieldsData.data[0].garmentType.childFields;
        } else {
          childfieldsData.data.forEach((el) => {
            for (const data of item) {
              if (
                el.garmentType.id == data.id &&
                data.manufacturer.id == el.manufacturer.id
              ) {
                data.form = el.garmentType.childFields;
              }
            }
          });
        }
        const mastermeasurement = resp.data;
        if (item && item.length) {
          item.forEach((element) => {
            element.form = element.form
              .filter((el) => el.type === "MEASUREMENT")
              .map((ele) => {
                const item = mastermeasurement.find(
                  (elem) =>
                    elem.gtfs.fieldId === ele.id &&
                    elem.manufacturer.name === element.manufacturer.name
                );
                if (item) {
                  const { inputType } = item.field;
                  if (inputType === "MULTI_SELECT") {
                    ele.selected = vm.setValueMultiselect(item);
                    ele.gtfsId = item.gtfs.id;
                  } else if (inputType === "SINGLE_SELECT") {
                    ele.selected = vm.setValueSingleselect(item);
                    ele.gtfsId = item.gtfs.id;
                  } else {
                    ele.selected = item.gtfs.value;
                    ele.gtfsId = item.gtfs.id;
                  }
                  ele.isReadonlyField = item.gtfs.isReadonlyField;
                }
                return ele;
              });
          });
          const bRet = await vm.createMMFields(item);
          if (bRet) {
            vm.openEMModal(item, emFor, bLinked);
            return;
          }
          vm.childFields = item.filter((el) => el); // removes any empty value
          vm.mBookendTop.forEach((el) => {
            el.form.map((mapel) => {
              const { type, inputType, name } = mapel;
              const item = mastermeasurement.find(
                (elem) =>
                  elem.field.type === type &&
                  elem.field.inputType === inputType &&
                  elem.field.name === name
              );
              if (item) {
                mapel.selected = item.gtfs.value;
                mapel["gtfsId"] = item.gtfs.id;
                mapel["fieldId"] = item.field.id;
                mapel["garmentType"] = item.garmentType;
              } else {
                mapel.selected = "";
              }
              return mapel;
            });
          });
          vm.mBookendBottom.forEach((el) => {
            el.form.map((mapel) => {
              const { type, inputType, name } = mapel;
              const item = mastermeasurement.find(
                (elem) =>
                  elem.field.type === type &&
                  elem.field.inputType === inputType &&
                  elem.field.name === name
              );
              if (item) {
                mapel.selected = item.gtfs.value;
                mapel["gtfsId"] = item.gtfs.id;
                mapel["fieldId"] = item.field.id;
                mapel["garmentType"] = item.garmentType;
              } else {
                mapel.selected = "";
              }
              return mapel;
            });
          });
          vm.childFields = vm.mBookendTop.concat(
            vm.childFields,
            vm.mBookendBottom
          );
          manuIds = [...new Set(manuIds)];
          await vm.fetchMeasurementTemplatesByManuIds(manuIds);
          if (emFor === "item") {
            item[0].isLoading = false;
          } else {
            vm.loadingEMModalForAdd = false;
          }
          if (!bLinked) {
            vm.$refs.addMeasurementsModal.open(true, manuIds[0]);
          }
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        if (emFor === "item") {
          item[0].isLoading = false;
        } else {
          vm.loadingEMModalForAdd = false;
        }
        vm.$root.openSnackbar(obj);
      }
    },
    async createMMFields(items) {
      const vm = this;
      try {
        const param = {
          customerId: vm.ongoingCustomer.id,
          update: [],
          create: [],
        };
        items.forEach((item) => {
          if (!item.form) {
            return;
          }
          item.form.forEach((field) => {
            if (field.gtfsId) {
              return;
            }
            param.create.push({
              manufactureId: field.parentManufacturer.id,
              garmentTypeId: field.parentGarmentType
                ? field.parentGarmentType.id
                : null,
              fieldId: field.id,
              value: "",
            });
          });
        });
        if (!param.create.length) {
          return false;
        }
        await vm.$http.post("measurement/master", param);
        return true;
      } catch (error) {
        console.log(error);
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      return false;
    },
    async fetchMeasurementTemplatesByManuIds(manuIds) {
      const vm = this;
      if (!manuIds.length) {
        return;
      }
      try {
        const resp = await this.$http.get(
          `/measurement-template/details/${vm.storeId}?manuIds=${manuIds.join(
            ","
          )}`
        );
        vm.measurementTemplates = convertMeasurementTemplates(resp.data);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async saveIndividual(item) {
      const vm = this;
      const formEl = item.val;
      const itemEl = item.res;
      vm.linearLoading++;
      let payload = [];
      const garmentTypeId = itemEl.garmentType
        ? itemEl.garmentType.id
        : itemEl.id
        ? itemEl.id
        : null;
      const manufactureId = itemEl.manufacturer ? itemEl.manufacturer.id : null;
      const gtfsId = formEl.gtfsId ? formEl.gtfsId : null;
      const customerId = this.ongoingCustomer.id;
      const typeOF = typeof formEl.selected;
      let obj = { isReadonlyField: formEl.isReadonlyField };
      if (typeOF !== "number" && formEl.selected && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF !== "number" && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (
        typeOF === "object" &&
        formEl.selected &&
        formEl.inputType === "IMAGE" &&
        !formEl.bookendType
      ) {
        obj["fieldId"] = formEl.id;
        let uploadedImage = await vm.handleImgUpload(formEl.selected);
        obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
      } else if (
        typeOF === "object" &&
        formEl.inputType === "IMAGE" &&
        !formEl.bookendType
      ) {
        obj["fieldId"] = formEl.id;
        obj["value"] = "";
      }
      if (typeOF === "number" && formEl.selected >= 0 && !formEl.bookendType) {
        obj["fieldId"] = formEl.id;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF === "number" && !formEl.bookendType) {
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
        typeOF === "object" &&
        formEl.selected &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = formEl.fieldId;
        let uploadedImage = await vm.handleImgUpload(formEl.selected);
        obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
      } else if (
        typeOF === "object" &&
        formEl.inputType === "IMAGE" &&
        formEl.bookendType
      ) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (typeOF === "number" && formEl.selected >= 0 && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = formEl.selected.toString();
      } else if (typeOF === "number" && formEl.bookendType) {
        obj["fieldId"] = formEl.fieldId;
        obj["value"] = "";
      }
      if (Object.keys(obj).length) {
        const pair = {
          customerId: customerId,
          manufactureId: manufactureId ? manufactureId : null,
          garmentTypeId: garmentTypeId ? garmentTypeId : null,
          gtfsId: gtfsId ? gtfsId : null,
        };
        payload.push({ ...pair, ...obj });
      }
      if (payload && payload.length) {
        const param = {
          customerId: payload[0].customerId,
          update: [],
          create: [],
        };
        if (payload[0].gtfsId) {
          param.update[0] = {
            gtfsId: payload[0].gtfsId,
            value: payload[0].value,
          };
        } else {
          param.create[0] = {
            manufactureId: payload[0].manufactureId,
            garmentTypeId: payload[0].garmentTypeId,
            fieldId: payload[0].fieldId,
            value: payload[0].value,
          };
        }
        try {
          const resp = await vm.$http.post("measurement/master/solo", param);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
      }
      if (vm.linearLoading > 0) {
        vm.linearLoading--;
      }
    },
    async addMasterMeasurements(item, bSave = false) {
      const vm = this;
      if (!bSave) {
        vm.loadingEMModal = true;
      }
      let payload = [];
      for (const itemEl of item) {
        const garmentTypeId = itemEl.garmentType
          ? itemEl.garmentType.id
          : itemEl.id
          ? itemEl.id
          : null;
        const manufactureId = itemEl.manufacturer
          ? itemEl.manufacturer.id
          : null;
        const customerId = parseInt(vm.$router.currentRoute.params.id);
        for (const formEl of itemEl.form) {
          const typeOF = typeof formEl.selected;
          let obj = { isReadonlyField: formEl.isReadonlyField };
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
            typeOF === "object" &&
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
            typeOF === "object" &&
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
            typeOF === "number" &&
            formEl.selected >= 0 &&
            !formEl.bookendType
          ) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF === "number" && !formEl.bookendType) {
            if (formEl.gtfsId) {
              obj["gtfsId"] = formEl.gtfsId;
            }
            obj["fieldId"] = formEl.id;
            obj["value"] = "";
          }
          if (typeOF !== "number" && formEl.selected && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = null;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF !== "number" && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = null;
            obj["value"] = "";
          }
          if (
            typeOF === "object" &&
            formEl.selected &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = null;
            let uploadedImage = await vm.handleImgUpload(formEl.selected);
            formEl["url"] = uploadedImage ? uploadedImage.imgUrl : "";
            obj["value"] = uploadedImage ? uploadedImage.imgUrl : "";
          } else if (
            typeOF === "object" &&
            formEl.inputType === "IMAGE" &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = null;
            obj["value"] = "";
          }
          if (
            typeOF === "number" &&
            formEl.selected >= 0 &&
            formEl.bookendType
          ) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = null;
            obj["value"] = formEl.selected.toString();
          } else if (typeOF === "number" && formEl.bookendType) {
            obj["gtfsId"] = formEl.gtfsId;
            obj["fieldId"] = null;
            obj["value"] = "";
          }
          if (
            formEl.inputType === "SINGLE_SELECT" &&
            (formEl.selected || formEl.selected === 0)
          ) {
            obj.value = formEl.options[formEl.selected].mfCode
              ? `${formEl.options[formEl.selected].value}->${
                  formEl.options[formEl.selected].mfCode
                }`
              : formEl.options[formEl.selected].value.toString();
          } else if (
            formEl.inputType === "MULTI_SELECT" &&
            formEl.selected &&
            formEl.selected.length
          ) {
            let value;
            let selectedItem = [];
            for (let i of formEl.selected) {
              if (formEl.options[i] && formEl.options[i].mfCode) {
                value = `${formEl.options[i].value}->${formEl.options[i].mfCode}`;
              } else {
                value = formEl.options[i] ? formEl.options[i].value : "";
              }
              selectedItem.push(value);
            }
            obj.value = selectedItem.toString();
          }
          if (Object.keys(obj).length) {
            const pair = {
              customerId: customerId,
              manufactureId: manufactureId ? manufactureId : null,
              garmentTypeId: garmentTypeId ? garmentTypeId : null,
            };
            payload.push({ ...pair, ...obj });
          }
          if (
            formEl.inputType === "IMAGE" &&
            formEl.name === "Photo 1 (Front)"
          ) {
            if (formEl.url) {
              this.setCustomerImage(formEl.url);
            } else {
              this.setCustomerImage(formEl.selected);
            }
          }
        }
      }
      if (payload && payload.length) {
        const param = {
          customerId: payload[0].customerId,
          update: [],
          create: [],
        };
        param.create = payload.filter(
          (el) => el.gtfsId == null && el.gtfsId === undefined
        );
        param.update = payload.filter((el) => el.gtfsId || el.gtfsId === "");
        try {
          const resp = await vm.$http.post("measurement/master", param);
          if (!bSave) {
            const obj = {
              message: "Measurements updated",
              color: "success",
            };
            vm.$root.openSnackbar(obj);
            vm.$emit("updateOngoingCustomer");
            vm.$refs.addMeasurementsModal.close();
            vm.loadingEMModal = false;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          vm.loadingEMModal = false;
        }
      } else {
        const obj = {
          message: "Form is empty",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.addMeasurementsModal.close();
        vm.loadingEMModal = false;
      }
    },

    //set customer avatar using measurement first image
    async setCustomerImage(imageUrl) {
      const vm = this;
      const options = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      vm.form.storeId = vm.storeId;
      vm.form.id = vm.ongoingCustomer.id;
      vm.form.firstName = vm.ongoingCustomer.firstName;
      vm.form.lastName = vm.ongoingCustomer.lastName;
      vm.form.profilePicUrl = imageUrl;

      try {
        const resp = await vm.$http.put(
          "/customers/" + vm.form.id,
          vm.form,
          options
        );
        this.updateCustomerToStore(resp);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }

      vm.$emit("updateOngoingCustomer");
    },
    async fetchMeasurementTemplates(param) {
      const vm = this;
      try {
        const resp = await this.$http.get(
          `/measurement-template/details/${vm.storeId}?manu=${param.id}`
        );
        vm.measurementTemplates = convertMeasurementTemplates(resp.data);
        // if (vm.garment.form.garmentType) {
        //   vm.measurementTemplates = vm.measurementTemplates.filter(
        //     (el) => el.garmentType.name === vm.garment.form.garmentType.name
        //   );
        // }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    updateChildFields({ list, item }) {
      this.childFields.forEach((gr) => {
        gr.form.forEach((el) => {
          const data = list.find((gtfs) => gtfs.id === el.gtfsId);
          if (!data || el === item) {
            return;
          }
          if (
            el.inputType === "NUMERIC" ||
            el.inputType === "NUMERIC_ALLOWANCE"
          ) {
            el.selected = data.value;
          }
        });
      });
      this.childFields = [...this.childFields];
    },
    async getCustomerProfiles() {
      const vm = this;
      try {
        const resp = await this.$http.get(
          `/measurement-profile/profile/${vm.id}`
        );
        vm.customerProfiles = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getDefaultProfileNames() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/measurement-profile/default/${vm.id}`
        );
        vm.defaultNames = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    isCustomProfile(manufacturer, garmentType) {
      const profileName = this.customerProfiles.find((el) => {
        return (
          el.manufacturer.id === manufacturer.id &&
          el.parentGarmentType.id === garmentType.id &&
          el.isActiveProfile
        );
      });
      return !!profileName;
    },
    getProfileNames(manufacturer, garmentType) {
      const profileNames = this.customerProfiles
        .filter((el) => {
          return (
            el.manufacturer.id === manufacturer.id &&
            el.parentGarmentType.id === garmentType.id &&
            el.isActiveProfile
          );
        })
        .map((el) => {
          return {
            manufacturerId: el.manufacturer.id,
            garmentTypeId: el.parentGarmentType.id,
            garmentId: el.garment.id,
            name: el.name,
            default: false,
          };
        });
      const defaultProfiles = this.defaultNames
        .filter((el) => {
          return (
            el.manufacturer.id === manufacturer.id &&
            el.parentGarmentType.id === garmentType.id
          );
        })
        .map((el) => {
          return {
            manufacturerId: el.manufacturer.id,
            garmentTypeId: el.parentGarmentType.id,
            garmentId: el.garment.id,
            name: `${el.name} (Default)`,
            default: true,
          };
        });
      const result = defaultProfiles.concat(profileNames);
      if (result.length === 0) {
        result.push({
          manufacturerId: manufacturer.id,
          garmentTypeId: garmentType.id,
          garmentId: null,
          name: "Default Profile",
          default: true,
        });
      }
      return result;
    },
    getCurrentProfile(index) {
      const profileNames = this.getProfileNames(
        this.items[index].manufacturer,
        this.items[index].parentGarmentType
      );
      if (profileNames[this.curProfiles[index]]) {
        return profileNames[this.curProfiles[index]];
      }
      return {
        manufacturerId: null,
        garmentTypeId: null,
        garmentId: null,
        name: "Select Profile",
        default: true,
      };
    },
    async getShowManuCode(manuIds) {
      const vm = this;
      if (!manuIds.length) {
        return;
      }
      try {
        const resp = await vm.$http.get(
          `garment/get-show-manu-code-batch/${vm.storeId}/${manuIds.join()}`
        );
        if (resp.data) {
          vm.manufacturerData = resp.data;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    checkUseFitProfileEnabledForManu(manufacturer) {
      const data = this.manufacturerData.find(
        (el) => el.manuId === manufacturer.id
      );
      return data && data.isUseFitProfiles;
    },
    handleClickRename(item) {
      this.garmentTypeId = item.parentGarmentType.id;
      this.manufacturerId = item.manufacturer.id;
      this.isDefault = !this.isCustomProfile(
        item.manufacturer,
        item.parentGarmentType
      );
      this.$nextTick(() => {
        this.$refs.renameModal.open(false);
      });
    },
  },
};
</script>

<style lang="scss" scoped></style>
