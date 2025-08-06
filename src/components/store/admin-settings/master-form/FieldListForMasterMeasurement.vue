<template>
  <v-col col="12" class="col-xs-11 col-md-8 col-sm-10" style="margin: 0 auto">
    <!-- highlight hint div -->
    <div
      class="highlight-hint"
      @mouseenter="highlightHint = true"
      @mouseleave="highlightHint = false"
    ></div>

    <!-- Preview Scroll button -->
    <div
      class="preview-sticky"
      v-if="
        $vuetify.breakpoint.smAndUp &&
        (topFields.length !== 0 || fields.length !== 0)
      "
    >
      <div class="relative">
        <div class="preview-btn-position">
          <v-card outlined>
            <v-btn height="70" class="preview-" text @click="activePreviewMode">
              <v-icon size="22" class="mb-1">mdi-eye</v-icon>
              Preview Form
            </v-btn>
          </v-card>
          <v-card v-if="isAnyDraft" outlined class="mt-2">
            <v-btn height="70" class="w-100 preview-" text @click="publishAll">
              <v-icon size="22" color="draft" class="mb-1">
                mdi-file-upload-outline
              </v-icon>
              Publish All
            </v-btn>
          </v-card>
        </div>
      </div>
    </div>

    <!-- mobile add button -->
    <div>
      <v-btn
        v-if="$vuetify.breakpoint.xsOnly"
        outlined
        color="primary"
        id="newFieldDialog"
        @click="createNewField()"
        @mouseover="hideFieldHint = false"
        @mouseout="hideFieldHint = true"
      >
        <v-icon left size="16">mdi-plus</v-icon>
        Add Field
      </v-btn>
    </div>

    <!-- Form Notice -->
    <!-- <v-card-text class="py-0 pl-1 mt-8 d-flex align-start">
      <v-icon size="18" class="mr-2 mt-1">mdi-information-outline</v-icon>
      <div>
        This part of the form contains measurements that are specific to the
        customer. Height and weight fields can be managed in the manufacturer
        order form settings.
      </div></v-card-text
    > -->
    <!-- Add field from another form btn -->
    <div class="text-right mt-2 mb-n2">
      <v-btn
        depressed
        @click="$refs.addMeasurementFieldModal.open(false)"
        :block="$vuetify.breakpoint.xs"
        v-if="!isGarmentTypePage"
      >
        <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
          mdi-content-duplicate
        </v-icon>
        Copy fields from another form
      </v-btn>
    </div>
    <v-card
      outlined
      class="mt-7 mb-12"
      :style="hideFieldHint ? 'overflow: hidden' : ''"
    >
      <!-- Empty State -->
      <v-card flat v-if="fields.length === 0">
        <v-card-text>
          <div class="mb-4">
            This measurement form is empty. Add a field to get started.
          </div>
          <v-btn outlined color="primary" @click="createNewField()">
            <v-icon left size="16">mdi-plus</v-icon>
            Add Field
          </v-btn>
        </v-card-text>
      </v-card>
      <v-list
        class="py-0 field-list"
        @mouseenter="highlightHint = false"
        v-if="fields.length !== 0"
        :class="{ 'hide-last-border': drag }"
      >
        <!-- Add Field Between (top) -->
        <div
          v-if="fields.length !== 0"
          class="add-field-target"
          @mouseenter="
            hoverTopField1 = true;
            highlightHint = true;
          "
          @mouseleave="
            hoverTopField1 = false;
            highlightHint = false;
          "
          @click="createNewField()"
        ></div>
        <div
          class="add-field-show"
          v-show="!hideFieldHint && !dragItem && fields.length !== 0"
        >
          <v-icon
            :color="
              !highlightHint
                ? 'grey lighten-3'
                : highlightHint && hoverTopField1
                ? 'primary darken-1'
                : 'grey lighten-1'
            "
            size="21"
            class="hover-icon"
          >
            mdi-plus-box
          </v-icon>
          <v-fade-transition>
            <div v-show="hoverTopField1" class="divider"></div>
          </v-fade-transition>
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
          <!-- <transition-group name="field" tag="div"> -->
          <!-- Form Fields -->
          <div v-for="field in fields" :key="field.id" class="field">
            <!-- Field Item -->
            <v-list-item class="form-item">
              <v-list-item-icon
                :class="{ 'hover-toggle': !isIos && !isMobile }"
                @mousedown="dragItem = true"
                @mouseup="dragItem = false"
                @mouseleave="dragItem = false"
              >
                <v-icon class="handle move" size="22" color="grey">
                  mdi-drag-vertical
                </v-icon>
              </v-list-item-icon>
              <v-list-item-content
                :style="{ 'min-width: 190px': $vuetify.breakpoint.mdAndUp }"
              >
                <div class="d-flex flex-row">
                  <v-menu
                    bottom
                    offset-y
                    open-delay="300"
                    transition="slide-y-transition"
                    max-width="728"
                    open-on-hover
                  >
                    <template v-slot:activator="{ on, attrs }">
                      <v-chip
                        small
                        label
                        color="grey lighten-4"
                        v-on="on"
                        v-bind="attrs"
                        v-show="field.logic && isLogicField"
                        class=""
                        :class="['align-self-center logic-chip']"
                      >
                        <v-icon size="17" v-on="on" color="grey lighten-1">
                          mdi-tournament
                        </v-icon>
                      </v-chip>
                    </template>
                    <v-card>
                      <v-card-text>
                        <LogicDescription :logicObj="logicObj(field)" />
                      </v-card-text>
                    </v-card>
                  </v-menu>
                  <v-list-item-title class="grey--text text--darken-3">
                    <div :class="field.mfCode ? 'mt-1' : ''">
                      <span
                        :class="{
                          'font-weight-bold': field.inputType == 'SECTION',
                        }"
                      >
                        {{ field.name }}
                      </span>
                      <span
                        v-if="field.required"
                        style="margin-left: -1px"
                        class="error--text"
                      >
                        *
                      </span>
                      <span
                        v-if="clonedField && field.name === clonedField.name"
                      >
                        (cloned)
                      </span>
                      <ItemListChip
                        v-if="field.status === 'draft'"
                        name="Draft"
                        color="draft"
                        class="ml-1"
                      />
                      <ItemListChip
                        v-if="
                          field.options &&
                          field.options.some(
                            (option) => option.status === 'draftItem'
                          )
                        "
                        name="Draft Items"
                        color="draft"
                        class="ml-1"
                      />
                    </div>
                    <div
                      class="caption text-capitalize"
                      style="margin-top: -2px"
                      v-if="
                        field.inputType === 'NUMERIC' &&
                        field.measurementType &&
                        field.measurementType !== 'Other'
                      "
                    >
                      {{ field.measurementType }}
                    </div>
                    <div
                      class="caption"
                      style="margin-top: -2px"
                      v-else-if="field.inputType === 'NUMERIC_ALLOWANCE'"
                    >
                      Skin + Allowance
                    </div>
                    <div
                      class="caption"
                      style="margin-top: -2px"
                      v-if="field.mfCode"
                    >
                      {{ field.mfCode }}
                    </div>
                  </v-list-item-title>
                </div>
              </v-list-item-content>
              <!-- field type -->
              <v-list-item-content
                v-if="$vuetify.breakpoint.smAndUp && !drag && !dragItem"
              >
                <v-list-item-title class="grey--text">
                  <div v-if="field.inputType == 'ALPHA_NUM'">Text</div>
                  <div v-else-if="field.inputType == 'TEXT'">
                    Formatted Notes
                  </div>
                  <div v-else-if="field.inputType == 'SINGLE_SELECT'">
                    Select One
                  </div>
                  <div v-else-if="field.inputType == 'MULTI_SELECT'">
                    Select Many
                  </div>
                  <div v-else-if="field.inputType == 'NUMERIC'">
                    Measurement
                  </div>
                  <div v-else-if="field.inputType == 'BOOLEAN'">Checkbox</div>
                  <div v-else-if="field.inputType == 'SECTION'">
                    Section Header
                  </div>
                  <div v-else-if="field.inputType == 'NUMERIC_ALLOWANCE'">
                    Measurement + Allowance
                  </div>
                  <div v-else-if="field.inputType == 'TRY_ON_ADJUSTMENT'">
                    Try-on ± Adjustment
                  </div>
                  <div v-else-if="field.inputType == 'FIXED_VALUE'">
                    Fixed Value
                  </div>
                  <div v-else-if="field.inputType == 'ALTERATION_TYPE'">
                    Alteration
                  </div>
                </v-list-item-title>
              </v-list-item-content>
              <v-list-item-icon
                class="field-buttons"
                :class="{ 'hover-toggle': !isIos && !isMobile }"
                v-if="$vuetify.breakpoint.smAndUp"
              >
                <div v-if="!drag && !dragItem">
                  <v-btn class="mr-2" @click="editField(field)" small>
                    <v-icon left size="14">mdi-pencil</v-icon>
                    Edit
                  </v-btn>
                  <v-btn class="mr-2" @click="copyField(field)" small>
                    <v-icon left size="14">mdi-content-copy</v-icon>
                    Clone
                  </v-btn>
                  <v-btn
                    icon
                    small
                    @click="
                      $refs.removeModal.open(), (fieldToBeRemoved = field)
                    "
                    color="error"
                  >
                    <v-icon size="15" color="error">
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
                  id="copy-option-button"
                  class="mr-4"
                  @click="copyField(field)"
                >
                  <v-icon size="18">mdi-content-copy</v-icon>
                </v-btn>
                <v-btn
                  icon
                  small
                  id="edit-option-button"
                  class="mr-4"
                  @click="editField(field)"
                >
                  <v-icon size="18">mdi-pencil</v-icon>
                </v-btn>
                <v-btn
                  icon
                  small
                  @click="$refs.removeModal.open(), (fieldToBeRemoved = field)"
                  color="error"
                >
                  <v-icon size="18" color="error">mdi-trash-can-outline</v-icon>
                </v-btn>
              </v-list-item-icon>
            </v-list-item>
            <!-- Add Field Icon Between -->
            <div
              class="add-field-target"
              @click="addFieldInBetween(field)"
              @mouseover="
                hoverAddField = field.id;
                highlightHint = true;
              "
              @mouseleave="
                hoverAddField = false;
                highlightHint = false;
              "
            ></div>
            <div class="add-field-show" v-show="!hideFieldHint && !dragItem">
              <v-icon
                :color="
                  !highlightHint
                    ? 'grey lighten-3'
                    : highlightHint && hoverAddField === field.id
                    ? 'primary darken-1'
                    : 'grey lighten-1'
                "
                size="21"
                class="hover-icon"
              >
                mdi-plus-box
              </v-icon>
              <v-fade-transition>
                <div class="divider" v-show="hoverAddField === field.id"></div>
              </v-fade-transition>
            </div>
          </div>
          <!-- </transition-group> -->
        </draggable>
      </v-list>
      <v-overlay v-model="fieldModalOpened"></v-overlay>
      <add-measurement-field-modal
        ref="addMeasurementFieldModal"
        @apply-measurement-field="applyMeasurementField"
        @apply-measurement-fields="applyMultipleMeasurementField"
      ></add-measurement-field-modal>
      <field-modal
        ref="fieldModal"
        :fields="fields"
        :topFields="topFields"
        isMMField
        @fieldCreated="addField"
        @fieldUpdated="fieldUpdate"
      ></field-modal>
      <dialog-delete-item
        :isLoading="loadingRemove"
        :item="'field'"
        @remove="removeField()"
        ref="removeModal"
      />
    </v-card>
  </v-col>
</template>

<script>
  import FieldModal from '@/components/form-builder/DialogEditField.vue';
  import LogicDescription from '@/components/form-builder/LogicDescription.vue';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem';
  import { parseLogicString } from '@/utils/logicUtils';
  import AddMeasurementFieldModal from '@/components/form-builder/AddMeasurementFieldModal';
  import { inputTypeMap } from '@/utils/utils';
  import draggable from 'vuedraggable';
  import { mapGetters } from 'vuex';
  import _ from 'lodash';
  import checkApp from '@/utils/checkApp';
  import ItemListChip from '@/components/form-builder/ItemListChip.vue';

  export default {
    mixins: [checkApp],
    components: {
      FieldModal,
      draggable,
      LogicDescription,
      DialogDeleteItem,
      AddMeasurementFieldModal,
      ItemListChip,
    },
    props: {
      fields: {
        type: Array,
        default: () => [],
      },
      topFields: {
        type: Array,
        default: () => [],
      },
      newFieldObject: {
        type: Object,
        default: () => {},
      },
      formId: Number,
      isDisplayPostureFieldValue: {
        type: Boolean,
        default: () => false,
      },
      garmentType: String,
      manufacturerName: String,
    },
    data() {
      return {
        isDisplayPostureField: false,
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
        hoverTopField1: false,
        clonedField: null,
      };
    },
    mounted() {
      const vm = this;
      this.isDisplayPostureField = this.isDisplayPostureFieldValue;
      // watch fieldmodal is open property to conditionally add an overlay, given that nav drawer inside of modal doesnt work properly
      this.$watch(
        () => {
          return vm.$refs.fieldModal && vm.$refs.fieldModal.isOpen;
        },
        (v) => {
          vm.fieldModalOpened = v;
        }
      );
      this.setOverflowOnVWindow();
    },
    computed: {
      ...mapGetters(['isLogicField', 'storeId', 'parentGarInfo']),
      isGarmentTypePage() {
        return this.$route.name == 'garment-types';
      },
      isAnyDraft() {
        return this.fields.some((field) => {
          const isFieldDraft = field.status === 'draft';

          const hasDraftOptions =
            Array.isArray(field.options) &&
            field.options.some((option) => option.status === 'draftItem');

          return isFieldDraft || hasDraftOptions;
        });
      },
    },
    methods: {
      setOverflowOnVWindow() {
        const vWindowElement = document.querySelector('.v-window');
        if (vWindowElement) {
          vWindowElement.style.overflow = 'auto';
        }
      },
      activePreviewMode() {
        this.$emit('enable-preview');
      },
      publishAll() {
        this.$emit('publish-all');
      },
      editField(field) {
        this.$refs.fieldModal.open(field, 2);
      },
      copyField(val) {
        this.addFieldAfter = val;
        const field = _.cloneDeep(val);
        field.name += ' (cloned)';
        field.sortOrder += 1;
        field.parentGarmentTypeId = this.newFieldObject.parentGarmentTypeId;
        this.$refs.fieldModal.openForSave(field);
      },
      fieldUpdate(field, changes) {
        let fields = field.isTopField ? [...this.topFields] : [...this.fields];
        fields.forEach((el) => {
          if (el.id === field.id) {
            el.name = field.name;
            el.inputType = field.inputType;
            el.options = field.options;
            el.mfCode = field.mfCode;
            el.extraMfCode = field.extraMfCode;
            el.extra = field.extra;
            el.hint = field.hint;
            el.required = field.required;
            el.logic = field.logic;
            el.isHideEmpty = field.isHideEmpty;
            el.isDividedByTwo = field.isDividedByTwo;
            el.measurementType = field.measurementType;
            el.wrapSection = field.wrapSection;
            el.sortOrder = field.sortOrder;
            el.charLimit = field.charLimit;
            el.status = field.status;
          }
          const change = changes.find((f) => f.fieldId == el.id);
          if (change) {
            el.logic = change.logic;
          }
        });
      },
      addField(field) {
        if (this.$auth.isGlobalAdmin) {
          this.$set(field, 'createdBy', 'mtmproGlobalAdmin');
        } else if (this.$auth.isStoreOwner) {
          this.$set(field, 'createdBy', 'mtmproStoreOwner');
        } else if (this.$auth.isStoreAdmin) {
          this.$set(field, 'createdBy', 'mtmproStoreAdmin');
        } else {
          this.$set(field, 'createdBy', 'mtmproStoreUser');
        }
        if (this.addFieldAfter) {
          this.fields.splice(this.addFieldAfter.sortOrder, 0, field);
        } else {
          this.fields.unshift(field);
        }
        this.$emit('updateSortOrder', field);
        this.addFieldAfter = null;
      },
      removeField() {
        // when clicked remove --removeModal
        this.loadingRemove = true;
        const field = this.fieldToBeRemoved;
        this.$emit('deletefield', field);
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
        this.$refs.fieldModal.open(field, 2);
      },
      addFieldInBetween(val) {
        this.addFieldAfter = val;
        const field = { ...this.newFieldObject };
        field.options = [...field.options];
        field['sortOrder'] = val.sortOrder + 1;
        this.$refs.fieldModal.open(field, 2);
      },
      updateDragSortOrder() {
        this.fields.forEach((el, index) => {
          el.sortOrder = index + 1;
        });
        this.$emit('updatedSortOrder');
      },
      async applyMeasurementField(fieldId) {
        const vm = this;
        try {
          const ids = vm.fields.map((field) => field.id);
          let globalStatus = true;
          if (vm.$route.name === 'admin-settings') {
            globalStatus = false;
          }
          const payload = {
            fieldId,
            ids,
            storeId: vm.storeId,
            manufacturerId: vm.parentGarInfo
              ? vm.parentGarInfo.manufacturer.id
              : null,
            garmentTypeId: vm.newFieldObject.parentGarmentTypeId,
            globalStatus,
          };
          await vm.$http.post('/forms/apply-field', payload);
          vm.$emit('fetch-fields');
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async applyMultipleMeasurementField(fieldIds) {
        const vm = this;
        try {
          const ids = vm.fields.map((field) => field.id);
          let globalStatus = true;
          if (vm.$route.name === 'admin-settings') {
            globalStatus = false;
          }
          const payload = {
            fieldIds: fieldIds.map((el) => el.id),
            ids,
            storeId: vm.storeId,
            manufacturerId: vm.parentGarInfo
              ? vm.parentGarInfo.manufacturer.id
              : null,
            garmentTypeId: vm.newFieldObject.parentGarmentTypeId,
            globalStatus,
          };
          await vm.$http.post('/forms/apply-fields', payload);
          vm.$emit('fetch-fields');
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      logicObj(field) {
        const obj = parseLogicString(field.logic);
        const filteredFields = field.isTopField ? this.topFields : this.fields;
        obj.option = obj.option.map((opt) => {
          const field = filteredFields.find((f) => f.id == opt.fieldId);
          return {
            ...opt,
            fieldName: field ? field.name : '',
          };
        });
        return obj;
      },
    },
    filters: {
      inputType(v) {
        return inputTypeMap[v];
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/formbuilder.scss"></style>
<style scoped lang="scss">
  .slide-element {
    //for posture section animation
    // overflow: hidden;
    transition: max-height 500ms ease;
    max-height: 0px;
    transition-delay: 0.7s;

    &.open {
      max-height: 10000px;
      transition-delay: 0s;
    }
  }
  .form-item::v-deep {
    .hover-toggle {
      visibility: hidden;
    }
    &:hover .hover-toggle {
      visibility: visible;
    }
  }
</style>
