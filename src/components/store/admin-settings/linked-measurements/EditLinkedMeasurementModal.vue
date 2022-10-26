<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="700"
    scrollable
  >
    <v-card>
      <v-card-title class="title">Edit Linked Measurements</v-card-title>
      <v-card-text class="pt-3 pb-0 scrollable custom-scroll">
        <v-row>
          <v-col class="col-md-5 col-sm-5 col-xs-12 col-12">
            <v-form
              ref="form"
              autocomplete="off"
              v-model="valid"
              lazy-validation
            >
              <v-text-field
                label="Link Name"
                v-model="linkName"
                @keydown.enter.prevent
                :rules="[rules.required]"
                required
                outlined
                class="pr-3"
              ></v-text-field>
            </v-form>
          </v-col>
          <v-col class="col-md-7 col-sm-7 col-xs-12 col-12">
            <v-radio-group
              v-model="option"
              dense
              hide-details
              class="mt-0 pt-0 d-flex"
              :column="false"
            >
              <div style="width: 50%">
                <v-radio
                  :value="'measurements'"
                  label="Measurements"
                  class="font-weight-bold"
                ></v-radio>
                <v-card-text class="pl-8 pr-0 py-0 explainer"
                  >Link number values</v-card-text
                >
              </div>
              <div style="width: 50%">
                <v-radio
                  :value="'options'"
                  label="Options"
                  class="font-weight-bold"
                ></v-radio>
                <v-card-text class="pl-8 pr-0 py-0 explainer"
                  >Link selectable options</v-card-text
                >
              </div>
            </v-radio-group>
          </v-col>
        </v-row>
        <v-btn
          color="primary"
          id="new-form"
          @click="openAddModal"
          :block="$vuetify.breakpoint.xs"
          class="my-3"
          depressed
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>
          Add {{ option == "options" ? "Option" : "Measurement" }}
        </v-btn>

        <v-data-table
          :headers="headers"
          :items="dataforTable"
          :loading="false"
          no-data-text="There are currently no measurements added to this link. Click 'Add Measurement' to get started."
          :items-per-page="-1"
          hide-default-footer
          style="min-height: 150px"
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-btn small color="error" icon @click="removeItem(item)">
              <v-icon size="16">mdi-trash-can-outline</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="saveLinkedMeasurement"
          :loading="saving"
        >
          Save
        </v-btn>
        <v-btn depressed @click="dialog = false">Cancel</v-btn>
      </v-card-actions>
    </v-card>
    <add-measurement-to-link-modal
      ref="addMeasurementToLinkModal"
      @add-measurement="addMeasurement"
    ></add-measurement-to-link-modal>
    <add-option-to-link-modal
      ref="addOptionToLinkModal"
      @add-option="addOption"
    ></add-option-to-link-modal>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import AddMeasurementToLinkModal from "@/components/store/admin-settings/linked-measurements/AddMeasurementToLinkModal.vue";
import AddOptionToLinkModal from "@/components/store/admin-settings/linked-measurements/AddOptionToLinkModal.vue";
import { formInputRules } from "@/utils/utils";

export default {
  components: {
    AddMeasurementToLinkModal,
    AddOptionToLinkModal,
  },
  props: {
    activator: String,
  },
  data() {
    return {
      dialog: false,
      valid: true,
      saving: false,
      option: "measurements",
      headersForMeasurement: [
        { text: "Manufacturer", value: "manuName", width: "40%" },
        { text: "Garment", value: "garmentTypeName", width: "30%" },
        { text: "Field Name", value: "fieldName", width: "30%" },
        { value: "action", sortable: false, align: "right", width: "50px" },
      ],
      headersForOption: [
        { text: "Manufacturer", value: "manuName", width: "40%" },
        { text: "Garment", value: "garmentTypeName", width: "20%" },
        { text: "Field", value: "fieldName", width: "20%" },
        { text: "Option", value: "optionName", width: "20%" },
        { value: "action", sortable: false, align: "right", width: "50px" },
      ],
      linkName: "",
      curItem: null,
      dataForMeasurement: [],
      dataForOption: [],
      rules: formInputRules,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    headers() {
      return this.option == "options"
        ? this.headersForOption
        : this.headersForMeasurement;
    },
    dataforTable() {
      return this.option == "options"
        ? this.dataForOption
        : this.dataForMeasurement;
    },
  },
  watch: {
    dialog(v) {
      if (!v) {
        this.$refs.form && this.$refs.form.reset();
      }
    },
  },
  methods: {
    open(item) {
      this.dialog = true;
      this.init(item);
    },
    init(item) {
      this.curItem = item;
      this.option = item.type;
      this.linkName = item.name;
      this.valid = true;
      this.saving = false;
      this.dataForMeasurement = [];
      this.dataForOption = [];
      if (item.type == "options") {
        this.dataForOption = this.getDataFromFields(item.fields);
      } else {
        this.dataForMeasurement = this.getDataFromFields(item.fields);
      }
    },
    getDataFromFields(fields) {
      return fields.map((item) => {
        const field = item.field;
        if (!field) {
          return {};
        }

        const manu = field.parentManufacturer;
        let manuName = manu.name;
        // if (manu.displayName && manu.displayName.length) {
        //   manu.displayName.forEach((ele) => {
        //     if (ele.storeId === this.storeId) {
        //       if (ele.displayName) {
        //         manuName = ele.displayName;
        //       }
        //     }
        //   });
        // }
        let data = {
          id: item.id,
          field,
          option: item.fieldOption,
          manuName,
          garmentTypeName: field.parentGarmentType.name,
          fieldName: field.name,
          optionName: "",
        };
        if (this.option == "options" && item.fieldOption) {
          data.optionName = item.fieldOption.value;
        }
        return data;
      });
    },
    openAddModal() {
      if (this.option == "options") {
        this.$refs.addOptionToLinkModal.open();
      } else {
        this.$refs.addMeasurementToLinkModal.open();
      }
    },
    addMeasurement(item) {
      this.dataForMeasurement.push(item);
    },
    addOption(item) {
      this.dataForOption.push(item);
    },
    removeItem(item) {
      const index = this.dataforTable.indexOf(item);
      if (index >= 0) {
        this.dataforTable.splice(index, 1);
      }
    },
    async saveLinkedMeasurement() {
      const vm = this;
      try {
        if (!vm.$refs.form.validate()) {
          return;
        }
        if (!vm.dataforTable.length || !vm.linkName) {
          return;
        }
        const payload = {
          name: vm.linkName,
          type: vm.option,
          storeId: vm.storeId,
          fieldIds: [],
          optionIds: [],
        };
        payload.fieldIds = vm.dataforTable.map((item) => item.field.id);
        if (vm.option == "options") {
          payload.optionIds = vm.dataforTable.map(
            (item) => item.option && item.option.id
          );
        }
        vm.saving = true;
        await vm.$http.put(`/linked-measurement/${vm.curItem.id}`, {
          payload,
        });
        vm.saving = false;
        const obj = {
          message: "Successfully updated",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.dialog = false;
        vm.$emit("updated");
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
};
</script>
<style scoped lang="scss"></style>
