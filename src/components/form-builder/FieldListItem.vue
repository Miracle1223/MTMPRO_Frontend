<template>
  <v-list-item
    class="form-item d-flex align-center pr-4"
    :class="{ cursor: dragItem, 'hover-color': !drag }"
    v-on="isSelectFieldActive ? { click: toggleCheckboxSelection } : {}"
    :ripple="false"
  >
    <v-fade-transition hide-on-leave>
      <v-list-item-icon v-if="isSelectFieldActive" key="1">
        <v-simple-checkbox
          :value="isCheckboxSelected()"
          @click="toggleCheckboxSelection"
          class="checkbox"
          color="primary"
        ></v-simple-checkbox>
      </v-list-item-icon>
      <v-list-item-icon
        v-else
        key="2"
        :class="{
          'hover-toggle': !isIos && !isMobile,
          hide: drag,
        }"
        @mousedown="startDragItem"
        @mouseup="stopDragItem"
        @mouseleave="stopDragItem"
      >
        <v-icon class="handle move" size="22" color="grey">
          mdi-drag-vertical
        </v-icon>
      </v-list-item-icon>
    </v-fade-transition>

    <v-list-item-content class="py-0 name-content-wrapper">
      <div class="d-flex flex-row align-center">
        <v-list-item-title
          :class="field.measurementType ? 'name-title-wrapper' : ''"
          class="grey--text text--darken-3 d-flex align-center"
        >
          <!-- Logic icon and menu -->
          <v-menu
            v-model="isLogicMenuOpen"
            right
            offset-x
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
                :class="[
                  'align-self-center logic-chip',
                  { 'logic-chip-hovered': isLogicMenuOpen },
                ]"
              >
                <v-icon size="17" v-on="on" color="grey lighten-1">
                  mdi-tournament
                </v-icon>
              </v-chip>
            </template>
            <v-card>
              <v-card-text>
                <LogicDescription :logicObj="logicObj" :fields="fields" />
              </v-card-text>
            </v-card>
          </v-menu>
          <!-- Field Name -->
          <div :style="field.mfCode ? ' marginBottom: -3px' : ''">
            <div>
              <span :class="{ 'bold-title': field.inputType == 'SECTION' }">
                {{ field.name }}
              </span>
              <span
                v-if="field.required"
                style="margin-left: -1px"
                class="error--text"
              >
                *
              </span>
              <span v-if="clonedField">(cloned)</span>
              <ItemListChip
                v-if="field.status === 'draft'"
                name="Draft Field"
                color="draft"
                class="ml-1"
              />
              <ItemListChip
                v-if="
                  field.options &&
                  field.options.some((option) => option.status === 'draftItem')
                "
                name="Draft Items"
                color="draft"
                class="ml-1"
              />
            </div>
            <div class="caption">{{ field.mfCode }}</div>
          </div>
        </v-list-item-title>
      </div>
    </v-list-item-content>

    <!-- field type display logic -->
    <v-list-item-content v-if="$vuetify.breakpoint.smAndUp">
      <div class="d-flex flex-row align-center">
        <v-list-item-title class="grey--text" style="flex: none">
          {{ displayFieldType(field) }}
        </v-list-item-title>
        <div class="chip-wrapper" v-if="displayMeasurementType(field)">
          <v-chip
            class="text-capitalize grey--text px-2 ml-auto"
            color="grey lighten-4"
            label
            small
          >
            <span v-if="field.inputType === 'NUMERIC'">
              {{ field.measurementType }}
            </span>
            <span v-else-if="field.inputType === 'NUMERIC_ALLOWANCE'">
              Skin +
            </span>
          </v-chip>
        </div>
      </div>
    </v-list-item-content>

    <!-- action buttons for desktop -->
    <v-list-item-icon
      v-if="$vuetify.breakpoint.smAndUp"
      :class="{
        'hover-toggle': !isIos && !isMobile,
        hide: drag || dragItem || isSelectFieldActive,
      }"
      class="field-buttons"
    >
      <v-btn class="mr-2" @click="editField(field)" small>
        <v-icon left size="14">mdi-pencil</v-icon>
        Edit
      </v-btn>
      <v-btn class="mr-2" @click="copyField(field)" small>
        <v-icon left size="14">mdi-content-copy</v-icon>
        Clone
      </v-btn>
      <v-tooltip v-if="isPreviewDisabled(field)" bottom max-width="200">
        <template v-slot:activator="{ on, attrs }">
          <!-- wrap because disabled buttons don't emit hover/focus -->
          <div v-bind="attrs" v-on="on">
            <v-btn class="mr-2 preview-btn" small :disabled="true">
              <v-icon size="14">mdi-eye</v-icon>
            </v-btn>
          </div>
        </template>
        {{ previewDisabledReason(field) }}
      </v-tooltip>

      <!-- Enabled state -->
      <v-btn v-else class="mr-2 preview-btn" small @click="previewField(field)">
        <v-icon size="14">mdi-eye</v-icon>
      </v-btn>
      <v-btn
        icon
        small
        @click="openDeleteDialog"
        color="error"
        :loading="loadingUsageCount"
      >
        <v-icon size="15" color="error">mdi-trash-can-outline</v-icon>
      </v-btn>
    </v-list-item-icon>

    <!-- action buttons for mobile -->
    <v-list-item-icon v-else-if="$vuetify.breakpoint.xs">
      <v-btn icon small @click="copyField(field)">
        <v-icon size="14">mdi-content-copy</v-icon>
      </v-btn>
      <v-btn icon small @click="editField(field)">
        <v-icon size="14">mdi-pencil</v-icon>
      </v-btn>
      <v-btn
        icon
        small
        @click="openDeleteDialog"
        color="error"
        :loading="loadingUsageCount"
      >
        <v-icon size="15" color="error">mdi-trash-can-outline</v-icon>
      </v-btn>
    </v-list-item-icon>
  </v-list-item>
</template>

<script>
  import checkApp from '@/utils/checkApp';
  import LogicDescription from '@/components/form-builder/LogicDescription';
  import ItemListChip from './ItemListChip.vue';

  export default {
    mixins: [checkApp],
    components: {
      LogicDescription,
      ItemListChip,
    },
    props: {
      field: {
        type: Object,
        required: true,
      },
      logicObj: {
        type: Object,
        default: () => {},
      },
      drag: Boolean,
      dragItem: Boolean, // Pass from parent
      clonedField: Object,
      isLogicField: Boolean,
      isSelectFieldActive: {
        type: Boolean,
        default: () => false,
      },
      allSelectedCheckedFields: {
        type: Array,
        default: () => [],
      },
      fields: {
        type: Array,
        default: () => [],
      },
      loadingUsageCount: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        isLogicMenuOpen: false,
      };
    },
    computed: {
      localDragItem: {
        get() {
          return this.dragItem;
        },
        set(value) {
          this.$emit('update-drag-item', value); // Emit event to parent to update dragItem
        },
      },
    },
    methods: {
      isPreviewDisabled(field) {
        return Boolean(
          field?.logic ||
            field?.isReadonlyField ||
            ['SECTION', 'TRY_ON_SIZE', 'FIXED_VALUE'].includes(field?.inputType)
        );
      },
      previewDisabledReason(field) {
        if (field?.logic)
          return 'Preview is not available for fields with logic.';
        if (field?.inputType === 'SECTION')
          return 'Section Headers cannot be previewed.';
        if (field?.inputType === 'TRY_ON_SIZE')
          return 'Try-On Size fields cannot be previewed.';
        if (field?.inputType === 'FIXED_VALUE')
          return 'Fixed Value fields cannot be previewed.';
        if (field?.isReadonlyField)
          return 'Read Only fields cannot be previewed.';
        return 'Preview is not available.';
      },
      isCheckboxSelected() {
        return this.allSelectedCheckedFields?.some(
          (field) => field.id === this.field.id
        );
      },
      toggleCheckboxSelection() {
        const index = this.allSelectedCheckedFields?.findIndex(
          (field) => field.id === this.field.id
        );
        let newCheckedItems = [];
        if (index !== -1) {
          newCheckedItems = this.allSelectedCheckedFields?.filter(
            (_, i) => i !== index
          );
          this.$emit('update-selected-item', newCheckedItems);
        } else {
          newCheckedItems = [...this.allSelectedCheckedFields, this.field];
          newCheckedItems.sort((a, b) => a.sortOrder - b.sortOrder);
          this.$emit('update-selected-item', newCheckedItems);
        }
      },
      startDragItem() {
        this.localDragItem = true; // Use local computed property
      },
      stopDragItem() {
        this.localDragItem = false; // Use local computed property
      },
      displayMeasurementType(field) {
        return (
          (field.inputType === 'NUMERIC' && field.measurementType) ||
          field.inputType === 'NUMERIC_ALLOWANCE'
        );
      },
      displayFieldType(field) {
        const types = {
          ALPHA_NUM: 'Text',
          TEXT: 'Formatted Notes',
          SINGLE_SELECT: 'Select One',
          MULTI_SELECT: 'Select Many',
          TRIMMING_LIBRARY: 'Trimming Library',
          NUMERIC: 'Measurement',
          BOOLEAN: 'Checkbox',
          SECTION: 'Section Header',
          NUMERIC_ALLOWANCE: 'Skin + Allowance',
          TRY_ON_ADJUSTMENT: 'Try-on ± Adjustment',
          FIXED_VALUE: 'Fixed Value',
          ALTERATION_TYPE: 'Alteration',
        };
        return types[field.inputType] || '';
      },
      editField(field) {
        this.$emit('edit-field', field);
      },
      previewField(field) {
        this.$emit('preview-field', field);
      },
      copyField(field) {
        this.$emit('copy-field', field);
      },
      openDeleteDialog() {
        this.$emit('open-delete-dialog', this.field); // Emit event to parent with field data
      },
    },
  };
</script>

<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>

<style lang="scss" scoped>
  .name-content-wrapper::v-deep {
    min-width: max(36%, 174px);
  }
  .name-title-wrapper::v-deep {
    max-width: max(70%, 170px);
  }
  ::v-deep .chip-wrapper {
    min-width: 64px;
    margin-left: 6px;
  }
  // .hide::v-deep {
  //   opacity: 0;
  // }
  .v-list-item.form-item {
    min-height: 54px;
    height: 54px !important;
    padding-left: 20px;
    padding-right: 20px;

    .hover-toggle {
      visibility: hidden;
    }

    &:not(.hide):hover .hover-toggle {
      visibility: visible;
    }
  }
  .bold-title {
    font-weight: 600;
    font-size: 0.9rem;
  }
  .checkbox::v-deep {
    margin: -3px 0 0 -4px;
  }
  .preview-btn {
    min-width: 22px !important;
  }
</style>
