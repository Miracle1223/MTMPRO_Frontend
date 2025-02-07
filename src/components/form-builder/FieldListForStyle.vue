<template>
  <v-col
    col="12"
    class="col-xs-11 col-md-8 col-sm-10"
    style="margin: 0 auto; position: relative"
  >
    <!-- Select Multiple Sticky Menu-->
    <v-slide-y-transition>
      <select-multiple-sticky-menu
        v-if="isSelectMultipleFieldsActive"
        @finish="disableSelectMultipleMode()"
      />
    </v-slide-y-transition>
    <!-- highlight plus icon div -->
    <div
      class="highlight-hint"
      @mouseenter="highlightHint = true"
      @mouseleave="highlightHint = false"
    ></div>
    <!-- global admin button group -->
    <v-card
      outlined
      v-if="$auth.isGlobalAdmin && !isGarmentTypePage"
      class="mb-7 pa-4"
    >
      <v-icon class="mr-4" color="grey" size="20">mdi-earth</v-icon>
      <v-btn
        @click="$refs.copyFieldModal.open()"
        :block="$vuetify.breakpoint.xs"
        outlined
        color="orange darken-3"
        class="mr-2"
      >
        <v-icon size="16" left>mdi-content-duplicate</v-icon>
        Copy Entire Form
      </v-btn>
      <v-btn
        @click="$refs.addStyleFieldModal.open()"
        outlined
        color="orange darken-3"
      >
        <v-icon size="16" left>mdi-plus</v-icon>
        Copy Field
      </v-btn>
    </v-card>

    <!-- Preview Scroll button -->
    <div
      class="preview-sticky"
      v-if="$vuetify.breakpoint.smAndUp && fields.length !== 0"
    >
      <div class="relative">
        <sticky-buttons
          :isSelectMultipleActive="isSelectMultipleFieldsActive"
          @preview-form="activePreviewMode"
          @select-multiple="activeSelectMultipleMode"
        />
      </div>
    </div>

    <!-- mobile add button -->
    <v-btn
      v-if="$vuetify.breakpoint.xsOnly"
      outlined
      color="primary"
      @click="createNewField"
      block
    >
      <v-icon left size="16">mdi-plus</v-icon>
      Add Field
    </v-btn>
    <!-- Add field from another form btn -->
    <div class="text-right mt-3 mb-n2">
      <v-btn
        @click="$refs.addStyleFieldModal.open()"
        :block="$vuetify.breakpoint.xs"
        v-if="!isGarmentTypePage"
        text
      >
        <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
          mdi-content-duplicate
        </v-icon>
        Copy fields from different form
      </v-btn>
    </div>
    <v-card class="mt-6 mb-12">
      <v-card-title>Style Form</v-card-title>
      <v-card-subtitle class="caption grey--text mt-n2">
        This form automatically includes fabric information and style photos,
        which are not displayed here. The fabric options can be edited in the
        Manufacturer Settings.
      </v-card-subtitle>
      <!-- Empty State -->
      <v-card flat v-if="fields.length === 0">
        <v-card-text>
          <div class="mb-4">
            This style form is empty. Add a field to get started.
          </div>

          <v-btn outlined color="primary" @click="createNewField" depressed>
            <v-icon left size="16">mdi-plus</v-icon>
            Add Field
          </v-btn>
        </v-card-text>
      </v-card>
      <!-- Main Form List -->
      <v-list
        class="py-0 field-list"
        :class="{ 'drag-cursor': drag || dragItem }"
        @mouseenter="highlightHint = false"
        v-if="fields.length !== 0"
      >
        <!-- Add Field Between (top) -->
        <div
          v-if="fields.length !== 0 && !isSelectMultipleFieldsActive"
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
          v-if="(fields.length !== 0) & !isSelectMultipleFieldsActive"
          class="add-field-show"
          :class="{ hide: dragItem || drag }"
        >
          <v-icon
            :color="
              !highlightHint
                ? 'grey lighten-3'
                : highlightHint && hoverTopField
                ? 'primary darken-1'
                : 'grey lighten-1'
            "
            size="21"
            class="hover-icon"
          >
            mdi-plus-box
          </v-icon>
          <v-fade-transition>
            <div v-show="hoverTopField" class="divider"></div>
          </v-fade-transition>
        </div>
        <draggable
          :list="fields"
          animation="200"
          v-bind="{ animation: 200, scroll: true }"
          @start="drag = true"
          @end="drag = false"
          handle=".handle"
          force-fallback="true"
          @change="updateDragSortOrder"
        >
          <transition-group name="field" tag="div">
            <!-- Form Fields -->
            <div v-for="field in fields" :key="field.id" class="field">
              <!-- Field Item - Style -->
              <FieldListItem
                :field="field"
                :drag="drag"
                :dragItem="dragItem"
                :clonedField="clonedField"
                :isLogicField="isLogicField"
                :isSelectFieldActive="isSelectMultipleFieldsActive"
                :allSelectedCheckedFields="multipleSelectedFields"
                @update-selected-item="multipleSelectedFields = $event"
                @edit-field="editField"
                @copy-field="copyField"
                @update-drag-item="dragItem = $event"
                @open-delete-dialog="openDeleteDialog"
              />

              <AddItemBetween
                v-if="!isSelectMultipleFieldsActive"
                :fieldId="field.id"
                :dragItem="dragItem"
                :drag="drag"
                @add-field="addFieldInbetween(field)"
                :highlightHint.sync="highlightHint"
                :hoverAddField.sync="hoverAddField"
              />
            </div>
          </transition-group>
        </draggable>
      </v-list>
      <v-overlay v-model="fieldModalOpened"></v-overlay>
      <copy-style-field-modal
        ref="copyFieldModal"
        @apply-style="applyStyleFields"
      ></copy-style-field-modal>
      <add-style-field-modal
        ref="addStyleFieldModal"
        @apply-style-field="applyStyleField"
        @apply-style-fields="applyMultipleStyleField"
      ></add-style-field-modal>
      <field-modal
        ref="fieldModal"
        :fields="fields"
        @fieldCreated="addField"
        @fieldUpdated="fieldUpdate"
      ></field-modal>
      <dialog-delete-item
        ref="removeModal"
        :isLoading="loadingRemove"
        :item="'field'"
        @remove="removeField"
      />
    </v-card>
  </v-col>
</template>

<script>
  import FieldListItem from './FieldListItem.vue';
  import AddItemBetween from './AddItemBetween.vue';
  import FieldModal from '@/components/form-builder/DialogEditField.vue';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem';
  import CopyStyleFieldModal from '@/components/form-builder/CopyStyleFieldModal';
  import AddStyleFieldModal from '@/components/form-builder/AddStyleFieldModal';
  import StickyButtons from './StickyButtons.vue';
  import SelectMultipleStickyMenu from './SelectMultipleStickyMenu.vue';
  import { inputTypeMap } from '@/utils/utils';
  import { mapGetters } from 'vuex';
  import draggable from 'vuedraggable';
  import _ from 'lodash';
  import checkApp from '@/utils/checkApp';

  export default {
    mixins: [checkApp],
    components: {
      FieldModal,
      draggable,
      DialogDeleteItem,
      CopyStyleFieldModal,
      AddStyleFieldModal,
      FieldListItem,
      AddItemBetween,
      StickyButtons,
      SelectMultipleStickyMenu,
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
      garmentType: String,
      manufacturerName: String,
    },
    data() {
      return {
        drag: false,
        highlightHint: false,
        dragItem: false,
        hoverMenu: false,
        loadingRemove: false,
        clonedField: null,
        isCloned: false,
        fieldToBeRemoved: null,
        fieldModalOpened: false,
        hoverAddField: false,
        addFieldAfter: null,
        hoverTopField: false,
        isSelectMultipleFieldsActive: false,
        multipleSelectedFields: [],
      };
    },
    computed: {
      ...mapGetters(['isLogicField', 'storeId', 'parentGarInfo']),
      isGarmentTypePage() {
        return this.$route.name == 'garment-types';
      },
    },
    methods: {
      saveKey(e) {
        if (e.key == 's' && (e.ctrlKey || e.metaKey) && this.isOpen) {
          e.preventDefault();
          this.save();
        } else return;
      },
      activePreviewMode() {
        this.$emit('enable-preview');
      },
      activeSelectMultipleMode() {
        this.isSelectMultipleFieldsActive = true;
      },
      disableSelectMultipleMode() {
        this.multipleSelectedFields = [];
        this.isSelectMultipleFieldsActive = false;
      },
      editField(field) {
        this.$refs.fieldModal.open(field, true);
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
        const fields = [...this.fields];
        fields.forEach((el) => {
          if (el.id == field.id) {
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
      openDeleteDialog(field) {
        // Set the field to be removed
        this.fieldToBeRemoved = field;
        // Open the delete modal and pass the field name to show in the dialog
        this.$refs.removeModal.open(field.name);
      },
      removeField() {
        const field = this.fieldToBeRemoved;
        this.loadingRemove = true;
        this.$emit('deletefield', field);
        this.loadingRemove = false;
        this.fieldToBeRemoved = null;
        this.$refs.removeModal.cancel();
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
        field['sortOrder'] = val.sortOrder + 1;
        this.$refs.fieldModal.open(field);
      },
      updateDragSortOrder() {
        this.fields.forEach((el, index) => {
          el.sortOrder = index + 1;
        });
        this.$emit('updatedSortOrder');
      },
      async applyStyleFields(formId) {
        const vm = this;
        try {
          const ids = vm.fields.map((field) => field.id);
          let globalStatus = true;
          if (vm.$route.name === 'admin-settings') {
            globalStatus = false;
          }
          const payload = {
            ids,
            formId,
            storeId: vm.storeId,
            manufacturerId: vm.parentGarInfo.manufacturer.id,
            garmentTypeId: vm.newFieldObject.parentGarmentTypeId,
            globalStatus,
          };
          await vm.$http.post('/forms/apply', payload);
          vm.$emit('fetch-fields');
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async applyStyleField(fieldId) {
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
            manufacturerId: vm.parentGarInfo.manufacturer.id,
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
      async applyMultipleStyleField(fieldIds) {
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
            manufacturerId: vm.parentGarInfo.manufacturer.id,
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
