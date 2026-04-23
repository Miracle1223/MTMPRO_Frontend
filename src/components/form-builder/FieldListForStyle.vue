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
        :selectedFields="multipleSelectedFields"
        @create-section="createSection()"
        @add-logic="openLogicModal()"
        @close="disableSelectMultipleMode()"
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
      v-if="$auth.isGlobalAdmin && !isGarmentTypePage && !isGlobal"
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
          :isAnyDraft="isAnyDraft"
          @preview-form="activePreviewMode"
          @select-multiple="activeSelectMultipleMode"
          @publish-all="publishAll"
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
        v-if="Object.keys(sectionsCollapseIndex).length !== 0"
        :block="$vuetify.breakpoint.xs"
        text
        class="mr-2"
        @click="
          isAllSectionsExpanded ? collapseAllSection() : expandAllSection()
        "
      >
        <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
          {{
            isAllSectionsExpanded
              ? 'mdi-unfold-less-horizontal'
              : 'mdi-unfold-more-horizontal'
          }}
        </v-icon>
        {{ isAllSectionsExpanded ? 'Collapse Sections' : 'Expand Sections' }}
      </v-btn>
      <v-btn
        @click="$refs.addStyleFieldModal.open()"
        :block="$vuetify.breakpoint.xs"
        text
      >
        <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
          mdi-content-duplicate
        </v-icon>
        Copy fields from another form
      </v-btn>
    </div>
    <v-card class="mt-6 mb-12">
      <v-card-title>Style Form</v-card-title>
      <v-card-subtitle class="caption grey--text mt-n2">
        <div class="d-flex flex-row align-start">
          <!-- <v-icon size="17" color="grey" style="margin: 4px 6px 0 0">
            mdi-information-outline
          </v-icon> -->
          <div>
            This form automatically includes fabric information and style
            photos, which are not displayed here. The fabric options can be
            edited in the Manufacturer Settings.
          </div>
        </div>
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
                : hoverTopField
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
          :list="sectionFields"
          :move="checkMove"
          animation="200"
          v-bind="{ animation: 200, scroll: true }"
          @start="drag = true"
          @end="drag = false"
          handle=".handle"
          force-fallback="true"
          group="fields"
          @change="updateDragSortOrder()"
        >
          <transition-group name="field" tag="div">
            <!-- Form Fields -->
            <div v-for="field in sectionFields" :key="field.id" class="field">
              <!-- Field Item - Style -->
              <div v-if="!field.wrapSection">
                <FieldListItem
                  :field="field"
                  :drag="drag"
                  :dragItem="dragItem"
                  :clonedField="clonedField"
                  :isLogicField="isLogicField"
                  :logicObj="logicObj(field)"
                  :fields="fields"
                  :isSelectFieldActive="isSelectMultipleFieldsActive"
                  :allSelectedCheckedFields="multipleSelectedFields"
                  :loadingUsageCount="loadingUsageCountFieldId === field.id"
                  @update-selected-item="multipleSelectedFields = $event"
                  @edit-field="editField"
                  @copy-field="copyField"
                  @update-drag-item="dragItem = $event"
                  @open-delete-dialog="openDeleteDialog"
                  @preview-field="previewField"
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
              <!-- Section Field -->
              <div v-else>
                <v-card
                  tile
                  flat
                  class="sub-field"
                  :class="{
                    'overflow-hidden': !sectionsCollapseIndex[field.id],
                  }"
                >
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
                        {{ field.name }}
                      </v-card-text>
                    </div>
                    <div
                      class="ml-auto d-flex align-center sub-field-buttons"
                      :class="{
                        'hover-toggle': !isIos && !isMobile,
                        hide: drag,
                      }"
                    >
                      <v-btn
                        class="mr-2"
                        small
                        @click="handleCollpasable(field.id)"
                        dark
                        depressed
                      >
                        <v-icon left size="16">
                          {{
                            sectionsCollapseIndex[field.id]
                              ? 'mdi-chevron-up'
                              : 'mdi-chevron-down'
                          }}
                        </v-icon>
                        {{
                          sectionsCollapseIndex[field.id]
                            ? 'Collapse'
                            : 'Expand'
                        }}
                      </v-btn>
                      <v-tooltip
                        bottom
                        :disabled="!field.subFields.length"
                        max-width="200"
                      >
                        <template v-slot:activator="{ on, attrs }">
                          <v-btn
                            v-bind="attrs"
                            v-on="on"
                            icon
                            small
                            dark
                            @click="updateSection(field)"
                            class="mr-2"
                          >
                            <v-icon size="14">mdi-form-textbox</v-icon>
                          </v-btn>
                        </template>
                        <span>Rename</span>
                      </v-tooltip>
                      <v-tooltip
                        bottom
                        :disabled="!field.subFields.length"
                        max-width="200"
                      >
                        <template v-slot:activator="{ on, attrs }">
                          <div v-bind="attrs" v-on="on">
                            <v-btn
                              :dark="!!field.subFields.length"
                              :class="{
                                white: !field.subFields.length,
                              }"
                              icon
                              small
                              class="error--text"
                              @click="openDeleteDialog(field)"
                              :disabled="!!field.subFields.length"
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
                  <v-card-text
                    class="sub-field-text"
                    :class="{
                      'hide-border-bottom': !sectionsCollapseIndex[field.id],
                    }"
                  >
                    <div v-if="sectionsCollapseIndex[field.id]">
                      <AddItemBetween
                        v-if="!isSelectMultipleFieldsActive"
                        :fieldId="topSectionHighlightId"
                        :dragItem="dragItem"
                        :drag="drag"
                        :highlightHint.sync="highlightHint"
                        :hoverAddField.sync="hoverAddField"
                        @add-field="addFieldInSection(field, 'top')"
                      />
                      <draggable
                        animation="200"
                        group="fields"
                        v-bind="{ animation: 200, scroll: true }"
                        handle=".handle"
                        force-fallback="true"
                        :list="field.subFields"
                        @start="drag = true"
                        @end="drag = false"
                        @change="updateSectionDragSortOrder($event, field)"
                      >
                        <div
                          v-for="subField in field.subFields"
                          :key="subField.id"
                          class="field section-field"
                        >
                          <FieldListItem
                            :field="subField"
                            :drag="drag"
                            :dragItem="dragItem"
                            :clonedField="clonedField"
                            :isLogicField="isLogicField"
                            :logicObj="logicObj(subField)"
                            :fields="fields"
                            :isSelectFieldActive="isSelectMultipleFieldsActive"
                            :allSelectedCheckedFields="multipleSelectedFields"
                            :loadingUsageCount="
                              loadingUsageCountFieldId === subField.id
                            "
                            @update-selected-item="
                              multipleSelectedFields = $event
                            "
                            @edit-field="editField"
                            @copy-field="copyField"
                            @update-drag-item="dragItem = $event"
                            @open-delete-dialog="openDeleteDialog"
                            @preview-field="previewField"
                          />
                          <AddItemBetween
                            v-if="!isSelectMultipleFieldsActive"
                            :fieldId="subField.id"
                            :dragItem="dragItem"
                            :drag="drag"
                            @add-field="
                              addFieldInSection(field, 'between', subField)
                            "
                            :highlightHint.sync="highlightHint"
                            :hoverAddField.sync="hoverAddField"
                          />
                        </div>
                      </draggable>
                    </div>
                    <div v-else>
                      <AddItemBetween
                        v-if="
                          !isSelectMultipleFieldsActive &&
                          field.subFields.length
                        "
                        :fieldId="
                          field.subFields[field.subFields.length - 1].id
                        "
                        :dragItem="dragItem"
                        :drag="drag"
                        @add-field="
                          addFieldInSection(
                            field,
                            'between',
                            field.subFields[field.subFields.length - 1]
                          )
                        "
                        :highlightHint.sync="highlightHint"
                        :hoverAddField.sync="hoverAddField"
                      />
                      <AddItemBetween
                        v-if="
                          !isSelectMultipleFieldsActive &&
                          !field.subFields.length
                        "
                        :fieldId="topSectionHighlightId"
                        :dragItem="dragItem"
                        :drag="drag"
                        @add-field="addFieldInSection(field, 'top')"
                        :highlightHint.sync="highlightHint"
                        :hoverAddField.sync="hoverAddField"
                      />
                    </div>
                  </v-card-text>
                </v-card>
                <!-- <div style="height: 32px" class="pl-14 d-flex align-center">
                  <v-icon color="grey lighten-1" size="22">
                    mdi-swap-vertical
                  </v-icon>
                </div> -->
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
      <add-section-for-style-modal
        ref="addSectionModal"
        :selectedFields="multipleSelectedFields"
        @fieldCreated="addField"
        @fieldUpdated="fieldUpdate"
      />
      <edit-logic-modal
        @logic="setLogic"
        ref="editLogicModal"
        :fields="fields"
        :fieldId="null"
      ></edit-logic-modal>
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
  import AddSectionForStyleModal from '@/components/form-builder/AddSectionForStyleModal.vue';
  import EditLogicModal from './EditLogicModal.vue';
  import { inputTypeMap } from '@/utils/utils';
  import { mapGetters } from 'vuex';
  import draggable from 'vuedraggable';
  import _ from 'lodash';
  import checkApp from '@/utils/checkApp';
  import { parseLogicString } from '@/utils/logicUtils';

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
      AddSectionForStyleModal,
      EditLogicModal,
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
        topSectionHighlightId: _.uniqueId('sectionTopField'),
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
        addFieldAfterInSection: null,
        hoverTopField: false,
        loadingUsageCountFieldId: null,
        isSelectMultipleFieldsActive: false,
        multipleSelectedFields: [],
        sectionsCollapseIndex: {},
        isAllSectionsExpanded: true,
        sectionFields: [],
      };
    },
    computed: {
      ...mapGetters(['isLogicField', 'storeId', 'parentGarInfo', 'isGlobal']),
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
    watch: {
      fields: {
        handler: function (newFieldVal) {
          this.updateFieldSection(newFieldVal);
        },
        deep: true,
        immediate: true,
      },
      sectionsCollapseIndex: {
        handler: function (newSectionsCollapseIndex) {
          this.isAllSectionsExpanded = Object.values(
            newSectionsCollapseIndex
          ).every((value) => value);
        },
        deep: true,
      },
    },
    methods: {
      previewField(field) {
        this.$emit('preview-form', field);
      },
      handleCollpasable(id) {
        if (!id) return;
        if (this.sectionsCollapseIndex[id]) {
          this.$set(this.sectionsCollapseIndex, id, false);
        } else {
          this.$set(this.sectionsCollapseIndex, id, true);
        }
      },
      expandAllSection() {
        Object.keys(this.sectionsCollapseIndex).forEach((key) => {
          this.sectionsCollapseIndex[key] = true;
        });
      },
      collapseAllSection() {
        Object.keys(this.sectionsCollapseIndex).forEach((key) => {
          this.sectionsCollapseIndex[key] = false;
        });
      },
      saveKey(e) {
        if (e.key == 's' && (e.ctrlKey || e.metaKey) && this.isOpen) {
          e.preventDefault();
          this.save();
        }
      },
      activePreviewMode() {
        this.$emit('enable-preview');
      },
      publishAll() {
        this.$emit('publish-all');
      },
      activeSelectMultipleMode() {
        this.isSelectMultipleFieldsActive = true;
      },
      disableSelectMultipleMode() {
        this.multipleSelectedFields = [];
        this.isSelectMultipleFieldsActive = false;
      },
      createSection() {
        let globalStatus = true;
        const field = _.cloneDeep(this.newFieldObject);
        field.inputType = 'WRAP_SECTION';
        if (this.parentGarInfo && this.$route.name !== 'garment-types') {
          field.parentManufacturerId = this.parentGarInfo.manufacturer.id;
        }
        if (this.$route.name === 'admin-settings') {
          field.storeId = this.storeId;
          field.parentManufacturerId = this.parentGarInfo
            ? this.parentGarInfo.manufacturer.id
            : null;
          globalStatus = false;
          field.parentGarmentTypeId = this.parentGarInfo?.garmentType?.id;
        }
        field.globalStatus = globalStatus;
        field.type = 'DESIGN_OPTION';
        this.$refs.addSectionModal.open(field, 'create-section');
      },
      openLogicModal() {
        let selectedItems = _.cloneDeep(this.multipleSelectedFields);
        selectedItems = selectedItems.map((field) => ({ ...field, logic: '' }));
        this.$refs.editLogicModal.open(selectedItems, 'multi_logic');
      },
      async setLogic(logic) {
        try {
          const options = {
            headers: {
              'Content-Type': 'application/json',
            },
          };
          const requests = this.multipleSelectedFields.map((field) => {
            const reqField = { ...field, logic: logic };
            reqField.parentGarmentTypeId = field.parentGarmentType
              ? field.parentGarmentType.id
              : null;
            if (this.$route.name === 'admin-settings') {
              reqField.storeId = this.storeId;
              reqField.parentManufacturerId = field.parentManufacturer
                ? field.parentManufacturer.id
                : null;
            }
            return this.$http.put(`/field/${reqField.id}`, reqField, options);
          });
          const response = await Promise.all(requests);
          response.forEach((res) => {
            const { field, changes } = res.data;
            this.fieldUpdate(field, changes);
          });
          this.disableSelectMultipleMode();
        } catch (err) {
          const obj = {
            message: `${err.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      updateSection(sectionField) {
        const field = this.fields.find((el) => el.id === sectionField.id);
        this.$refs.addSectionModal.open(field, 'update-section');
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
        if (this.parentGarInfo && this.$route.name !== 'garment-types') {
          field.parentManufacturerId = this.parentGarInfo?.manufacturer?.id;
        } else {
          field.parentManufacturerId = null;
        }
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
            el.wrapSection = field.wrapSection;
            el.sortOrder = field.sortOrder;
            el.charLimit = field.charLimit;
            el.status = field.status;
            el.libraryOptions = field.libraryOptions;
            el.selectedLibraryId = field.selectedLibraryId;
          }
          const change = changes.find((f) => f.fieldId == el.id);
          if (change) {
            el.logic = change.logic;
          }
        });
      },
      async addField(field) {
        if (this.$auth.isGlobalAdmin) {
          this.$set(field, 'createdBy', 'mtmproGlobalAdmin');
        } else if (this.$auth.isStoreOwner) {
          this.$set(field, 'createdBy', 'mtmproStoreOwner');
        } else if (this.$auth.isStoreAdmin) {
          this.$set(field, 'createdBy', 'mtmproStoreAdmin');
        } else {
          this.$set(field, 'createdBy', 'mtmproStoreUser');
        }
        if (field.wrapSection) {
          this.disableSelectMultipleMode();
          this.$set(this.sectionsCollapseIndex, field.id, true);
        }
        if (this.addFieldAfterInSection) {
          const fieldEl = this.fields.find(
            (el) => el.id === this.addFieldAfterInSection.id
          );
          if (fieldEl) {
            fieldEl.parentGarmentTypeId = fieldEl.parentGarmentType
              ? fieldEl.parentGarmentType.id
              : null;
            const arrayEl = JSON.parse(fieldEl.wrapSection);
            arrayEl.splice(field.sortOrder - 1, 0, field.id);
            fieldEl.wrapSection = JSON.stringify(arrayEl);
            const payload = { ...fieldEl };
            const options = {
              headers: {
                'Content-Type': 'application/json',
              },
            };
            await this.$http.put('/field/' + payload.id, payload, options);
            this.$set(
              this.sectionsCollapseIndex,
              this.addFieldAfterInSection.id,
              true
            );
          }
        }
        if (this.addFieldAfter) {
          this.fields.splice(this.addFieldAfter.sortOrder, 0, field);
        } else {
          this.fields.unshift(field);
        }
        this.$emit('updateSortOrder', field);
        this.addFieldAfterInSection = null;
        this.addFieldAfter = null;
        this.multipleSelectedFields = [];
      },
      async openDeleteDialog(field) {
        this.fieldToBeRemoved = field;
        this.loadingUsageCountFieldId = field.id;
        try {
          const res = await this.$http.get(`/field/${field.id}/usage-count`);
          this.$refs.removeModal.open(field.name, res.data.count);
        } catch {
          this.$refs.removeModal.open(field.name, 0);
        } finally {
          this.loadingUsageCountFieldId = null;
        }
      },
      removeField() {
        const field = this.fieldToBeRemoved;
        this.loadingRemove = true;
        this.$emit('deletefield', field);
        this.loadingRemove = false;
        this.fieldToBeRemoved = null;
        this.$refs.removeModal.cancel();
        if (field.id in this.sectionsCollapseIndex) {
          delete this.sectionsCollapseIndex[field.id];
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
        this.$refs.fieldModal.open(field);
      },
      addFieldInbetween(val) {
        this.addFieldAfter = val;
        const field = { ...this.newFieldObject };
        field.options = [...field.options];
        if (val.section) {
          field['sortOrder'] =
            val.subFields[val.subFields.length - 1].sortOrder + 1;
        } else {
          field['sortOrder'] = val.sortOrder + 1;
        }
        this.$refs.fieldModal.open(field);
      },
      addFieldInSection(section, type, subfield = {}) {
        this.addFieldAfterInSection = section;
        const field = { ...this.newFieldObject };
        field.options = [...field.options];
        if (type === 'top') {
          field['sortOrder'] = section.sortOrder + 1;
        } else {
          field['sortOrder'] = subfield.sortOrder + 1;
        }
        this.$refs.fieldModal.open(field);
      },
      updateDragSortOrder() {
        let sortOrder = 1;
        const fieldsMap = new Map(
          this.fields.map((field) => [field.id, field])
        );
        this.sectionFields.forEach((el, index) => {
          this.$set(el, 'sortOrder', sortOrder);
          if (fieldsMap.has(el.id)) {
            this.$set(fieldsMap.get(el.id), 'sortOrder', sortOrder);
          }
          sortOrder++;
          if (el.subFields?.length) {
            el.subFields.forEach((subEl, subIndex) => {
              this.$set(subEl, 'sortOrder', sortOrder);
              if (fieldsMap.has(subEl.id)) {
                this.$set(fieldsMap.get(subEl.id), 'sortOrder', sortOrder);
              }
              sortOrder++;
            });
          }
        });
        this.$emit('updatedSortOrder');
      },
      logicObj(field) {
        const obj = parseLogicString(field.logic);
        obj.option = obj.option.map((opt) => {
          const field = this.fields.find((f) => f.id == opt.fieldId);
          return {
            ...opt,
            fieldName: field ? field.name : '',
          };
        });
        return obj;
      },
      async updateSectionDragSortOrder($event, field) {
        let payload;
        if ($event.added) {
          const { element, newIndex } = $event.added;
          const fieldEl = this.fields.find((el) => el.id === field.id);
          if (fieldEl) {
            const arrayEl = JSON.parse(fieldEl.wrapSection);
            arrayEl.splice(newIndex, 0, element.id);
            fieldEl.wrapSection = JSON.stringify(arrayEl);
            payload = { ...fieldEl };
          }
        } else if ($event.removed) {
          const { element } = $event.removed;
          const fieldEl = this.fields.find((el) => el.id === field.id);
          if (fieldEl) {
            let arrayEl = JSON.parse(fieldEl.wrapSection);
            arrayEl = arrayEl.filter((el) => el !== element.id);
            fieldEl.wrapSection = JSON.stringify(arrayEl);
            payload = { ...fieldEl };
          }
        } else if ($event.moved) {
          const { element, newIndex } = $event.moved;
          const fieldEl = this.fields.find((el) => el.id === element.id);
          if (fieldEl) {
            payload = { ...fieldEl };
          }
        }
        const options = {
          headers: {
            'Content-Type': 'application/json',
          },
        };
        try {
          payload.parentGarmentTypeId = payload.parentGarmentType
            ? payload.parentGarmentType.id
            : null;
          await this.$http.put('/field/' + payload.id, payload, options);
          this.$nextTick(() => {
            this.updateDragSortOrder();
          });
        } catch (err) {
          console.error(err);
        }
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
            manufacturerId: vm.parentGarInfo?.manufacturer?.id ?? null,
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
            manufacturerId: vm.parentGarInfo?.manufacturer?.id ?? null,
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
      updateFieldSection(newField) {
        //create Sections with wrapSectionsIds
        const updatedFields = newField.map((field) => ({
          ...field,
          wrapSection: field.wrapSection ? JSON.parse(field.wrapSection) : null,
        }));
        const fieldsMap = Object.fromEntries(
          updatedFields.map((field) => [field.id, field])
        );
        // Step 3: Identify all referenced IDs
        const referencedIds = new Set();
        updatedFields.forEach((field) => {
          if (field.wrapSection) {
            field.wrapSection?.forEach((id) => referencedIds.add(id));
          }
        });
        this.sectionFields = updatedFields
          .filter((field) => !referencedIds.has(field.id))
          .map((field) => ({
            ...field,
            section: field.wrapSection ? true : false,
            subSection: false,
            parentSectionId: null,
            subFields: field.wrapSection
              ? field.wrapSection
                  .map((id) => {
                    if (fieldsMap[id]) {
                      return {
                        ...fieldsMap[id],
                        section: false,
                        subSection: true,
                        parentSectionId: field.id,
                      };
                    }
                    return null;
                  })
                  .filter(Boolean) // Get referenced fields
              : [],
          }));

        this.sectionFields = this.sectionFields
          .map((section) => ({
            ...section,
            subFields: section.subFields?.length
              ? section.subFields
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((subField, index) => ({
                    ...subField,
                    sortOrderIndex: index + 1,
                  }))
              : [],
          }))
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((section, index) => ({
            ...section,
            sortOrderIndex: index + 1,
          }));
      },
      checkMove(event) {
        const draggedContext = event.draggedContext.element;
        const droppedElement = event.related;
        if (
          draggedContext.wrapSection &&
          droppedElement.classList.contains('section-field')
        ) {
          return false;
        }
        return true;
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
      this.fields.forEach((field) => {
        if (field.inputType === 'WRAP_SECTION' || field.wrapSection) {
          this.$set(this.sectionsCollapseIndex, field.id, true);
        }
      });
    },
  };
</script>

<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>
