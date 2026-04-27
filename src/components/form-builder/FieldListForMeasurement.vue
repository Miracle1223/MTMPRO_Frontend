<template>
  <v-col col="12" class="col-xs-11 col-md-8 col-sm-10" style="margin: 0 auto">
    <!-- highlight hint div -->
    <div
      class="highlight-hint"
      @mouseenter="highlightHint = true"
      @mouseleave="highlightHint = false"
    ></div>
    <!-- global admin button -->
    <v-card
      outlined
      v-if="$auth.isGlobalAdmin && !isGarmentTypePage && !isGlobal"
      class="mb-7 pa-4"
    >
      <v-icon class="mr-4" color="grey" size="20">mdi-earth</v-icon>

      <v-btn
        v-if="$auth.isGlobalAdmin"
        @click="$refs.copyFieldModal.open()"
        :block="$vuetify.breakpoint.xs"
        color="orange darken-3"
        outlined
      >
        <v-icon size="16" left>mdi-content-duplicate</v-icon>
        Copy Entire Form
      </v-btn>
    </v-card>

    <!-- Preview Scroll button -->
    <div
      class="preview-sticky"
      v-if="
        $vuetify.breakpoint.smAndUp &&
        (topFields.length !== 0 ||
          mainFields.length !== 0 ||
          curSectionFields.length !== 0)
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
    <v-btn
      v-if="$vuetify.breakpoint.xsOnly"
      outlined
      color="primary"
      @click="createNewField(true)"
      @mouseover="hideFieldHint = false"
      @mouseout="hideFieldHint = true"
    >
      <v-icon left size="16">mdi-plus</v-icon>
      Add Field
    </v-btn>
    <!-- display posture switch -->

    <!-- Body Profile Section -->
    <v-card class="mt-5 mb-12" :style="hideFieldHint ? 'overflow: hidden' : ''">
      <v-card-title class="d-flex align-center">
        Body Profile Section
      </v-card-title>
      <v-card-subtitle class="caption grey--text mt-n2">
        For posture and shoulder assessments that automatically repeat on
        enabled garments
      </v-card-subtitle>
      <v-card-text>
        <v-switch
          inset
          dense
          color="primary darken-1"
          hide-details
          v-model="isDisplayPostureField"
          class="posture-switch mt-0 pt-0"
          @click="handleToggleSection(null)"
        >
          <template v-slot:label>
            <!-- Body Profile section notice -->
            <v-card-text class="pa-0">
              <div>
                Display repeated section for
                {{ manufacturerName }}
                <span style="text-transform: lowercase">{{ garmentType }}</span>
              </div>
            </v-card-text>
          </template>
        </v-switch>
      </v-card-text>
      <!-- Empty State -->
      <template v-if="isDisplayPostureField">
        <v-card flat v-if="topFields.length === 0">
          <v-card-text>
            <v-btn color="primary" outlined @click="createNewField(true)">
              <v-icon left size="16">mdi-plus</v-icon>
              Add Field
            </v-btn>
            <v-btn text @click="handleToggleSection(false)" class="ml-2">
              Hide Section
            </v-btn>
          </v-card-text>
        </v-card>
        <v-list
          class="py-0 field-list"
          @mouseenter="highlightHint = false"
          v-if="topFields.length !== 0"
          :class="{ 'drag-cursor': drag || dragItem }"
        >
          <!-- Add Field Icon (Top) - Body Profile Section -->
          <div
            v-if="topFields.length !== 0"
            class="add-field-target"
            @mouseenter="
              hoverTopField = true;
              highlightHint = true;
            "
            @mouseleave="
              hoverTopField = false;
              highlightHint = false;
            "
            @click="createNewField(true)"
          ></div>
          <div
            v-if="topFields.length !== 0"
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
              :class="{ 'hover-icon': !dragItem && !drag }"
            >
              mdi-plus-box
            </v-icon>
            <v-fade-transition>
              <div class="divider" v-show="hoverTopField"></div>
            </v-fade-transition>
          </div>
          <draggable
            :list="topFields"
            animation="200"
            v-bind="{ animation: 200, scroll: true }"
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
            @change="updateDragSortOrderTopFields"
          >
            <!-- <transition-group name="field" tag="div"> -->
            <!-- Form Fields -->
            <div v-for="field in topFields" :key="field.id" class="field">
              <!-- Field Item - Body Profile Section -->
              <FieldListItem
                :field="field"
                :drag="drag"
                :dragItem="dragItem"
                :clonedField="clonedField"
                :isLogicField="isLogicField"
                :logicObj="logicObj(field)"
                :fields="topFields"
                :loadingUsageCount="loadingUsageCountFieldId === field.id"
                @edit-field="editField"
                @copy-field="copyField"
                @update-drag-item="dragItem = $event"
                @open-delete-dialog="openDeleteDialog"
                @preview-field="previewField"
              />
              <!-- Add Item Between Fields -->
              <AddItemBetween
                :fieldId="field.id"
                :dragItem="dragItem"
                :drag="drag"
                :highlightHint.sync="highlightHint"
                :hoverAddField.sync="hoverAddField"
                @add-field="addFieldInbetween(field, true)"
              />
            </div>
            <!-- </transition-group> -->
          </draggable>
        </v-list>
      </template>
      <v-overlay v-model="fieldModalOpened"></v-overlay>
      <!-- Delete Body Profile Section -->
      <dialog-delete-item
        :isLoading="loadingRemove"
        :item="'field'"
        @remove="removeField()"
        ref="removeModal"
      />
    </v-card>

    <!-- mobile add button -->
    <div>
      <v-btn
        v-if="$vuetify.breakpoint.xsOnly"
        outlined
        color="primary"
        id="newFieldDialog"
        @click="createNewField(false)"
        @mouseover="hideFieldHint = false"
        @mouseout="hideFieldHint = true"
      >
        <v-icon left size="16">mdi-plus</v-icon>
        Add Field
      </v-btn>
    </div>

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
        <!-- Tab Chips -->
        <v-chip-group
          v-if="sections.length"
          v-model="sectionId"
          @change="handleChangeSection"
          row
          class="ml-3 tab-chips"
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
              color="formBuilderTabs"
              :ripple="false"
              label
            >
              <v-icon
                class="handle move"
                size="18"
                left
                :color="
                  sectionId === section.id
                    ? 'rgba(255,255,255,0.5)'
                    : 'grey lighten-1'
                "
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
        @click="$refs.addMeasurementFieldModal.open(false)"
        :block="$vuetify.breakpoint.xs"
        text
      >
        <v-icon size="16" left v-if="$vuetify.breakpoint.smAndUp">
          mdi-content-duplicate
        </v-icon>
        Copy fields from different form
      </v-btn>
    </div>
    <!-- Bottom Field List -->
    <v-card class="mt-6 mb-12" :style="hideFieldHint ? 'overflow: hidden' : ''">
      <v-card-title>{{ garmentType }} Measurements</v-card-title>
      <v-card-subtitle class="caption grey--text mt-n2">
        For measurements unique to the
        {{ manufacturerName }}
        {{ garmentType }}. Additional options can be configured in the
        Manufacturer Settings.
      </v-card-subtitle>
      <draggable
        :list="bottomFields"
        animation="200"
        v-bind="{ animation: 200, scroll: true }"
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
          <div v-for="(field, index) in bottomFields" :key="field.id">
            <div v-if="field.isSection">
              <!-- To add Item at top -->
              <div v-if="index == 0">
                <AddItemBetween
                  :fieldId="topFieldHighlightId"
                  :dragItem="dragItem"
                  :drag="drag"
                  :highlightHint.sync="highlightHint"
                  :hoverAddField.sync="hoverAddField"
                  @add-field="createNewField(false, true)"
                />
              </div>
              <v-card tile flat v-if="curSection" class="sub-field">
                <v-toolbar dense color="formBuilderTabs" dark>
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
                    <v-card-text class="pa-0">
                      <v-chip
                        small
                        label
                        dark
                        class="mr-3"
                        color="rgba(255,255,255,.12)"
                      >
                        Tab
                      </v-chip>
                      <span class="sub-field-title">{{ sectionName }}</span>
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
                    <div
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
                    </div>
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
                            :loadingUsageCount="
                              loadingUsageCountFieldId === secFields.id
                            "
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
                v-if="mainFields.length !== 0"
                :class="{ 'drag-cursor': drag || dragItem }"
              >
                <!-- Add Field Between (top) -->
                <div v-if="index && bottomFields[index - 1].isSection">
                  <AddItemBetween
                    :fieldId="bottomFields[index - 1].id"
                    :dragItem="dragItem"
                    :drag="drag"
                    :highlightHint.sync="highlightHint"
                    :hoverAddField.sync="hoverAddField"
                    @add-field="addFieldInbetween(bottomFields[index - 1])"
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
                    @add-field="createNewField(false, true)"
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
                    :loadingUsageCount="loadingUsageCountFieldId === field.id"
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
                    @add-field="addFieldInbetween(field)"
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
                <v-btn outlined color="primary" @click="createNewField(false)">
                  <v-icon left size="16">mdi-plus</v-icon>
                  Add Field
                </v-btn>
              </v-card-text>
            </v-card>
          </div>
        </transition-group>
      </draggable>
      <v-overlay v-model="fieldModalOpened"></v-overlay>
      <copy-measurement-field-modal
        ref="copyFieldModal"
        @apply-measurement="applyMeasurementFields"
      ></copy-measurement-field-modal>

      <add-measurement-field-modal
        ref="addMeasurementFieldModal"
        @apply-measurement-field="applyMeasurementField"
        @apply-measurement-fields="applyMultipleMeasurementField"
      ></add-measurement-field-modal>

      <!-- Add/Edit Field Modal -->
      <field-modal
        ref="fieldModal"
        :fields="fields"
        :form="!isGarmentTypePage ? form : null"
        :topFields="topFields"
        @fieldCreated="addField"
        @fieldUpdated="fieldUpdate"
      ></field-modal>

      <!-- Add Tab Section Modal -->
      <add-section-modal
        ref="addSectionModal"
        :formId="formId"
        @update-section="handleUpdateSection"
      />

      <!-- Delete Field Modal -->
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
  import CopyMeasurementFieldModal from '@/components/form-builder/CopyMeasurementFieldModal';
  import AddMeasurementFieldModal from '@/components/form-builder/AddMeasurementFieldModal';
  import { inputTypeMap } from '@/utils/utils';
  import draggable from 'vuedraggable';
  import { mapGetters } from 'vuex';
  import _ from 'lodash';
  import checkApp from '@/utils/checkApp';
  import AddSectionModal from '@/components/form-builder/AddSectionModal.vue';
  import { parseLogicString } from '@/utils/logicUtils';
  import StickyButtons from './StickyButtons.vue';

  export default {
    mixins: [checkApp],
    components: {
      FieldModal,
      draggable,
      DialogDeleteItem,
      AddSectionModal,
      AddMeasurementFieldModal,
      CopyMeasurementFieldModal,
      FieldListItem,
      AddItemBetween,
      StickyButtons,
    },
    props: {
      fields: {
        type: Array,
        default: () => [],
      },
      mainFields: {
        type: Array,
        default: () => [],
      },
      sectionFields: {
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
      form: {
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
        topFieldHighlightId: _.uniqueId('topField'),
        isDisplayPostureField: false,
        drag: false,
        highlightHint: false,
        dragItem: false,
        hoverMenu: false,
        loadingRemove: false,
        fieldToBeRemoved: null,
        fieldModalOpened: false,
        fieldId: null,
        hoverAddField: false,
        addFieldAfter: null,
        hideFieldHint: false,
        hoverTopField: false,
        hoverTopField1: false,
        loadingUsageCountFieldId: null,
        hoverSectionField: false,
        clonedField: null,
        isCloned: false,
        sectionId: null,
        isInitialSectionSet: false,
        bottomFields: [],
        sections: [],
        curSectionFields: [],
        isDeleting: false,
        toggleSection: '',
        forMeasurement: true,
      };
    },
    async mounted() {
      this.isDisplayPostureField = this.isDisplayPostureFieldValue;
      if (!this.isGarmentTypePage) await this.fetchFormById();
      else {
        this.handleUpdateSection(this.form);
        // this.setInitialSection();
      }
      this.bottomFields = this.mainFields.map((field) => {
        field.isSection = false;
        return field;
      });
      this.updateBottomFields();
      this.updateDragSortOrder();

      // watch fieldmodal is open property to conditionally add an overlay, given that nav drawer inside of modal doesnt work properly
      this.$watch(
        () => {
          return this.$refs.fieldModal.isOpen;
        },
        (v) => {
          this.fieldModalOpened = v;
        }
      );
      this.setOverflowOnVWindow();
    },
    computed: {
      ...mapGetters(['isLogicField', 'storeId', 'parentGarInfo', 'isGlobal']),
      isGarmentTypePage() {
        return this.$route.name === 'garment-types';
      },
      curSection() {
        return this.sections.find((el) => el.id === this.sectionId);
      },
      sectionName() {
        return this.curSection ? this.curSection.name : '';
      },
      isAnyDraft() {
        const checkDraftInFields = (fieldsArray) => {
          return fieldsArray.some((field) => {
            const isFieldDraft = field.status === 'draft';

            const hasDraftOptions =
              Array.isArray(field.options) &&
              field.options.some((option) => option.status === 'draftItem');

            return isFieldDraft || hasDraftOptions;
          });
        };

        return (
          checkDraftInFields(this.fields) || checkDraftInFields(this.topFields)
        );
      },
    },
    methods: {
      previewField(field) {
        this.$emit('preview-form', field);
      },
      setOverflowOnVWindow() {
        const vWindowElement = document.querySelector('.v-window');
        if (vWindowElement) {
          vWindowElement.style.overflow = 'auto';
        }
      },
      saveKey(e) {
        if (e.key == 's' && (e.ctrlKey || e.metaKey) && this.isOpen) {
          e.preventDefault();
          this.save();
        } else return;
      },
      activePreviewMode() {
        this.$emit('enable-preview');
      },
      publishAll() {
        this.$emit('publish-all');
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
        let fields = field.isTopField ? [...this.topFields] : [...this.fields];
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
        if (field.isTopField) {
          if (this.addFieldAfter) {
            this.topFields.splice(this.addFieldAfter.sortOrder, 0, field);
          } else {
            this.topFields.unshift(field);
          }
        } else {
          if (!field.sectionId) {
            if (this.addFieldAfter) {
              this.mainFields.splice(this.addFieldAfter.sortOrder, 0, field);
              this.bottomFields.splice(this.addFieldAfter.sortOrder, 0, field);
            } else {
              this.mainFields.unshift(field);
              this.bottomFields.splice(field.sortOrder - 1, 0, field);
            }
          } else {
            if (this.addFieldAfter) {
              this.curSectionFields.splice(
                this.addFieldAfter.sortOrder,
                0,
                field
              );
              const index = this.sectionFields.indexOf(this.addFieldAfter);
              if (index !== -1) {
                this.sectionFields.splice(index + 1, 0, field);
              } else {
                this.sectionFields.unshift(field);
              }
            } else {
              this.curSectionFields.unshift(field);
              this.sectionFields.unshift(field);
            }
          }
        }
        this.fields.unshift(field);
        this.updateDragSortOrder();
        this.addFieldAfter = null;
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
      async removeField() {
        const field = _.cloneDeep(this.fieldToBeRemoved);
        this.fieldToBeRemoved = null;
        this.loadingRemove = true;
        await this.$emit('deletefield', field);
      },
      deleteMeasurementField(success, field) {
        this.loadingRemove = false;
        this.$refs.removeModal.cancel();
        if (success) {
          this.bottomFields = this.bottomFields.filter(
            (f) => f.id !== field.id
          );
          this.$refs.removeModal.cancel();
          this.updateDragSortOrder();
        } else {
          this.$root.openSnackbar({
            message: 'Failed to delete field',
            color: 'error',
          });
        }
      },
      createNewField(isTopField = false, top = false) {
        const field = { ...this.newFieldObject, isTopField };
        field.options = [...field.options];
        if (!isTopField && !top)
          field.sortOrder = this.bottomFields?.length + 1;
        this.$refs.fieldModal.open(field);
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
      addFieldInbetween(val, isTopField = false) {
        this.addFieldAfter = val;
        const field = { ...this.newFieldObject, isTopField };
        field.options = [...field.options];
        field['sortOrder'] = val.sortOrder + 1;
        this.$refs.fieldModal.open(field);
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
      updateDragSortOrder() {
        this.bottomFields.forEach((el, index) => {
          if (el.isSection) {
            this.handleSectionSortOrderChange(index + 1);
          }
          {
            el.sectionId = null;
          }
          el.sortOrder = index + 1;
        });
        const updatedMainFields = this.bottomFields.filter(
          (el) => !el.isSection
        );
        this.$emit('updateMainFields', updatedMainFields);
        this.$emit('updatedSortOrder');
      },
      updateDragSortOrderTopFields() {
        this.topFields.forEach((el, index) => {
          el.sortOrder = index + 1;
        });
        this.$emit('updatedSortOrder');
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
        this.$emit('updatedSortOrder');
      },
      async applyMeasurementFields(formId, isCopyTopFields) {
        const vm = this;
        try {
          const ids = vm.fields.map((field) => field.id);
          if (isCopyTopFields) {
            ids.push(...vm.topFields.map((field) => field.id));
          }
          let globalStatus = true;
          if (vm.$route.name === 'admin-settings') {
            globalStatus = false;
          }
          const payload = {
            ids,
            formId,
            curFormId: vm.formId,
            storeId: vm.storeId,
            manufacturerId: vm.parentGarInfo.manufacturer.id,
            garmentTypeId: vm.newFieldObject.parentGarmentTypeId,
            globalStatus,
            isCopyTopFields,
          };
          await vm.$http.post('/forms/apply-measurement', payload);
          vm.$emit('fetch-fields');
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async handleToggleSection(isDisplay = null) {
        const newDisplayValue = isDisplay
          ? isDisplay
          : this.isDisplayPostureField;
        const url = this.isGarmentTypePage
          ? `/garment-types/${this.formId}/show-default-form`
          : `/forms/display-posture-section/${this.formId}`;
        try {
          await this.$http.post(url, {
            isDisplayPostureField: newDisplayValue,
          });
          // Update the local state
          if (isDisplay !== null) {
            this.isDisplayPostureField = newDisplayValue;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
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
      async handleUpdateSectionOrder() {
        const vm = this;
        try {
          vm.isDeleting = true;
          const type = this.isGarmentTypePage ? 'garment-types' : 'forms';
          const resp = await vm.$http.put(
            `/${type}/measurement-section/order/${this.formId}`,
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
      handleUpdateSection(formData) {
        this.toggleSection = formData?.toggleSection;
        this.isDisplayPostureField = formData?.isDisplayPostureField;
        this.form.toggleSection = formData?.toggleSection;
        this.updateSection(formData?.toggleSection);
        this.updateBottomFields();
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
      updateBottomFields() {
        // includes fields & section fields
        const updatedMainFields = this.bottomFields.filter(
          (field) => !field.isSection
        );
        if (this.curSection) {
          updatedMainFields.splice(
            this.curSection.sortOrder - 1,
            0,
            this.curSection
          );
        }
        this.bottomFields = updatedMainFields;
      },
      handleEditSection() {
        const type = this.isGarmentTypePage ? 'garment-types' : 'forms';
        this.$refs.addSectionModal.open(type, 'update_section', {
          id: this.curSection.id,
          name: this.sectionName,
        });
      },
      async deleteSection() {
        try {
          this.isDeleting = true;
          const type = this.isGarmentTypePage ? 'garment-types' : 'forms';
          const resp = await this.$http.post(
            `/${type}/measurement-section/delete/${this.formId}/${this.curSection.id}`,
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
      setInitialSection() {
        if (!this.isInitialSectionSet && this.sections?.length) {
          this.sectionId = this.sections.filter((el) => el.selected)[0]?.id;
          this.curSectionFields = this.sectionFields.filter(
            (el) => el.sectionId === this.sectionId
          );
          this.isInitialSectionSet = true;
        }
      },
      async fetchFormById() {
        try {
          const resp = await this.$http.get(`/forms/${this.formId}`);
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
          const type = this.isGarmentTypePage ? 'garment-types' : 'forms';
          const resp = await this.$http.put(
            `/${type}/measurement-section/${this.formId}/${this.sectionId}`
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
      async handleSectionSortOrderChange(sortOrder) {
        try {
          const type = this.isGarmentTypePage ? 'garment-types' : 'forms';
          const resp = await this.$http.put(
            `/${type}/measurement-section/sort/${this.formId}/${this.sectionId}/${sortOrder}`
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

<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>
<style scoped lang="scss">
  // Tab Section
  .tab-chips::v-deep {
    .v-chip {
      box-shadow: none;
    }

    // .v-slide-item--active,
    .sortable-drag,
    .sortable-chosen,
    .sortable-ghost {
      box-shadow: none !important;

      &:before {
        background: none;
      }

      &.v-chip--active {
        background: var(--v-formBuilderTabs-base) !important;
        color: white !important;
      }
    }

    .move.handle {
      cursor: ew-resize;
      margin-right: 4px;
    }
  }

  .section-card::v-deep {
    border: 2px solid var(--v-formBuilderTabs-base);
  }

  .theme--light.v-chip--active::before {
    opacity: 0;
  }

  .posture-switch::v-deep {
    .v-input__slot {
      align-items: flex-start;

      .v-input--selection-controls__input {
        margin-top: 3px;
      }
    }
  }

  .nudge-section-icon {
    margin-left: -2px !important; // adjusts hover icon on left for border in tab section
  }
</style>
