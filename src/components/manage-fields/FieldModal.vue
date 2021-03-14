<template>
  <div>
    <v-dialog v-model="isVisible" persistent max-width="1100">
      <v-card
        height="100%"
        v-if="field"
        class="background"
        style="position:relative; "
        @keydown.enter="addOption"
      >
        <v-card-text>
          <v-row>
            <!-- left column -->
            <v-col class="col-12 col-md-6">
              <v-card>
                <v-card-title class="secondary white--text"
                  >{{ editing ? "Edit Field" : "New Field" }}
                </v-card-title>
                <v-card-text class="content-height pt-5">
                  <v-text-field
                    autocomplete="new-password"
                    autofocus
                    v-model="field.name"
                    label="Field Name"
                    color="primary"
                  ></v-text-field>
                  <v-select
                    @change="resetDefaultOption(field.inputType)"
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
                      autocomplete="new-password"
                      label="Option Name"
                      v-model="option"
                    ></v-text-field>
                    <v-btn
                      large
                      depressed
                      block
                      color="primary"
                      class="py-5 mt-4"
                      :disabled="option.length === 0"
                      @click="addOption"
                      >Add Option [enter]</v-btn
                    >
                  </template>
                </v-card-text>
              </v-card>
            </v-col>

            <!-- right col -->
            <v-col class="col-12 col-md-6">
              <v-card>
                <v-card-title class="secondary white--text rounded-t">
                  <span v-if="field.inputType === 'SINGLE_SELECT'"
                    >Single Select Options</span
                  >
                  <span v-else-if="field.inputType === 'MULTI_SELECT'"
                    >Manage Multi Select Options</span
                  >
                  <span v-else>Example</span>
                </v-card-title>
                <!-- Scrollabel v-card-text -->
                <v-card-text class="content-height scrollable pa-0">
                  <!-- <v-card outlined class="my-6 mx-2"> -->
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
                      <v-checkbox
                        disabled
                        color="primary"
                        class="pl-4"
                      ></v-checkbox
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
                      <!-- <v-list-item-group> -->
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
                        <v-list-item v-for="(opt, i) in field.options" :key="i">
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
                          <v-list-item-action class="mr-4">
                            <v-chip
                              @click="setDefaultOption(opt, field.inputType)"
                              label
                              outlined
                              :color="opt.defaultStatus ? 'success' : null"
                              >default
                            </v-chip>
                          </v-list-item-action>
                          <v-list-item-icon>
                            <v-btn
                              icon
                              id="edit-option-button"
                              class="mr-2"
                              @click="editOption(opt)"
                              ><v-icon size="22">mdi-pencil</v-icon>
                            </v-btn>
                            <v-btn icon @click="removeOption(i)">
                              <v-icon size="22">
                                mdi-delete
                              </v-icon></v-btn
                            >
                          </v-list-item-icon>
                        </v-list-item>
                      </draggable>
                      <!-- </v-list-item-group> -->
                    </v-list>
                  </template>
                  <!-- </v-card> -->
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="pt-0">
          <v-spacer></v-spacer>
          <v-btn class="px-12" text large @click="cancel">Cancel</v-btn>
          <v-btn
            class="px-12"
            color="primary"
            large
            depressed
            @click="save"
            :loading="loading"
            :disabled="!isValid || loading"
            >Save</v-btn
          >
        </v-card-actions>
      </v-card>
    </v-dialog>
    <edit-option-modal
      activator="#edit-option-button"
      @optionUpdated="optionUpdated"
      ref="optionModal"
    ></edit-option-modal>
  </div>
</template>

<script lang="ts">
import EditOptionModal from "@/components/manage-fields/EditOptionModal.vue";
import draggable from "vuedraggable";
import { mapGetters } from "vuex";
export default {
  components: {
    draggable,
    EditOptionModal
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
          name: "Text Area",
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
        value: this.option,
        defaultStatus: false
      });
      this.option = "";
    },
    editOption(param) {
      this.$refs.optionModal.open(param);
    },
    optionUpdated(option) {
      if (option.id) {
        this.field.options.forEach(ele => {
          if (ele.id === option.id) {
            ele.value = option.value;
          }
        });
      }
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
        if (vm.$route.name === "admin-settings") {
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
        if (vm.$route.name === "admin-settings") {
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
    },
    setDefaultOption(val, fieldtype) {
      this.field.options.forEach(opt => {
        if (opt.id && val.id && opt.id === val.id) {
          opt.defaultStatus = !val.defaultStatus;
        } else if (opt.value === val.value) {
          opt.defaultStatus = !val.defaultStatus;
        } else if (fieldtype === "SINGLE_SELECT") {
          opt.defaultStatus = false;
        }
      });
    },
    resetDefaultOption(fieldType) {
      if (fieldType === "SINGLE_SELECT" || fieldType === "MULTI_SELECT") {
        if (this.field.options && this.field.options.length) {
          this.field.options.forEach(opt => {
            opt.defaultStatus = false;
          });
        }
      }
    }
  },
  computed: {
    ...mapGetters({
      parentGarInfo: "parentGarInfo",
      storeId: "storeId"
    }),
    isValid() {
      return (
        this.field.name &&
        this.field.inputType &&
        (this.field.inputType === "SINGLE_SELECT" ||
        this.field.inputType === "MULTI_SELECT"
          ? this.field.options.length > 0
          : true)
      );
    }
  }
};
</script>

<style lang="scss" scoped src="../../scss/steppermodal.scss"></style>
<style lang="scss" scoped>
.content-height {
  height: 400px;
}
.add-option.v-btn--disabled {
  opacity: 1;
}
@media only screen and (max-width: 960px) {
  .v-dialog__content::v-deep .v-dialog {
    min-height: 100vh !important;
    min-width: 100% !important;
  }
}
</style>
