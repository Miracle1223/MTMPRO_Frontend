<template>
  <v-col col="12" class="col-sm-12 col-md-6" style="margin: 0 auto">
    <!-- <div
      style="height: 100%; width: 50%; left: 0; position: absolute"
      @mouseup="hint.hideFieldHint = false"
      @mouseover="hint.hideFieldHint = false"
      @mouseout="hint.hideFieldHint = true"
    ></div> -->
    <!-- <v-card-title class="secondary white--text">
        My Form
      </v-card-title> -->
    <!-- <v-sheet class="mt-12 mb-4">
      <v-btn
        text
        color="primary"
        style=""
        id="newFieldDialog"
        @click="createNewField"
      >
        <v-icon class="mr-3">mdi-plus</v-icon>Add New Field</v-btn
      >
    </v-sheet> -->
    <v-card outlined class="mb-12">
      <v-list class="py-0">
        <!-- Top Design Bookened -->
        <template v-if="currentStep === 1 && fields.length !== 0">
          <v-list-item disabled data-tour-step="4">
            <v-list-item-icon>
              <v-icon disabled class="handle move" size="24"
                >mdi-drag-horizontal-variant</v-icon
              >
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title
                >Fabric Info (Fabric Image, Supplier, Collection, Fabric Number,
                Length)</v-list-item-title
              >
            </v-list-item-content>
          </v-list-item>
        </template>

        <!-- Top Bookened -->
        <template v-else-if="fields.length !== 0">
          <v-list-item disabled data-tour-step="4">
            <v-list-item-icon>
              <v-icon disabled class="handle move" size="24"
                >mdi-drag-horizontal-variant</v-icon
              >
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title
                >Basic Customer Dimentions (Height, Weight, Shoe
                Size)</v-list-item-title
              >
            </v-list-item-content>
          </v-list-item>
        </template>

        <!-- Empty State -->
        <v-list-item v-if="fields.length === 0" id="list">
          <v-list-item-content>
            <v-list-item-title
              >This form is blank. Click 'Add New Field' to begin building your
              form.</v-list-item-title
            >
          </v-list-item-content>
        </v-list-item>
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
                <!-- @mouseover="hideFieldHint = true"
								@mouseout="hideFieldHint = false" -->
                <v-list-item-icon
                  data-tour-step="7"
                  @mousedown="dragItem = true"
                  @mouseup="dragItem = false"
                  @mouseleave="dragItem = false"
                >
                  <v-icon class="handle move" size="24"
                    >mdi-drag-horizontal-variant</v-icon
                  >
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title>
                    {{ field.name }}
                    <span v-if="field.mfCode">({{ field.mfCode }}) </span>
                    <span class="caption d-block">{{
                      field.inputType | inputType
                    }}</span>
                  </v-list-item-title>
                </v-list-item-content>

                <v-list-item-icon
                  class="field-buttons"
                  v-if="$vuetify.breakpoint.smAndUp"
                >
                  <v-btn class="mr-2" @click="editField(field)" small depressed>
                    <v-icon left size="18">mdi-pencil</v-icon>
                    Edit
                  </v-btn>
                  <v-btn
                    icon
                    small
                    class="ml-2"
                    @click="
                      $refs.removeModal.open(), (fieldToBeRemoved = field)
                    "
                  >
                    <v-icon size="19" color="error">
                      mdi-trash-can-outline
                    </v-icon>
                  </v-btn>
                </v-list-item-icon>
                <!-- mobile buttons -->
                <v-list-item-icon
                  style="padding-top: 5px"
                  class="field-buttons"
                  v-else
                >
                  <v-btn
                    icon
                    id="edit-option-button"
                    class="mr-2"
                    @click="editField(field)"
                    ><v-icon size="22">mdi-pencil</v-icon>
                  </v-btn>
                  <v-btn
                    icon
                    @click="
                      $refs.removeModal.open(), (fieldToBeRemoved = field)
                    "
                  >
                    <v-icon size="22"> mdi-delete </v-icon></v-btn
                  >
                </v-list-item-icon>
              </v-list-item>

              <!-- Add Field Between -->
              <div
                class="add-field-target"
                @click="addFieldInbetween(field)"
                @mouseover="hoverAddField = field.id"
                @mouseleave="hoverAddField = false"
              ></div>
              <div class="add-field-show" v-if="!hideFieldHint && !dragItem">
                <v-icon
                  v-if="hoverAddField === field.id"
                  size="22"
                  color="primary"
                  @click="addFieldInbetween(field)"
                  >mdi-plus-circle</v-icon
                >
                <v-icon
                  v-else-if="!hideFieldHint"
                  color="grey lighten-2"
                  size="22"
                  >mdi-plus-circle</v-icon
                >
                <div class="divider" v-if="hoverAddField === field.id"></div>
              </div>
            </div>
          </transition-group>
        </draggable>

        <!--Bookend Footer-->
        <v-list-item disabled class="last-field" data-tour-step="5">
          <v-list-item-icon>
            <v-icon disabled class="handle move" size="24"
              >mdi-drag-horizontal-variant</v-icon
            >
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title
              >{{ currentStep === 1 ? "Design Photos" : "Customer Photos" }}
            </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>
      <v-overlay v-model="fieldModalOpened"></v-overlay>
      <field-modal
        ref="fieldModal"
        @fieldCreated="addField"
        @fieldUpdated="fieldUpdate"
        @resetHideField="resetHideField"
      >
      </field-modal>

      <remove-prompt-modal
        :isLoading="loadingRemove"
        @remove="removeField()"
        ref="removeModal"
      />
    </v-card>
  </v-col>
</template>

<script>
import FieldModal from "@/components/manage-fields/FieldModal.vue";
import RemovePromptModal from "@/components/store/RemovePromptModal";
import { inputTypeMap } from "@/utils/utils";
import draggable from "vuedraggable";
export default {
  components: {
    FieldModal,
    draggable,
    RemovePromptModal
  },
  props: {
    currentStep: Number,
    fields: {
      type: Array,
      default: () => []
    },
    newFieldObject: {
      type: Object,
      default: () => {}
    },
    hint: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      dragItem: false,
      hoverMenu: false,
      loadingRemove: false,
      fieldToBeRemoved: null,
      fieldModalOpened: false,
      hoverAddField: false,
      addFieldAfter: null,
      hideFieldHint: false
    };
  },
  methods: {
    editField(field) {
      this.$refs.fieldModal.open(field, true);
    },
    fieldUpdate(field) {
      const fields = [...this.fields];
      fields.forEach(el => {
        if (el.id == field.id) {
          el.name = field.name;
          el.inputType = field.inputType;
          el.options = field.options;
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
    }
    // resetHideField() {
    //   this.hint.hideFieldHint = false;
    // }
  },
  filters: {
    inputType(v) {
      return inputTypeMap[v];
    }
  },
  mounted() {
    const vm = this;
    // watch fieldmodal is open property to conditionally add an overlay, given that nav drawer inside of modal doesnt work properly
    this.$watch(
      () => {
        return vm.$refs.fieldModal.isOpen;
      },
      v => {
        vm.fieldModalOpened = v;
      }
    );
  }
};
</script>

<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>
<style scoped lang="scss">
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
  margin-top: -6px;

  .v-icon {
    // margin-left: -3px;
    margin-top: -18px;
  }
  .divider {
    width: calc(100% - 18px);
    margin-left: 18px;
    margin-top: -20px;
    height: 2px;
    background: var(--v-primary-base);
  }
}
</style>
