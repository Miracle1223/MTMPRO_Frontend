<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="1000"
    :fullscreen="$vuetify.breakpoint.mdAndDown"
  >
    <v-card>
      <v-card-title class="py-3">Add Option to Link</v-card-title>
      <v-divider></v-divider>
      <div>
        <v-row no-gutters>
          <v-col
            class="col-12 col-md-3 col-sm-3 custom-scroll"
            style="overflow-y: auto"
            :style="
              $vuetify.breakpoint.mdAndDown
                ? 'height: calc( 100vh - 121px)'
                : 'height: 506px;'
            "
          >
            <div class="pt-4 px-6" style="padding: 0 1px">
              <v-card-subtitle class="caps pa-0 pb-2"
                >Manufacturer</v-card-subtitle
              >
              <v-list dense class="select-list">
                <v-list-item-group v-model="curManuIndex">
                  <div v-for="manu in manufacturers" :key="manu.id">
                    <v-list-item
                      @click="handleClickManufacturer"
                      active-class="selected"
                    >
                      <v-list-item-content>
                        <v-list-item-title>
                          {{ manu.name }}
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list-item-group>
              </v-list>
            </div>
          </v-col>
          <v-divider vertical></v-divider>
          <v-col
            class="col-12 col-md-3 col-sm-3 d-flex"
            style="overflow-y: auto"
            :style="
              $vuetify.breakpoint.mdAndDown
                ? 'height: calc( 100vh - 121px)'
                : 'height: 506px;'
            "
          >
            <div class="pt-4 px-6" style="width: 100%">
              <v-card-subtitle class="caps pa-0 pb-2"
                >Garment Type</v-card-subtitle
              >
              <v-list
                dense
                class="select-list custom-scroll"
                v-if="!isNullish(curManuIndex)"
              >
                <v-list-item-group v-model="curGarmentTypeIndex">
                  <div v-for="form in curForms" :key="form.id">
                    <v-list-item
                      @click="handleClickManufacturer"
                      active-class="selected"
                    >
                      <v-list-item-content>
                        <v-list-item-title>
                          {{ form.garmentType.name }}
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list-item-group>
              </v-list>
            </div>
          </v-col>
          <v-col class="col-12 col-md-3 col-sm-3 d-flex">
            <div><v-divider vertical></v-divider></div>
            <div
              class="pt-4 px-6 custom-scroll"
              style="width: 100%; overflow-y: auto"
              :style="
                $vuetify.breakpoint.mdAndDown
                  ? 'height: calc( 100vh - 121px)'
                  : 'height: 506px;'
              "
            >
              <v-card-subtitle class="caps pa-0 pb-2">Field</v-card-subtitle>
              <v-list dense class="select-list custom-scroll">
                <v-list-item-group v-model="curFieldIndex">
                  <div v-for="field in curFields" :key="field.id">
                    <v-list-item
                      @click="handleClickManufacturer"
                      :disabled="fieldIds.includes(field.id)"
                      active-class="selected"
                    >
                      <v-list-item-content>
                        <v-list-item-title>
                          {{ field.name }}
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list-item-group>
              </v-list>
            </div>
          </v-col>
          <v-col class="col-12 col-md-3 col-sm-3 d-flex">
            <div><v-divider vertical></v-divider></div>
            <div
              class="pt-4 px-6 custom-scroll"
              style="width: 100%; overflow-y: auto"
              :style="
                $vuetify.breakpoint.mdAndDown
                  ? 'height: calc( 100vh - 121px)'
                  : 'height: 506px;'
              "
            >
              <v-card-subtitle class="caps pa-0 pb-2">Option</v-card-subtitle>
              <v-list dense class="select-list">
                <v-list-item-group v-model="curOptionIndex">
                  <div v-for="option in curOptions" :key="option.id">
                    <v-list-item
                      @click="handleClickManufacturer"
                      active-class="selected"
                    >
                      <v-list-item-content>
                        <v-list-item-title>
                          {{ option.value }}
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list-item-group>
              </v-list>
            </div>
          </v-col>
        </v-row>
      </div>
      <v-divider></v-divider>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="addOption"
          :disabled="isNullish(curFieldIndex)"
        >
          Add Option
        </v-btn>
        <v-btn depressed @click="dialog = false">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import { isNullish } from "@/utils/utils";

export default {
  props: {
    activator: String,
  },
  data() {
    return {
      dialog: false,
      curManuIndex: null,
      curGarmentTypeIndex: null,
      curFieldIndex: null,
      curOptionIndex: null,
      forms: [],
      postureFields: [],
      manufacturers: [],
      fields: [],
      fieldIds: [],
      search: "",
      isLoadingPosture: false,
    };
  },
  watch: {
    curGarmentTypeIndex(val) {
      this.search = "";
      this.curFieldIndex = null;
      this.fields = [];
      if (isNullish(val)) {
        return;
      }
      const curGarmentTypeId =
        this.curForms[this.curGarmentTypeIndex].garmentType.id;
      if (curGarmentTypeId === "posture") {
        this.fields = [...this.postureFields];
        return;
      }
      this.getFields();
    },
    curFieldIndex(val) {
      this.curOptionIndex = null;
    },
    curManuIndex(val) {
      this.curGarmentTypeIndex = null;
      if (this.curManuIndex >= 0) {
        this.isLoadingPosture = true;
        this.getPostureFields();
      }
    },
  },
  computed: {
    ...mapGetters(["storeId"]),
    curForms() {
      if (this.isNullish(this.curManuIndex)) {
        return [];
      }
      const curManu = this.manufacturers[this.curManuIndex];
      if (!curManu) {
        return [];
      }
      let formData = this.forms.filter((form) => {
        return form.manufacturer.id == curManu.id;
      });
      if (this.isLoadingPosture) {
        return [];
      }
      if (this.postureFields.length) {
        const topSection = {
          garmentType: {
            id: "posture",
            name: "Body Profile",
          },
        };
        return [topSection, ...formData];
      }
      return formData;
    },
    curFields() {
      if (!this.search) {
        return this.fields;
      }
      const regex = new RegExp(this.search, "i");
      return this.fields.filter((f) => f.name.search(regex) >= 0);
    },
    curOptions() {
      const curField = this.curFields[this.curFieldIndex];
      if (!curField) {
        return [];
      }
      return curField.options;
    },
  },
  methods: {
    isNullish,
    open(fieldIds) {
      this.dialog = true;
      this.fieldIds = fieldIds;
      this.init();
      this.getManufacturers();
      this.fetchForms();
    },
    init() {
      this.forms = [];
      this.manufacturers = [];
      this.fields = [];
      this.curManuIndex = null;
      this.curGarmentTypeIndex = null;
      this.curFieldIndex = null;
      this.curOptionIndex = null;
      this.search = "";
    },
    handleClickManufacturer() {},
    async fetchForms() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
        vm.forms = resp.data.filter((el) => el.garmentType);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getManufacturers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/manufacturers?storeId=${vm.storeId}`);
        const respShows = await vm.$http.get(
          `/manufacturers/show/${vm.storeId}`
        );
        resp.data.forEach((manu) => {
          const manuShow = respShows.data.find(
            (show) => show.manu.id == manu.id
          );
          if (manuShow) {
            manu.active = manuShow.isShow;
          } else {
            manu.active = true;
          }
        });
        vm.manufacturers = resp.data.filter((manu) => manu.active);
        vm.manufacturers.forEach((el) => {
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === vm.storeId) {
                el["showName"] = ele.displayName ? ele.displayName : null;
              }
            });
          } else {
            el["showName"] = el.name;
          }
          if (!el.showName) {
            el.showName = el.name;
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getPostureFields() {
      const vm = this;
      try {
        if (isNullish(vm.curManuIndex)) {
          return;
        }
        const curManuId = vm.manufacturers[vm.curManuIndex].id;
        const resp = await vm.$http.get(
          `/field?parentManufacturerId=${curManuId}&storeId=${vm.storeId}`
        );
        vm.postureFields = resp.data.filter(
          (f) =>
            f.type === "MEASUREMENT" &&
            f.inputType == "SINGLE_SELECT" &&
            !f.parentGarmentType
        );
        vm.postureFields.sort((a, b) => a.sortOrder - b.sortOrder);
        vm.isLoadingPosture = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getFields() {
      const vm = this;
      try {
        if (isNullish(vm.curManuIndex) || isNullish(vm.curGarmentTypeIndex)) {
          return;
        }
        const curManuId = vm.manufacturers[vm.curManuIndex].id;
        const curGarmentTypeId =
          vm.curForms[vm.curGarmentTypeIndex].garmentType.id;
        const resp = await vm.$http.get(
          `/field?parentGarmentTypeId=${curGarmentTypeId}&parentManufacturerId=${curManuId}&storeId=${vm.storeId}`
        );
        vm.fields = resp.data.filter(
          (f) =>
            f.type === "MEASUREMENT" &&
            f.inputType == "SINGLE_SELECT" &&
            f.parentGarmentType
        );
        vm.fields.sort((a, b) => a.sortOrder - b.sortOrder);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    addOption() {
      if (isNullish(this.curFieldIndex)) {
        return;
      }
      const curManu = this.manufacturers[this.curManuIndex];
      const curGarmentType = this.forms[this.curGarmentTypeIndex];
      const curField = this.curFields[this.curFieldIndex];
      const curOption = this.curOptions[this.curOptionIndex];
      if (!curManu || !curGarmentType || !curField || !curOption) {
        return;
      }
      this.$emit("add-option", {
        field: curField,
        option: curOption,
        manuName: curManu.name,
        garmentTypeName: curGarmentType.garmentType.name,
        fieldName: curField.name,
        optionName: curOption.value,
      });
      this.dialog = false;
    },
  },
};
</script>
<style scoped lang="scss">
.select-list::v-deep {
  .v-list-item {
    border-radius: 3px !important;
    &::before {
      border-radius: 3px !important;
    }
  }
  i {
    color: #bdbdbd;
  }
  .selected {
    background: $highlight-background-color !important;
    // border-left: 6px solid var(--v-primary-base);
    outline: thin solid var(--v-primary-base);

    &::before {
      background: transparent !important;
      opacity: 0 !important;
    }
    i {
      opacity: 0.8 !important;
      color: #000;
    }
  }
}
</style>
