<template>
  <v-col col="12" class="col-xs-11 col-md-8 col-sm-10" style="margin: 0 auto">
    <div class="mt-6">
      <!-- v-if="$vuetify.breakpoint.smAndDown" -->
      <v-btn
        depressed
        class="primary--text mr-2"
        id="newFieldDialog"
        @click="createNewField"
        @mouseover="hideFieldHint = false"
        @mouseout="hideFieldHint = true"
      >
        <v-icon left color="primary">mdi-plus</v-icon>Add Field</v-btn
      >
      <v-btn text color="primary" @click="activePreviewMode">
        <v-icon size="19" left v-if="$vuetify.breakpoint.smAndUp"
          >mdi-view-dashboard</v-icon
        >Preview Design Details</v-btn
      >
    </div>
    <div
      style="height: 100%; width: 30%; left: 0; position: absolute"
      @mouseenter="highlightHint = true"
      @mouseleave="highlightHint = false"
    ></div>
    <v-card-text
      ><v-icon size="19" class="mr-2" style="margin-top: -3px" v-on="on"
        >mdi-information-outline</v-icon
      >
      This form automatically includes fabric information and design
      photos</v-card-text
    >

    <v-card outlined class="mt-5 mb-12">
      <!-- Empty State -->
      <v-card flat v-if="fields.length === 0">
        <v-card-text>
          <div class="mb-3">
            This form has not been created yet. Add a new field to get started.
          </div>

          <v-btn color="primary" @click="createNewField">Add New Field</v-btn>
        </v-card-text>
      </v-card>
      <v-list
        class="py-0"
        @mouseenter="highlightHint = false"
        v-if="fields.length !== 0"
      >
        <!-- Top Bookened -->

        <!-- <v-list-item>
          <v-list-item-icon>
            <v-icon color="grey lighten-1" size="22" style="margin-top: 1px"
              >mdi-drag-horizontal</v-icon
            >
          </v-list-item-icon>
          <v-fade-transition leave-absolute mode="in-out" :hide-on-leave="true">
            <v-list-item-content v-if="currentStep === 0">
              <v-list-item-title class="grey--text text--lighten-1"
                >Fabric Info Section
                <div class="d-inline ml-1">
                  <v-tooltip right max-width="300">
                    <template v-slot:activator="{ on }">
                      <v-icon color="grey" size="20" v-on="on">
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span
                      >This is an automated set of fields that will appear at
                      the top of the Design Details form. Fields include:
                      <ul>
                        <li>Fabric Source</li>
                        <li>Number</li>
                        <li>Description</li>
                        <li>Image</li>
                        <li>Length</li>
                      </ul>
                    </span>
                  </v-tooltip>
                </div></v-list-item-title
              >
            </v-list-item-content>
            <v-list-item-content v-else
              ><v-list-item-title class="grey--text text--lighten-1"
                >Height and Weight
                <div class="d-inline ml-1">
                  <v-tooltip right max-width="300">
                    <template v-slot:activator="{ on }">
                      <v-icon color="grey" size="20" v-on="on">
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span
                      >This is an automated set of fields that will appear at
                      the top of the Measurements form.
                    </span>
                  </v-tooltip>
                </div></v-list-item-title
              ></v-list-item-content
            >
          </v-fade-transition>
        </v-list-item> -->

        <!-- Add Field Between (top) -->
        <div
          v-if="fields.length !== 0"
          class="add-field-target"
          @mouseenter="
            hoverTopField = true;
            highlightHint = true;
          "
          @mouseleave="
            hoverTopField = false;
            highlightHint = false;
          "
          @click="createNewField"
        ></div>
        <div
          class="add-field-show"
          v-if="!hideFieldHint && !dragItem && fields.length !== 0"
        >
          <v-icon v-if="hoverTopField" size="23" color="primary"
            >mdi-plus-box</v-icon
          >
          <v-icon
            v-else-if="!hideFieldHint"
            :color="highlightHint ? 'grey lighten-1' : 'grey lighten-3'"
            size="23"
            >mdi-plus-box</v-icon
          >
          <div class="divider" v-if="hoverTopField"></div>
        </div>
        <draggable
          :list="fields"
          animation="200"
          :options="{ animation: 200, scroll: true }"
          @start="
            drag = true;
            hideFieldHint = true;
          "
          @end="
            drag = false;
            hideFieldHint = false;
          "
          handle=".handle"
          force-fallback="true"
          @change="updateDragSortOrder"
        >
          <transition-group name="field" tag="div">
            <!-- Form Fields -->
            <div v-for="field in fields" :key="field.id">
              <v-list-item>
                <v-list-item-icon
                  @mousedown="dragItem = true"
                  @mouseup="dragItem = false"
                  @mouseleave="dragItem = false"
                >
                  <v-icon class="handle move" size="20"
                    >mdi-drag-horizontal-variant</v-icon
                  >
                </v-list-item-icon>
                <v-list-item-content
                  :style="{ 'min-width: 190px': $vuetify.breakpoint.mdAndUp }"
                >
                  <v-card-text class="pa-0 black--text">
                    {{ field.name
                    }}<span v-if="field.required" style="margin-left: 1px"
                      >*</span
                    >
                    <span class="caption d-block" v-if="field.mfCode"
                      >{{ field.mfCode }}
                    </span>
                  </v-card-text>
                </v-list-item-content>
                <!-- field type chip -->
                <v-list-item-content v-if="$vuetify.breakpoint.smAndUp"
                  ><v-card-text class="pa-0" style="font-size: 0.82rem">
                    <div v-if="field.inputType == 'ALPHA_NUM'">
                      Text - Single Line
                    </div>
                    <div v-else-if="field.inputType == 'TEXT'">
                      Text - Multiple Lines
                    </div>
                    <div v-else-if="field.inputType == 'SINGLE_SELECT'">
                      Select - Single
                    </div>
                    <div v-else-if="field.inputType == 'MULTI_SELECT'">
                      Select - Multiple
                    </div>
                    <div v-else-if="field.inputType == 'NUMERIC'">Number</div>
                    <div v-else-if="field.inputType == 'BOOLEAN'">
                      BOOLEAN (Depreciated)
                    </div>
                  </v-card-text></v-list-item-content
                >

                <v-list-item-icon
                  class="field-buttons"
                  v-if="$vuetify.breakpoint.smAndUp"
                  style="min-width: 134px; margin-top: 7px"
                  ><div v-if="!dragItem">
                    <v-btn
                      class="mr-2 primary--text"
                      @click="editField(field)"
                      small
                      depressed
                    >
                      <v-icon left size="15">mdi-pencil</v-icon>
                      Edit Field
                    </v-btn>
                    <v-btn
                      icon
                      small
                      @click="
                        $refs.removeModal.open(), (fieldToBeRemoved = field)
                      "
                    >
                      <v-icon size="16" color="error">
                        mdi-trash-can-outline
                      </v-icon>
                    </v-btn>
                  </div>
                </v-list-item-icon>
                <!-- mobile buttons -->
                <v-list-item-icon v-else-if="$vuetify.breakpoint.xs">
                  <v-btn
                    icon
                    small
                    id="edit-option-button"
                    class="mr-4"
                    @click="editField(field)"
                    ><v-icon size="20">mdi-pencil</v-icon>
                  </v-btn>
                  <v-btn
                    icon
                    small
                    @click="
                      $refs.removeModal.open(), (fieldToBeRemoved = field)
                    "
                  >
                    <v-icon size="16" color="error">
                      mdi-trash-can-outline
                    </v-icon></v-btn
                  >
                </v-list-item-icon>
              </v-list-item>

              <!-- Add Field Between -->
              <div
                class="add-field-target"
                @click="addFieldInbetween(field)"
                @mouseover="
                  hoverAddField = field.id;
                  highlightHint = true;
                "
                @mouseleave="
                  hoverAddField = false;
                  highlightHint = false;
                "
              ></div>
              <div class="add-field-show" v-if="!hideFieldHint && !dragItem">
                <v-icon
                  v-if="hoverAddField === field.id"
                  size="23"
                  color="primary"
                  @click="addFieldInbetween(field)"
                  >mdi-plus-box</v-icon
                >
                <v-icon
                  v-else-if="!hideFieldHint"
                  :color="highlightHint ? 'grey lighten-1' : 'grey lighten-3'"
                  size="23"
                  >mdi-plus-box</v-icon
                >
                <div class="divider" v-if="hoverAddField === field.id"></div>
              </div>
            </div>
          </transition-group>
        </draggable>

        <!--Bookend Footer-->
        <v-list-item class="last-field">
          <v-list-item-icon>
            <v-icon color="grey lighten-1" size="24" style="margin-top: 1px"
              >mdi-drag-horizontal-variant</v-icon
            >
          </v-list-item-icon>
          <v-fade-transition>
            <v-list-item-content v-if="currentStep === 0">
              <v-list-item-title class="grey--text text--lighten-1"
                >Design Photos (4)
                <div class="d-inline ml-1">
                  <v-tooltip right max-width="300">
                    <template v-slot:activator="{ on }">
                      <v-icon color="grey" size="20" v-on="on">
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span
                      >This is an automated set of fields that will appear at
                      the bottom of the Design Details form. This section
                      includes spaces for up to 4 photographs.</span
                    >
                  </v-tooltip>
                </div></v-list-item-title
              >
            </v-list-item-content>
            <v-list-item-content v-else
              ><v-list-item-title class="grey--text text--lighten-1"
                >Customer Photos (4)
                <div class="d-inline ml-1">
                  <v-tooltip right max-width="300">
                    <template v-slot:activator="{ on }">
                      <v-icon color="grey" size="20" v-on="on">
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span
                      >This is an automated set of fields that will appear at
                      the bottom of the Measurements form. This section includes
                      spaces for up to 4 photographs.</span
                    >
                  </v-tooltip>
                </div></v-list-item-title
              ></v-list-item-content
            >
          </v-fade-transition>
        </v-list-item>
      </v-list>
      <v-overlay v-model="fieldModalOpened"></v-overlay>
      <field-modal
        ref="fieldModal"
        @fieldCreated="addField"
        @fieldUpdated="fieldUpdate"
      >
      </field-modal>

      <dialog-delete-item
        :isLoading="loadingRemove"
        @remove="removeField()"
        ref="removeModal"
      />
    </v-card>
  </v-col>
</template>

<script>
import FieldModal from "@/components/form-builder/DialogEditField.vue";
import DialogDeleteItem from "@/components/store/DialogDeleteItem";
import { inputTypeMap } from "@/utils/utils";
import draggable from "vuedraggable";
export default {
  components: {
    FieldModal,
    draggable,
    DialogDeleteItem,
  },
  props: {
    currentStep: Number,
    fields: {
      type: Array,
      default: () => [],
    },
    newFieldObject: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      drag: false,
      highlightHint: false,
      dragItem: false,
      hoverMenu: false,
      loadingRemove: false,
      fieldToBeRemoved: null,
      fieldModalOpened: false,
      hoverAddField: false,
      addFieldAfter: null,
      hideFieldHint: false,
      hoverTopField: false,
    };
  },
  methods: {
    editField(field) {
      this.$refs.fieldModal.open(field, true);
    },
    fieldUpdate(field) {
      const fields = [...this.fields];
      fields.forEach((el) => {
        if (el.id == field.id) {
          el.name = field.name;
          el.inputType = field.inputType;
          el.options = field.options;
          el.mfCode = field.mfCode;
          el.required = field.required;
        }
      });
    },
    addField(field) {
      if (this.$auth.isGlobalAdmin) {
        this.$set(field, "createdBy", "mtmproGlobalAdmin");
      } else if (this.$auth.isStoreAdmin) {
        this.$set(field, "createdBy", "mtmproStoreAdmin");
      } else {
        this.$set(field, "createdBy", "mtmproStoreUser");
      }
      if (this.addFieldAfter) {
        this.fields.splice(this.addFieldAfter.sortOrder, 0, field);
      } else {
        this.fields.unshift(field);
      }
      this.$emit("updateSortOrder", field);
      this.addFieldAfter = null;
    },
    removeField() {
      // when clicked remove --removeModal
      this.loadingRemove = true;
      const field = this.fieldToBeRemoved;
      this.$emit("deletefield", field);
      this.fieldToBeRemoved = null;
    },
    resetRemovePrompt() {
      // being called via parent ( ManageTemplate.vue )
      this.loadingRemove = false;
      this.$refs.removeModal.cancel();
    },
    createNewField() {
      const field = { ...this.newFieldObject };
      field.options = [...field.options];
      this.$refs.fieldModal.open(field);
    },
    addFieldInbetween(val) {
      this.addFieldAfter = val;
      const field = { ...this.newFieldObject };
      field.options = [...field.options];
      field["sortOrder"] = val.sortOrder + 1;
      this.$refs.fieldModal.open(field);
    },
    updateDragSortOrder() {
      this.fields.forEach((el, index) => {
        el.sortOrder = index + 1;
      });
    },
    // resetHideField() {
    //   this.hint.hideFieldHint = false;
    // }
  },
  filters: {
    inputType(v) {
      return inputTypeMap[v];
    },
  },
  mounted() {
    const vm = this;
    // watch fieldmodal is open property to conditionally add an overlay, given that nav drawer inside of modal doesnt work properly
    this.$watch(
      () => {
        return vm.$refs.fieldModal.isOpen;
      },
      (v) => {
        vm.fieldModalOpened = v;
      }
    );
  },
};
</script>

<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>
<style scoped lang="scss">
.v-list-item__title::v-deep {
  font-size: 0.875rem;
}
.add-field-target {
  // background: rgba(0, 0, 0, 0.5);
  height: 32px;
  width: 34px;
  position: absolute;
  margin: -14px 0 0 -35px;
  cursor: pointer;
  z-index: 3;
}
.add-field-show {
  position: absolute;
  width: -webkit-fill-available;
  padding: 0;
  z-index: 2;
  margin-left: -32px;
  margin-top: -10px;

  .v-icon {
    // margin-left: -3px;
    margin-top: -18px;
  }
  .divider {
    width: calc(100% - 18px);
    margin-left: 18px;
    margin-top: -22px;
    height: 2px;
    background: var(--v-primary-base);
  }
}
</style>
