<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="700">
    <v-card>
      <v-card-title>Add Link</v-card-title>
      <v-card-text class="pt-0">
        <v-row>
          <v-col class="col-md-5">
            <v-text-field
              hide-details
              class="pb-3"
              v-model="linkName"
              placeholder="Link Name"
            ></v-text-field>
          </v-col>
          <v-col class="col-md-7">
            <v-radio-group
              v-model="option"
              dense
              hide-details
              class="mt-0 pt-0 d-flex"
              :column="false"
            >
              <div style="width: 50%">
                <v-radio :value="'measurements'" label="Measurements"></v-radio>
                <v-card-text class="pl-3 py-0 explainer"
                  >Link number values</v-card-text
                >
              </div>
              <div style="width: 50%">
                <v-radio :value="'options'" label="Options"></v-radio>
                <v-card-text class="pl-3 py-0 explainer"
                  >Link selectable options</v-card-text
                >
              </div>
            </v-radio-group>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-text>
        <v-btn
          color="primary"
          id="new-form"
          @click="$refs.addLinkedMeasurementsModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>
          Add {{ option == "options" ? "Option" : "Measurement" }}
        </v-btn>

        <v-data-table
          :headers="headers"
          :items="dataforTable"
          :loading="false"
          no-data-text="There are currently measurement fields. Click 'Add Measurement' to get started."
          :items-per-page="-1"
          hide-default-footer
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-btn small color="error" icon>
              <v-icon size="16">mdi-trash-can-outline</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateNote()"
          :loading="updatingNote"
        >
          Save
        </v-btn>
        <v-btn
          depressed
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";

export default {
  props: {
    activator: String,
  },
  data() {
    return {
      dialog: false,
      valid: false,
      updatingNote: false,
      fabricPO: null,
      fabricPOId: 0,
      note: "",
      amount: "",
      option: "measurements",
      dataforTable: [
        {
          name: "Balfour",
          garmentName: "Jacket",
          fieldName: "Sleeve",
        },
      ],
      headersForMeasurement: [
        { text: "Manufacturer", value: "name", width: "40%" },
        { text: "Garment", value: "garmentName", width: "30%" },
        { text: "Field Name", value: "fieldName", width: "30%" },
        { value: "action", sortable: false, align: "right", width: "50px" },
      ],
      headersForOption: [
        { text: "Manufacturer", value: "name", width: "40%" },
        { text: "Garment", value: "garmentName", width: "20%" },
        { text: "Field", value: "fieldName", width: "20%" },
        { text: "Option", value: "optionName", width: "20%" },
        { value: "action", sortable: false, align: "right", width: "50px" },
      ],
      linkName: "",
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    headers() {
      return this.option == "options"
        ? this.headersForOption
        : this.headersForMeasurement;
    },
  },
  methods: {
    open() {
      this.resetForm();
      this.dialog = true;
    },
    resetForm() {
      this.updatingNote = false;
      this.note = "";
      this.fabricPOId = 0;
      this.fabricPO = null;
    },
    async updateNote() {
      const vm = this;
      try {
        this.updatingNote = true;
        const resp = await vm.$http.put(
          `/fabric-po/update-note/${this.fabricPOId}`,
          {
            note: this.note,
          }
        );
        if (resp.data == "failed") {
          const obj = {
            message: "Cannot update note.",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          return;
        }
        const obj = {
          message: "Note updated!",
          color: "success",
        };
        vm.updatingNote = false;
        vm.$root.openSnackbar(obj);
        vm.dialog = false;
        this.fabricPO.note = resp.data;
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
