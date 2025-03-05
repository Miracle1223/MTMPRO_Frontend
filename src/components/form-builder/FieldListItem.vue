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
              <v-card-text class="d-flex flex-column">
                <div class="d-flex align-center mb-3">
                  <v-icon size="16" class="mr-2">
                    {{
                      logicObj.isVisible
                        ? 'mdi-eye-outline'
                        : 'mdi-eye-off-outline'
                    }}
                  </v-icon>
                  {{ logicObj.isVisible ? 'Show' : 'Hide' }} by default
                </div>
                <div class="d-flex align-start" style="margin-bottom: 6px">
                  <div style="margin-top: -1px">
                    <v-icon size="16" class="mr-2">
                      {{
                        logicObj.isVisible
                          ? 'mdi-eye-off-outline'
                          : 'mdi-eye-outline'
                      }}
                    </v-icon>
                  </div>
                  <div style="line-height: 2.2; margin-top: -8px">
                    {{ logicObj.isVisible ? 'Hide' : 'Show' }} if
                    <v-chip small class="py-0" style="margin: -2px 4px 0 4px">
                      {{ logicObj.fieldName }}
                    </v-chip>
                    <span style="margin-right: 2px">
                      {{
                        logicObj.isChosen == 3 || logicObj.isChosen == 1
                          ? 'is'
                          : logicObj.isChosen == 2
                          ? 'is not'
                          : ''
                      }}
                    </span>
                    <span
                      v-for="(option, index) in computedOptions"
                      :key="index"
                    >
                      <v-chip small outlined style="margin: -2px 4px 0 0">
                        {{ option }}
                      </v-chip>
                      <span
                        v-if="index < computedOptions.length - 1"
                        style="margin-right: 4px"
                      >
                        or
                      </span>
                    </span>
                  </div>
                </div>
                <div class="d-flex align-center">
                  <v-icon size="16" class="mr-2">
                    mdi-file-document-outline
                  </v-icon>

                  {{
                    logicObj.isAlwaysVisible
                      ? 'Always show on finished order'
                      : 'Display on finished order depending on logic'
                  }}
                </div>
              </v-card-text>
            </v-card>
          </v-menu>
          <!-- Field Name -->
          <div :style="field.mfCode ? ' marginBottom: -3px' : ''">
            <div>
              <span :class="{ 'bold-title': field.inputType == 'SECTION' }">
                {{ field.name }}
              </span>
              <span v-if="field.required" style="margin-left: 1px">*</span>
              <span v-if="clonedField">(cloned)</span>
            </div>
            <div class="caption">{{ field.mfCode }}</div>
          </div>
        </v-list-item-title>
        <div class="chip-wrapper">
          <v-chip
            class="text-capitalize grey--text px-2 ml-auto"
            color="grey lighten-4"
            label
            small
            v-if="displayMeasurementType(field)"
          >
            <span
              v-if="
                field.inputType === 'NUMERIC' &&
                field.measurementType !== 'Other'
              "
            >
              {{ field.measurementType }}
            </span>
            <span v-else-if="field.inputType === 'NUMERIC_ALLOWANCE'">
              Skin +
            </span>
          </v-chip>
        </div>
      </div>
    </v-list-item-content>

    <!-- field type display logic -->
    <v-list-item-content v-if="$vuetify.breakpoint.smAndUp">
      <v-list-item-title class="grey--text">
        {{ displayFieldType(field) }}
      </v-list-item-title>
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
      <v-btn icon small @click="openDeleteDialog" color="error">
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
      <v-btn icon small @click="openDeleteDialog" color="error">
        <v-icon size="15" color="error">mdi-trash-can-outline</v-icon>
      </v-btn>
    </v-list-item-icon>
  </v-list-item>
</template>

<script>
  import checkApp from '@/utils/checkApp';

  export default {
    mixins: [checkApp],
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
      computedOptions() {
        // If it's a single string, wrap it in an array
        if (typeof this.logicObj.optionName === 'string') {
          return [this.logicObj.optionName];
        }
        // If it's already an array, just return it
        if (Array.isArray(this.logicObj.optionName)) {
          return this.logicObj.optionName;
        }
        // Fallback
        return [];
      },
    },
    methods: {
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
          (field.inputType === 'NUMERIC' &&
            field.measurementType &&
            field.measurementType !== 'Other') ||
          field.inputType === 'NUMERIC_ALLOWANCE'
        );
      },
      displayFieldType(field) {
        const types = {
          ALPHA_NUM: 'Text',
          TEXT: 'Formatted Notes',
          SINGLE_SELECT: 'Select One',
          MULTI_SELECT: 'Select Many',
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
    margin-right: 6px;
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
</style>
