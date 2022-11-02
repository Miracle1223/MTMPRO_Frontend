<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="600">
    <v-card>
      <v-card-title class="title pb-3">Add Logic</v-card-title>
      <v-card-text class="pt-0">
        <v-row>
          <v-col class="col-12 col-md-6">
            <v-select
              class="text-capitalize"
              item-text="text"
              item-value="value"
              :items="visibleItems"
              v-model="isVisible"
            ></v-select>
          </v-col>
        </v-row>
        <v-row class="d-flex align-center mx-1">
          <div>Show this field if the following option</div>
          <v-select
            class="mx-2"
            item-text="text"
            item-value="value"
            :items="chosenItems"
            v-model="isChosen"
          ></v-select>
          <div>chosen</div>
        </v-row>
        <v-divider></v-divider>
        <v-row>
          <v-col class="col-12 col-md-6 col-sm-6 d-flex">
            <div><v-divider vertical></v-divider></div>
            <div
              class="pt-4 px-6 custom-scroll"
              style="width: 100%; overflow-y: auto"
              :style="
                $vuetify.breakpoint.mdAndDown
                  ? 'height: calc( 100vh - 121px)'
                  : 'height: 300px;'
              "
            >
              <v-card-subtitle class="caps pa-0 pb-2">Field</v-card-subtitle>
              <v-list dense class="select-list custom-scroll">
                <v-list-item-group v-model="curFieldIndex">
                  <div v-for="field in curFields" :key="field.id">
                    <v-list-item
                      @click="handleClickManufacturer"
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
          <div class="my-3"><v-divider vertical></v-divider></div>
          <v-col class="col-12 col-md-6 col-sm-6 d-flex">
            <div
              class="pt-4 px-6 custom-scroll"
              style="width: 100%; overflow-y: auto"
              :style="
                $vuetify.breakpoint.mdAndDown
                  ? 'height: calc( 100vh - 121px)'
                  : 'height: 300px;'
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
            <div><v-divider vertical></v-divider></div>
          </v-col>
        </v-row>
        <v-divider></v-divider>
        <div>
          <v-radio-group
            v-model="isAlwaysVisible"
            dense
            hide-details
            class="mt-3 pt-0"
          >
            <v-radio
              :value="true"
              label="Always show this field on the PDF order."
              class="font-weight-bold"
            ></v-radio>
            <v-radio
              :value="false"
              label="Hide or show this field on the PDF order depending on logic"
              class="font-weight-bold"
            ></v-radio>
          </v-radio-group>
        </div>
      </v-card-text>
      <v-card-actions class="pt-3">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateName()"
          :loading="updatingName"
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
import _ from "lodash";
import { formInputRules } from "@/utils/utils";

export default {
  props: {
    activator: String,
    saveFieldHandler: {
      type: Function,
      default: () => {},
    },
  },
  data() {
    return {
      dialog: false,
      valid: false,
      updatingName: false,
      name: "",
      rules: formInputRules,
      field: null,
      visibleItems: [
        { value: false, text: "Hide" },
        { value: true, text: "Show" },
      ],
      chosenItems: [
        { value: true, text: "is" },
        { value: false, text: "is not" },
      ],
      isVisible: false,
      isChosen: false,
      isAlwaysVisible: true,
      curFields: [],
      curOptions: [],
      curOptionIndex: -1,
      curFieldIndex: -1,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open(field) {
      this.resetForm();
      this.field = field;
      this.dialog = true;
    },
    resetForm() {
      this.field = null;
      this.valid = false;
      this.updatingName = false;
      this.name = "";
      this.$refs.form && this.$refs.form.reset();
    },
    async updateName() {
      const vm = this;
      try {
        if (!vm.$refs.form.validate()) {
          return;
        }
        vm.updatingName = true;
        await vm.saveFieldHandler(false, true);
        const template = {
          name: vm.name,
          storeId: vm.storeId,
          content: JSON.stringify(vm.field),
        };
        const resp = await vm.$http.post(`/field/template`, { template });
        if (resp.data == "failed") {
          const obj = {
            message: "Cannot update note.",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          return;
        }
        const obj = {
          message: "Template created.",
          color: "success",
        };
        vm.updatingName = false;
        vm.$root.openSnackbar(obj);
        vm.dialog = false;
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
<style scoped lang="scss">
.v-select {
  width: 100px;
  flex-grow: 0;
}
</style>
