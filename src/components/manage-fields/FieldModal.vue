<template>
  <v-row justify="center">
    <v-dialog
      v-model="isVisible"
      persistent
      scrollable
      content-class="field-dialog-container"
      max-width="1100"
    >
      <v-card
        v-if="field"
        class="mh-100 oh-hidden grey lighten-4 px-3 pt-3 pb-1"
        style="position:relative; "
        @keydown.enter="addOption"
      >
        <!-- Center -->
        <div
          class="mh-100 oh-hidden center-container d-flex justify-space-around "
        >
          <div class="mh-100 oh-hidden d-flex flex-grow  opt-col">
            <v-card class="mh-100 oh-hidden ma-3 w-100">
              <v-card-title class="secondary white--text">{{
                editing ? "Edit Field" : "New Field"
              }}</v-card-title>
              <div class="oh-auto mh-100 pa-6">
                <v-text-field
                  autofocus
                  filled
                  v-model="field.name"
                  label="Field Name"
                  color="primary"
                ></v-text-field>
                <v-select
                  filled
                  v-model="field.inputType"
                  :items="inputTypes"
                  item-text="name"
                  item-value="type"
                  label="Field Type"
                ></v-select>
                <template
                  v-if="
                    field.inputType === 'SINGLE_SELECT' ||
                      field.inputType === 'MULTI_SELECT'
                  "
                >
                  <v-text-field
                    filled
                    label="Option Name"
                    v-model="option"
                  ></v-text-field>
                  <v-btn
                    large
                    outlined
                    color="secondary"
                    class="w-100 add-option"
                    :disabled="option.length === 0"
                    @click="addOption"
                    >Add Option [enter]</v-btn
                  >
                </template>
              </div>
            </v-card>
          </div>

          <div class="mh-100 oh-hidden w-100 d-flex opt-col">
            <v-card class="mh-100 oh-hidden ma-3 w-100">
              <v-card-title class="secondary white--text rounded-t"
                >Field Preview
                <span
                  v-if="
                    field.inputType === 'SINGLE_SELECT' ||
                      field.inputType === 'MULTI_SELECT'
                  "
                  style="margin-left: 6px"
                  >and Manage Options</span
                ></v-card-title
              >
              <v-card-text
                ><v-card outlined class="my-6 mx-2">
                  <v-text-field
                    outlined
                    v-if="field.inputType === 'NUMERIC'"
                    :label="field.name"
                    type="number"
                    class="pa-7"
                  ></v-text-field>
                  <v-text-field
                    outlined
                    v-else-if="field.inputType === 'ALPHA_NUM'"
                    :label="field.name"
                    class="pa-7"
                  ></v-text-field>
                  <v-textarea
                    outlined
                    v-else-if="field.inputType === 'TEXT'"
                    :label="field.name"
                    class="pa-7"
                  ></v-textarea>
                  <template v-else-if="field.inputType === 'BOOLEAN'">
                    <div class="d-flex pa-3 align-center">
                      <v-checkbox color="primary" class="pl-4"></v-checkbox
                      ><span>{{ field.name }}</span>
                    </div>
                  </template>
                  <template
                    v-else-if="
                      field.inputType === 'SINGLE_SELECT' ||
                        field.inputType === 'MULTI_SELECT'
                    "
                  >
                    <v-list class="mh-100 oh-auto px-0">
                      <div class="pt-3 pl-4 pb-2 text-subtitle-1">
                        {{ field.name }}
                      </div>
                      <v-list-item-group
                        :multiple="field.inputType === 'MULTI_SELECT'"
                      >
                        <v-list-item v-if="field.options.length === 0" disabled>
                          <v-list-item-content>
                            <v-list-item-title
                              v-text="'No Options'"
                            ></v-list-item-title>
                          </v-list-item-content>
                        </v-list-item>

                        <draggable
                          :list="field.options"
                          ghost-class="ghost"
                          :options="{ animation: 200, scroll: true }"
                          @start="drag = true"
                          @end="drag = false"
                          handle=".handle"
                          :forceFallback="true"
                        >
                          <v-list-item
                            v-for="(opt, i) in field.options"
                            :key="i"
                          >
                            <v-list-item-icon>
                              <v-icon class="handle move" size="24"
                                >mdi-drag-horizontal-variant</v-icon
                              >
                            </v-list-item-icon>
                            <v-list-item-content>
                              <v-list-item-title
                                v-text="opt.value"
                              ></v-list-item-title>
                            </v-list-item-content>
                            <v-list-item-icon>
                              <v-btn icon @click="removeOption(i)">
                                <v-icon>
                                  mdi-delete
                                </v-icon></v-btn
                              >
                            </v-list-item-icon>
                          </v-list-item>
                        </draggable>
                      </v-list-item-group>
                    </v-list>
                  </template>
                </v-card></v-card-text
              >
            </v-card>
          </div>
        </div>
        <!-- Bottom -->
        <div class="text-right px-3 mt-n1 mb-1 py-3">
          <v-btn class="px-12 mr-3" text @click="cancel">Cancel</v-btn>
          <v-btn
            class="px-12"
            color="secondary"
            @click="save"
            :loading="loading"
            :disabled="!isValid || loading"
            >Save</v-btn
          >
        </div>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script lang="ts">
import draggable from "vuedraggable";
import { mapGetters } from "vuex";
export default {
  components: {
    draggable
  },
  props: {
    editField: Object
  },
  data() {
    return {
      isVisible: false,
      field: null,
      inputTypes: [
        {
          name: "Single Select",
          type: "SINGLE_SELECT"
        },
        {
          name: "Multi Select",
          type: "MULTI_SELECT"
        },
        {
          name: "Measurement or Number",
          type: "NUMERIC"
        },
        {
          name: "Text",
          type: "ALPHA_NUM"
        },
        {
          name: "Checkbox",
          type: "BOOLEAN"
        },
        {
          name: "Large Text Area",
          type: "TEXT"
        }
      ],
      option: "",

      editing: false,

      loading: false
    };
  },
  methods: {
    open(field, isGlobalEdit) {
      if (field.id) {
        this.editing = true;
      }
      if (this.editing && !isGlobalEdit && field.isGlobal) {
        this.editingGlobal = true;
        field.globalFieldId === field.id;
        field.id = null;
      }
      this.field = Object.assign({}, field);
      this.isVisible = true;
    },
    addOption() {
      if (this.option === "") {
        return;
      }
      this.field.options.push({
        value: this.option
      });
      this.option = "";
    },
    removeOption(i) {
      this.field.options.splice(i, 1);
    },
    async save() {
      const vm = this;
      vm.loading = true;
      const options = {
        headers: {
          "Content-Type": "application/json"
        }
      };
      if (vm.editing) {
        vm.field.options = vm.field.options
          ? vm.field.options.map((o, i) => {
              o.displayOrder = i;
              return o;
            })
          : null;

        vm.field.parentGarmentTypeId = vm.field.parentGarmentType
          ? vm.field.parentGarmentType.id
          : null;
        if (vm.$route.name === "manage-forms") {
          vm.field.storeId = vm.storeId;
          vm.field.parentManufacturerId = vm.parentGarInfo.manufacturer.id;
        }
        try {
          const resp = await vm.$http.put(
            "/field/" + vm.field.id,
            vm.field,
            options
          );
          vm.$emit("fieldUpdated", resp.data);
          const obj = {
            message: "Field updated",
            color: "success"
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.loading = false;
        }
      } else {
        this.field.options = this.field.options.map((o, i) => {
          o.displayOrder = i;
          return o;
        });
        const role = vm.$auth.user[`${process.env.VUE_APP_AUDIENCE}/roles`][0];
        vm.field.globalStatus = true;
        if (vm.$route.name === "manage-forms") {
          vm.field.storeId = vm.storeId;
          vm.field.parentManufacturerId = vm.parentGarInfo.manufacturer.id;
          vm.field.globalStatus = false;
        }
        try {
          const resp = await vm.$http.post("/field", vm.field, options);
          const obj = {
            message: "Field created",
            color: "info"
          };
          vm.$root.openSnackbar(obj);
          vm.$emit("fieldCreated", resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.loading = false;
        }
      }
      this.isVisible = false;
      this.resetModal();
    },
    cancel() {
      this.isVisible = false;
      this.resetModal();
      this.field = null;
    },
    resetModal() {
      this.option = "";
      this.isVisible = false;

      this.editing = false;
    }
  },
  computed: {
    ...mapGetters({
      parentGarInfo: "parentGarInfo",
      storeId: "storeId"
    }),
    isValid() {
      return (
        this.field.inputType &&
        (this.field.inputType === "SINGLE_SELECT" ||
        this.field.inputType === "MULTI_SELECT"
          ? this.field.options.length > 0
          : true)
      );
    },
    theme() {
      return this.$vuetify.theme.themes.light;
    }
  }
};
</script>

<style lang="scss" scoped src="../../scss/steppermodal.scss"></style>
<style lang="scss" scoped>
.v-dialog__content::v-deep .v-dialog {
  // width: 60%;
  min-height: 530px;
  height: 75%;
  max-height: 90%;
}
.add-option.v-btn--disabled {
  opacity: 1;
}
</style>
