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
        <sticky-buttons
          forMeasurement
          :isAnyDraft="isAnyDraft"
          @preview-form="activePreviewMode"
          @publish-all="publishAll"
        />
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
    <div class="d-flex justify-space-between align-center mt-4 mb-n2">
      <div class="d-flex align-center">
        <v-btn
          class=""
          @click="
            $refs.addSectionModal.open(
              isGarmentTypePage ? 'garment-types' : 'forms',
              'create_section',
              null
            )
          "
          :block="$vuetify.breakpoint.xs"
        >
          <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
            mdi-format-list-group
          </v-icon>
          Add Tab Section
        </v-btn>
        <!-- Section Chips -->
        <v-chip-group
          v-if="sections.length"
          v-model="sectionId"
          @change="handleChangeSection"
          row
          class="ml-3 section-chips"
          mandatory
        >
          <draggable
            :list="sections"
            animation="200"
            v-bind="{ animation: 200, scroll: true }"
            handle=".handle"
            force-fallback="true"
            @change="handleUpdateSectionOrder"
          >
            <v-chip
              v-for="(section, index) in sections"
              :disabled="isDeleting"
              :key="section.id"
              :value="section.id"
              :outlined="sectionId !== section.id"
              :class="{ 'white--text': sectionId === section.id }"
              color="section"
              :ripple="false"
            >
              <v-icon
                class="handle move"
                size="18"
                left
                :color="sectionId === section.id ? '#b1cadf' : 'grey lighten-1'"
              >
                mdi-drag-vertical
              </v-icon>
              {{ section.name }}
              <span v-if="index == 0">&nbsp;(default)</span>
            </v-chip>
          </draggable>
        </v-chip-group>
      </div>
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
      <v-card flat v-if="fields.length === 0 && allFields.length === 0">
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
        v-if="allFields.length !== 0"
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
          :list="allFields"
          animation="200"
          :options="{ animation: 200, scroll: true }"
          group="fields"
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
            <div v-for="(field, index) in allFields" :key="field.id">
              <div v-if="field.isSection">
                <!-- To add Item at top -->
                <div v-if="index == 0">
                  <AddItemBetween
                    :fieldId="topFieldHighlightId"
                    :dragItem="dragItem"
                    :drag="drag"
                    :highlightHint.sync="highlightHint"
                    :hoverAddField.sync="hoverAddField"
                    @add-field="createNewField()"
                  />
                </div>
                <v-card tile flat v-if="curSection" class="sub-field">
                  <!-- Section toolbar and fields -->
                  <v-toolbar dense color="formBuilderSection">
                    <div class="d-flex align-center">
                      <v-icon
                        @mousedown="dragItem = true"
                        @mouseup="dragItem = false"
                        @mouseleave="dragItem = false"
                        class="sub-field-drag"
                        size="22"
                        color="white"
                        :class="[
                          {
                            'hover-toggle': !isIos && !isMobile,
                            hide: drag,
                          },
                          'handle move',
                          'sub-field-drag',
                        ]"
                      >
                        mdi-drag-vertical
                      </v-icon>
                      <v-card-text class="sub-field-title pa-0">
                        {{ sectionName }}
                      </v-card-text>
                    </div>
                    <div
                      :class="[
                        { 'hover-toggle': !isIos && !isMobile, hide: drag },
                        'ml-auto d-flex',
                      ]"
                    >
                      <v-tooltip bottom max-width="200">
                        <template v-slot:activator="{ on, attrs }">
                          <v-btn
                            v-bind="attrs"
                            v-on="on"
                            icon
                            small
                            dark
                            @click="handleEditSection"
                            class="mr-2"
                          >
                            <v-icon size="14">mdi-form-textbox</v-icon>
                          </v-btn>
                        </template>
                        <span>Rename</span>
                      </v-tooltip>
                      <v-tooltip
                        bottom
                        :disabled="!curSectionFields.length"
                        max-width="200"
                      >
                        <template v-slot:activator="{ on, attrs }">
                          <div v-bind="attrs" v-on="on">
                            <v-btn
                              :dark="!!curSectionFields.length"
                              :class="{
                                white: !curSectionFields.length,
                              }"
                              icon
                              small
                              class="error--text"
                              @click="deleteSection"
                              :disabled="!!curSectionFields.length"
                            >
                              <v-icon size="14" color="error">
                                mdi-trash-can-outline
                              </v-icon>
                            </v-btn>
                          </div>
                        </template>
                        <span>
                          This section cannot be deleted until all fields are
                          removed
                        </span>
                      </v-tooltip>
                    </div>
                  </v-toolbar>
                  <!-- Empty State -->
                  <v-card-text class="sub-field-text">
                    <v-card flat v-if="curSectionFields.length === 0">
                      <v-card-text>
                        <v-btn
                          color="primary"
                          outlined
                          @click="createNewSectionField()"
                        >
                          <v-icon left size="16">mdi-plus</v-icon>
                          Add Field to Tab Section
                        </v-btn>
                      </v-card-text>
                    </v-card>
                    <v-list
                      class="py-0 field-list"
                      @mouseenter="highlightHint = false"
                      :class="{ 'drag-cursor': drag || dragItem }"
                    >
                      <!-- Add Field Icon - Top of Main List -->
                      <div
                        v-if="curSectionFields.length !== 0"
                        class="add-field-target"
                        @mouseenter="
                          hoverSectionField = true;
                          highlightHint = true;
                        "
                        @mouseleave="
                          hoverSectionField = false;
                          highlightHint = false;
                        "
                        @click="createNewSectionField()"
                      ></div>
                      <!-- <div
                      v-if="topFields.length !== 0"
                      class="add-field-show"
                      :class="{ hide: dragItem || drag }"

                    >
                      <v-icon
                        :color="
                          !highlightHint
                            ? 'grey lighten-3'
                            : highlightHint && hoverSectionField
                            ? 'primary darken-1'
                            : 'grey lighten-1'
                        "
                        size="21"
                        :class="{ 'hover-icon': !dragItem && !drag }"
                        class=""
                      >
                        mdi-plus-box
                      </v-icon>
                      <v-fade-transition>
                        <div class="divider" v-show="hoverSectionField"></div>
                      </v-fade-transition>
                    </div> -->
                      <draggable
                        :list="curSectionFields"
                        animation="200"
                        v-bind="{ animation: 200, scroll: true }"
                        group="fields"
                        @start="drag = true"
                        @end="drag = false"
                        handle=".handle"
                        force-fallback="true"
                        @change="updateDragSortOrderToggleFields"
                      >
                        <transition-group name="field" tag="div">
                          <!-- Section Fields -->
                          <div
                            v-for="secFields in curSectionFields"
                            :key="secFields.id"
                            class="field"
                          >
                            <!-- Field Item - Tab list Item -->
                            <FieldListItem
                              :field="secFields"
                              :drag="drag"
                              :dragItem="dragItem"
                              :clonedField="clonedField"
                              :isLogicField="isLogicField"
                              :logicObj="logicObj(secFields)"
                              :fields="fields"
                              @edit-field="editField"
                              @copy-field="copyField"
                              @update-drag-item="dragItem = $event"
                              @open-delete-dialog="openDeleteDialog"
                              @preview-field="previewField"
                            />

                            <!-- Add Item in Tab Section -->
                            <div class="nudge-section-icon">
                              <AddItemBetween
                                :fieldId="secFields.id"
                                :dragItem="dragItem"
                                :drag="drag"
                                :highlightHint.sync="highlightHint"
                                :hoverAddField.sync="hoverAddField"
                                @add-field="addSectionFieldInbetween(secFields)"
                              />
                            </div>
                          </div>
                        </transition-group>
                      </draggable>
                    </v-list>
                  </v-card-text>
                </v-card>
              </div>
              <div v-else>
                <!-- Main Fields Empty State -->
                <v-list
                  class="py-0 field-list"
                  @mouseenter="highlightHint = false"
                  v-if="allFields.length !== 0"
                  :class="{ 'drag-cursor': drag || dragItem }"
                >
                  <!-- Add Field Between (top) -->
                  <div v-if="index && allFields[index - 1].isSection">
                    <AddItemBetween
                      :fieldId="allFields[index - 1].id"
                      :dragItem="dragItem"
                      :drag="drag"
                      :highlightHint.sync="highlightHint"
                      :hoverAddField.sync="hoverAddField"
                      @add-field="addFieldInBetween(allFields[index - 1])"
                    />
                  </div>

                  <div v-if="index == 0">
                    <!-- Add Item at Top -->
                    <AddItemBetween
                      :fieldId="topFieldHighlightId"
                      :dragItem="dragItem"
                      :drag="drag"
                      :highlightHint.sync="highlightHint"
                      :hoverAddField.sync="hoverAddField"
                      @add-field="createNewField()"
                    />
                  </div>

                  <div class="field">
                    <!-- Field Item - Main Fields-->
                    <FieldListItem
                      :field="field"
                      :drag="drag"
                      :dragItem="dragItem"
                      :clonedField="clonedField"
                      :isLogicField="isLogicField"
                      :logicObj="logicObj(field)"
                      :fields="fields"
                      @edit-field="editField"
                      @copy-field="copyField"
                      @update-drag-item="dragItem = $event"
                      @open-delete-dialog="openDeleteDialog"
                      @preview-field="previewField"
                    />
                    <AddItemBetween
                      :fieldId="field.id"
                      :dragItem="dragItem"
                      :drag="drag"
                      :highlightHint.sync="highlightHint"
                      :hoverAddField.sync="hoverAddField"
                      @add-field="addFieldInBetween(field)"
                    />
                  </div>
                  <!-- Form Fields -->
                </v-list>
              </div>
            </div>
            <!-- Empty Main Fields -->
            <div v-if="!mainFields.length" key="empty-mainfield">
              <v-card flat>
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
            </div>
          </transition-group>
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
      <!-- Add Tab Section Modal -->
      <add-section-modal
        ref="addSectionModal"
        :formId="formId"
        isMMSection
        @update-section="handleUpdateSection"
      />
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
  import DialogDeleteItem from '@/components/store/DialogDeleteItem';
  import { parseLogicString } from '@/utils/logicUtils';
  import AddMeasurementFieldModal from '@/components/form-builder/AddMeasurementFieldModal';
  import { inputTypeMap } from '@/utils/utils';
  import draggable from 'vuedraggable';
  import { mapGetters } from 'vuex';
  import _ from 'lodash';
  import checkApp from '@/utils/checkApp';
  import StickyButtons from '@/components/form-builder/StickyButtons.vue';
  import AddSectionModal from '@/components/form-builder/AddSectionModal.vue';
  import FieldListItem from '@/components/form-builder/FieldListItem.vue';
  import AddItemBetween from '@/components/form-builder/AddItemBetween.vue';

  export default {
    mixins: [checkApp],
    components: {
      FieldModal,
      draggable,
      DialogDeleteItem,
      AddMeasurementFieldModal,
      StickyButtons,
      AddSectionModal,
      FieldListItem,
      AddItemBetween,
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
      sectionFields: {
        type: Array,
        default: () => [],
      },
      mainFields: {
        type: Array,
        default: () => [],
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
        forMeasurement: true,
        allFields: [],
        sections: [],
        sectionId: null,
        isDeleting: false,
        curSectionFields: [],
        toggleSection: '',
        topFieldHighlightId: _.uniqueId('topField'),
      };
    },
    async mounted() {
      const vm = this;
      await this.fetchAllSections();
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
      // Initialize fields properly
      this.updateFields();
    },
    computed: {
      ...mapGetters(['isLogicField', 'storeId', 'parentGarInfo']),
      isGarmentTypePage() {
        return this.$route.name == 'garment-types';
      },
      isAnyDraft() {
        const allFields = [
          ...(this.fields || []),
          ...(this.mainFields || []),
          ...(this.sectionFields || []),
        ];

        return allFields.some((field) => {
          const isFieldDraft = field.status === 'draft';

          const hasDraftOptions =
            Array.isArray(field.options) &&
            field.options.some((option) => option.status === 'draftItem');

          return isFieldDraft || hasDraftOptions;
        });
      },
      curSection() {
        return this.sections.find((el) => el.id === this.sectionId);
      },
      sectionName() {
        return this.curSection ? this.curSection.name : '';
      },
    },
    methods: {
      setOverflowOnVWindow() {
        const vWindowElement = document.querySelector('.v-window');
        if (vWindowElement) {
          vWindowElement.style.overflow = 'auto';
        }
      },
      previewField(field) {
        this.$emit('preview-form', field);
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
        this.$refs.fieldModal.openForSaveForMeasurement(field);
      },
      fieldUpdate(field, changes) {
        let fields = field.isTopField
          ? [...this.topFields]
          : [...this.fields, ...this.sectionFields];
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
      // Inserts a field after the specified ID or at the top if not found
      insertFieldAfterOrTop(list, targetFieldId, newField) {
        const index = list.findIndex((f) => f.id === targetFieldId);
        if (index !== -1) {
          list.splice(index + 1, 0, newField);
        } else {
          list.unshift(newField);
        }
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
        // Main logic
        if (!field.sectionId) {
          if (this.addFieldAfter) {
            this.insertFieldAfterOrTop(
              this.fields,
              this.addFieldAfter.id,
              field
            );
            this.insertFieldAfterOrTop(
              this.allFields,
              this.addFieldAfter.id,
              field
            );
          } else {
            this.fields.unshift(field);
            this.allFields.unshift(field);
          }
        } else {
          if (this.addFieldAfter) {
            this.insertFieldAfterOrTop(
              this.curSectionFields,
              this.addFieldAfter.id,
              field
            );
            this.insertFieldAfterOrTop(
              this.sectionFields,
              this.addFieldAfter.id,
              field
            );
          } else {
            this.curSectionFields.unshift(field);
            this.sectionFields.unshift(field);
          }
        }

        this.updateDragSortOrder();
        //this.$emit('updateSortOrder', field);
        this.addFieldAfter = null;
      },
      openDeleteDialog(field) {
        // Set the field to be removed
        this.fieldToBeRemoved = field;
        // Open the delete modal and pass the field name to show in the dialog
        this.$refs.removeModal.open(field.name);
      },
      async removeField() {
        const field = this.fieldToBeRemoved;
        this.loadingRemove = true;
        const success = await this.$emit('deletefield', field);
        if (success) {
          // Remove from allFields
          this.allFields = this.allFields.filter((f) => f.id !== field.id);
          // Remove from curSectionFields if field belongs to a section
          if (field.sectionId) {
            this.curSectionFields = this.curSectionFields.filter(
              (f) => f.id !== field.id
            );
            const updatedSectionFields = this.sectionFields.filter(
              (f) => f.id !== field.id
            );
            this.$emit('updateSectionFields', updatedSectionFields);
          }
          this.loadingRemove = false;
          this.fieldToBeRemoved = null;
          this.$refs.removeModal.cancel();
          this.updateDragSortOrder();
        } else {
          this.loadingRemove = false;
          this.$root.openSnackbar({
            message: 'Failed to delete field',
            color: 'error',
          });
        }
      },
      resetRemovePrompt() {
        // being called via parent ( ManageTemplate.vue )
        this.loadingRemove = false;
        this.$refs.removeModal.cancel();
      },
      createNewField() {
        const field = { ...this.newFieldObject };
        field.options = [...field.options];
        field.sectionId = null; // Explicitly set sectionId to null for non-section fields
        this.$refs.fieldModal.open(field, 2);
      },
      addFieldInBetween(val) {
        this.addFieldAfter = val;
        const field = { ...this.newFieldObject };
        field.options = [...field.options];
        field['sortOrder'] = val.sortOrder + 1;
        field.sectionId = val.sectionId; // Inherit sectionId from the field we're adding after
        this.$refs.fieldModal.open(field, 2);
      },
      updateDragSortOrder() {
        const vm = this;
        vm.allFields.forEach((el, index) => {
          if (el.isSection) {
            this.handleSectionSortOrderChange(index + 1);
          } else {
            el.sectionId = null;
          }
          el.sortOrder = index + 1;
        });
        const updatedMainFields = this.allFields.filter((el) => !el.isSection);

        this.$emit('updateMainFields', updatedMainFields);
        this.$emit('updatedSortOrder', this.allFields);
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
      handleEditSection() {
        const type = this.isGarmentTypePage ? 'garment-types' : 'forms';
        this.$refs.addSectionModal.open(type, 'update_section', {
          id: this.curSection.id,
          name: this.sectionName,
        });
      },
      createNewSectionField() {
        if (!this.sectionId) {
          return;
        }

        const field = {
          ...this.newFieldObject,
          isTopField: false,
          sectionId: this.sectionId,
        };
        field.options = [...field.options];
        this.$refs.fieldModal.open(field);
      },
      handleUpdateSection(formData) {
        // Normalize to single object
        const data = Array.isArray(formData) ? formData[0] : formData;
        this.toggleSection = data?.toggleSection;
        // this.isDisplayPostureField = formData?.isDisplayPostureField;
        // this.form.toggleSection = formData?.toggleSection;
        this.updateSection(data?.toggleSection);
        // this.updateFields();
      },
      updateSection(toggleSection) {
        let sections = [];
        try {
          if (toggleSection) {
            sections = JSON.parse(toggleSection);
          }
        } catch (error) {
          console.error(error);
        }
        this.sections = sections;
        this.sections = this.sections.map((sec) => {
          sec.sortOrder || (sec.sortOrder = 1);
          sec.isSection = true;
          return sec;
        });
        // const selectedSection = sections.find((el) => el.selected);
        // this.sectionId = selectedSection ? selectedSection.id : null;

        this.curSectionFields = this.sectionFields.filter(
          (el) => el.sectionId === this.sectionId
        );

        this.isDeleting = false;
      },
      updateFields() {
        // includes fields & section fields
        const updatedMainFields = this.fields
          .map((field) => {
            field.isSection = false;
            return field;
          })
          .filter((field) => !field.sectionId);

        if (this.curSection) {
          updatedMainFields.splice(
            this.curSection.sortOrder - 1,
            0,
            this.curSection
          );
        }
        this.allFields = updatedMainFields;
      },
      async fetchAllSections() {
        try {
          const resp = await this.$http.post('/measurement/master/sections', {
            storeId: this.storeId,
          });
          this.handleUpdateSection(resp.data);
          return;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async handleChangeSection() {
        if (!this.sectionId) {
          // If sectionId is null or undefined, revert to the previous selection
          this.$nextTick(() => {
            this.sectionId = vm.previousSectionId;
          });
          return;
        }

        // Store the current sectionId as the previousSectionId before proceeding
        this.previousSectionId = this.sectionId;

        this.curSectionFields = this.sectionFields.filter(
          (el) => el.sectionId === this.sectionId
        );
        try {
          const resp = await this.$http.put(
            `/measurement/master/MMsection/${this.storeId}/${this.sectionId}`
          );
          this.handleUpdateSection(resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async handleUpdateSectionOrder() {
        debugger;
        const vm = this;
        try {
          vm.isDeleting = true;
          const resp = await vm.$http.put(
            `/measurement/master/MMsection/order/${vm.storeId}`,
            {
              toggleSection: this.reorderSelectedSections(vm.sections),
            }
          );
          const obj = {
            message: 'Sections updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.isDeleting = false;
          vm.handleUpdateSection(resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      reorderSelectedSections(sections) {
        let obj = JSON.parse(JSON.stringify(sections));
        obj.forEach((section, index) => {
          if (index == 0) {
            section.selected = 1;
          } else {
            section.selected = 0;
          }
        });
        return JSON.stringify(obj);
      },
      updateDragSortOrderToggleFields() {
        if (!this.sectionId) {
          return;
        }
        this.curSectionFields.forEach((el, index) => {
          el.sortOrder = index + 1;
          el.sectionId = this.sectionId;
        });
        const filteredSectionFields = this.sectionFields.filter(
          (el) => el.sectionId !== this.sectionId && el.sectionId
        );
        this.sectionFields.splice(0, this.sectionFields.length);
        this.sectionFields.push(
          ...filteredSectionFields,
          ...this.curSectionFields
        );

        this.$emit('updatedSortOrder', this.sectionFields);
      },
      addSectionFieldInbetween(val) {
        if (!this.sectionId) {
          return;
        }

        this.addFieldAfter = val;
        const field = {
          ...this.newFieldObject,
          isTopField: false,
          sectionId: this.sectionId,
        };
        field.options = [...field.options];
        field['sortOrder'] = val.sortOrder + 1;
        this.$refs.fieldModal.open(field);
      },
      async deleteSection() {
        try {
          this.isDeleting = true;
          const resp = await this.$http.post(
            `/measurement/master/MMsection/delete/${this.storeId}/${this.curSection.id}`,
            {
              fieldIds: this.curSectionFields.map((el) => el.id),
            }
          );
          const obj = {
            message: 'Section deleted!',
            color: 'success',
          };
          this.$root.openSnackbar(obj);
          this.isDeleting = false;
          this.handleUpdateSection(resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async handleSectionSortOrderChange(sortOrder) {
        try {
          const resp = await this.$http.put(
            `/measurement/master/MMsection/sort/${this.storeId}/${this.sectionId}/${sortOrder}`
          );
          this.handleUpdateSection(resp.data);
          //this.setInitialSection();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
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
  .section-chips::v-deep {
    .v-chip {
      box-shadow: none;
    }

    .v-slide-item--active,
    .sortable-drag,
    .sortable-chosen,
    .sortable-ghost {
      box-shadow: none !important;
      border: 1px solid var(--v-section-base) !important;
      border-radius: 20px !important;

      &:before {
        background: none;
      }

      &.v-chip--active {
        background-color: var(--v-section-base) !important;
        color: white !important;
      }
    }

    .move.handle {
      cursor: ew-resize;
      margin-right: 4px;
    }
  }
  .nudge-section-icon {
    margin-left: -2px !important; // adjusts hover icon on left for border in tab section
  }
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
