<template>
  <v-navigation-drawer
    v-model="isOpen"
    width="600"
    class="elevation-10"
    temporary
    right
    stateless
    app
  >
    <v-card flat height="100%" v-if="field" class="pa-0">
      <v-card flat class="pa-3 scrollable" style="height: calc(100vh - 76px)">
        <v-card-title class="headline pb-6">{{
          editing ? "Edit Field" : "Add New Field"
        }}</v-card-title>
        <v-card-text>
          <v-row>
            <v-col class="col-12 col-md-7"
              ><form autocomplete="off">
                <v-text-field
                  @keydown.enter.prevent
                  :autofocus="!field.name"
                  v-model="field.name"
                  label="Field Name"
                  color="primary"
                  hide-details
                  class="mb-7"
                ></v-text-field></form
            ></v-col>
            <!-- manufacturer code for field -->
            <v-col class="cols-12 cols-md-5"
              ><form autocomplete="off">
                <v-tooltip slot="append" bottom max-width="250" nudge-left="26">
                  <template v-slot:activator="{ on }">
                    <v-text-field
                      @keydown.enter.prevent
                      label="Manufacturer Code"
                      v-model="field.mfCode"
                      color="primary"
                      hide-details
                      class="mb-7"
                    >
                      <v-icon v-on="on" slot="append" color="grey"
                        >mdi-information-outline</v-icon
                      >
                    </v-text-field>
                  </template>
                  <span
                    >This is optional information that will be displayed under
                    the Field Name when reviewing, printing, or sending
                    orders.</span
                  >
                </v-tooltip>
              </form></v-col
            >
          </v-row>
          <v-select
            @change="resetDefaultOption(field.inputType)"
            v-model="field.inputType"
            :items="inputTypes"
            item-text="name"
            item-value="type"
            label="Field Type"
            hide-details
          ></v-select>

          <div class="d-flex mt-7" style="max-width: min-content">
            <v-switch
              v-if="isMeasurement !== 'inMeasurement'"
              class="ma-0"
              color="primary"
              :disabled="isMeasurement == 'inMeasurement'"
              v-model="field.required"
              label="Required"
            ></v-switch>
          </div>

          <!-- <v-divider class="ml-n9 w-100"></v-divider> -->

          <div class="mt-5" style="position: relative; height: 210px">
            <transition name="fade-up1" mode="in-out">
              <div
                v-if="
                  field.inputType === 'SINGLE_SELECT' ||
                    field.inputType === 'MULTI_SELECT'
                "
                style="position: absolute; width: 100%"
              >
                <v-card-title class="pl-0 pr-0 pt-0 pb-6"
                  >Manage Options</v-card-title
                >
                <div @keydown.enter="addOption">
                  <v-row>
                    <v-col class="col-12 col-md-7">
                      <form autocomplete="off">
                        <v-text-field
                          @keydown.enter.prevent
                          label="Add Option"
                          v-model="option.name"
                        ></v-text-field>
                      </form>
                    </v-col>
                    <!-- manufacturer code for option -->
                    <v-col class="col-12 col-md-5"
                      ><form autocomplete="off">
                        <v-tooltip
                          slot="append"
                          bottom
                          max-width="250"
                          nudge-left="26"
                        >
                          <template v-slot:activator="{ on }">
                            <v-text-field
                              @keydown.enter.prevent
                              label="Manufacturer Code"
                              v-model="option.mfCode"
                              hide-details
                            >
                              <v-icon v-on="on" slot="append" color="grey"
                                >mdi-information-outline</v-icon
                              >
                            </v-text-field>
                          </template>
                          <span
                            >This is optional information that will be displayed
                            under the selected option(s) when reviewing,
                            printing, or sending orders.</span
                          >
                        </v-tooltip>
                      </form></v-col
                    >
                  </v-row>
                  <v-btn
                    primary
                    color="primary"
                    class="py-5"
                    :disabled="!option.name"
                    @click="addOption"
                    >Add Option
                    <v-chip
                      v-if="$vuetify.breakpoint.mdAndUp"
                      class="keyboard-hint ml-3 white text"
                      :class="
                        !option.name
                          ? 'grey--text text--lighten-1'
                          : 'white--text'
                      "
                      small
                      label
                      >Enter
                    </v-chip>
                  </v-btn>
                </div>
              </div>
            </transition>
          </div>

          <transition name="fade-up2">
            <div
              v-if="
                field.inputType === 'SINGLE_SELECT' ||
                  field.inputType === 'MULTI_SELECT'
              "
            >
              <v-card outlined flat>
                <v-list
                  class="mh-100 oh-auto pt-0 pb-0"
                  style="overflow: visible"
                >
                  <v-list-item
                    v-if="field.options.length === 0"
                    disabled
                    class="option"
                    style="border-bottom: none"
                  >
                    <v-list-item-content>
                      <v-list-item-title
                        v-text="'Please add an option'"
                      ></v-list-item-title>
                    </v-list-item-content>
                  </v-list-item>

                  <draggable
                    :list="field.options"
                    animation="200"
                    :options="{ animation: 200, scroll: true }"
                    @start="drag = true"
                    @end="drag = false"
                    handle=".handle"
                    force-fallback="true"
                  >
                    <transition-group name="field" tag="div">
                      <template v-for="(opt, i) in field.options">
                        <v-list-item :key="i" class="option">
                          <v-list-item-icon>
                            <v-icon class="handle move" size="24"
                              >mdi-drag-horizontal-variant</v-icon
                            >
                          </v-list-item-icon>
                          <v-list-item-content>
                            <v-list-item-title style="margin-top: 1px">
                              <div>{{ opt.value }}</div>
                              <div
                                class="text-caption grey--text"
                                style="margin-top: 2px"
                              >
                                {{ opt.mfCode }}
                              </div>
                            </v-list-item-title>
                          </v-list-item-content>
                          <v-list-item-action class="mr-4">
                            <!-- <v-chip
                              @click="setDefaultOption(opt, field.inputType)"
                              label
                              outlined
                              :color="opt.defaultStatus ? 'success' : null"
                              >default
                            </v-chip> -->
                          </v-list-item-action>
                          <v-list-item-icon
                            class="field-buttons"
                            v-if="$vuetify.breakpoint.smAndUp"
                            style="min-width:114px;"
                            ><div v-if="!drag">
                              <v-btn
                                class="mr-2"
                                @click="editOption(opt)"
                                small
                                depressed
                                dark
                                color="primary"
                              >
                                <v-icon left size="16">mdi-pencil</v-icon>
                                Edit
                              </v-btn>
                              <v-btn
                                small
                                icon
                                @click="removeOption(i)"
                                class="ml-2"
                              >
                                <v-icon size="19" color="error">
                                  mdi-trash-can-outline
                                </v-icon>
                              </v-btn>
                            </div>
                          </v-list-item-icon>
                        </v-list-item>
                      </template>
                    </transition-group>
                  </draggable>
                  <!-- </v-list-item-group> -->
                </v-list>
              </v-card>
            </div>
          </transition>
        </v-card-text>
      </v-card>
      <v-sheet style="position: fixed; bottom: 0" class="w-100 py-2 px-7">
        <v-card-actions>
          <v-btn
            color="primary"
            large
            @click="save"
            :loading="loading"
            :disabled="!isValid || loading"
            >Save</v-btn
          >
          <v-btn text large @click="cancel" class="ml-3">Cancel</v-btn>
        </v-card-actions>
      </v-sheet>
    </v-card>
    <edit-option-modal
      activator="#edit-option-button"
      @optionUpdated="optionUpdated"
      ref="optionModal"
    ></edit-option-modal>
  </v-navigation-drawer>
</template>

<script lang="ts">
import EditOptionModal from "@/components/manage-fields/EditOptionModal.vue";
import draggable from "vuedraggable";
import { mapGetters } from "vuex";
import { log } from "logrocket";
export default {
  components: {
    draggable,
    EditOptionModal
  },
  props: {
    editField: Object,
    isMeasurement: String
  },
  data() {
    return {
      drag: false,
      isOpen: false,
      field: null,
      inputTypes: [
        {
          name: "Number",
          type: "NUMERIC"
        },
        {
          name: "Text",
          type: "ALPHA_NUM"
        },
        {
          name: "Single Select",
          type: "SINGLE_SELECT"
        },
        {
          name: "Multi Select",
          type: "MULTI_SELECT"
        },
        // {
        //   name: "Checkbox",
        //   type: "BOOLEAN"
        // },
        {
          name: "Text Area",
          type: "TEXT"
        }
      ],
      option: {
        name: "",
        mfCode: ""
      },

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
      this.isOpen = true;
    },
    addOption() {
      if (this.option.name === "") {
        return;
      }
      this.field.options.push({
        value: this.option.name,
        defaultStatus: false,
        mfCode: this.option.mfCode
      });
      this.option = {
        name: "",
        mfCode: ""
      };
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
            message: `${error.response.statusText}`,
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
            message: `${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.loading = false;
        }
      }
      this.isOpen = false;
      this.resetModal();
    },
    cancel() {
      this.isOpen = false;
      this.resetModal();
      this.field = null;
    },
    resetModal() {
      this.option = {};
      this.isOpen = false;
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

<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>
<style lang="scss" scoped>
nav::v-deep {
  will-change: auto;
  .v-navigation-drawer__append {
    z-index: 1 !important;
  }
}
// .add-option.v-btn--disabled {
//   opacity: 1;
// }
// @media only screen and (max-width: 960px) {
//   .v-dialog__content::v-deep .v-dialog {
//     min-height: 100vh !important;
//     min-width: 100% !important;
//   }
// }

.keyboard-hint::v-deep {
  cursor: pointer;
  background-color: rgba(255, 255, 255, 0.1) !important;
}

//transitions

.fade-up1-enter-active,
.fade-up1-leave-active,
.fade-up2-enter-active,
.fade-up2-leave-active {
  transition: all 0.7s ease;
}
.fade-up1-enter-active {
  transition-delay: 0s;
  position: absolute;
  width: 100%;
}
.fade-up2-enter-active {
  transition-delay: 0.3s;
  position: relative;
  width: 100%;
}
.fade-up1-enter,
.fade-up2-enter {
  opacity: 0;
  margin-top: 30px;
}
.fade-up1-enter-to,
.fade-up2-enter-to {
  opacity: 1;
  margin-top: 0;
}
.fade-up1-leave-to,
.fade-up2-leave-to {
  opacity: 0;
  margin-top: 20px;
}
</style>
