<template>
  <v-list-item
    class="form-item d-flex align-center pr-4"
    :class="{ cursor: dragItem, 'hover-color': !drag }"
  >
    <v-list-item-icon
      :class="{
        'hover-toggle': !isIos && !isMobile,
        hide: drag,
      }"
      @mousedown="startDragItem"
      @mouseup="stopDragItem"
      @mouseleave="stopDragItem"
    >
      <v-icon class="handle move" size="22" color="grey"
        >mdi-drag-vertical</v-icon
      >
    </v-list-item-icon>

    <v-list-item-content
      class="py-0"
      :class="{ 'field-name-content': $vuetify.breakpoint.mdAndUp }"
    >
      <div class="d-flex flex-row">
        <v-tooltip bottom>
          <template v-slot:activator="{ on }">
            <div v-show="field.logic && isLogicField" class="align-self-center">
              <v-icon left size="21" v-on="on" class="logic-icon"
                >mdi-call-merge</v-icon
              >
            </div>
          </template>
          <span>Logic Enabled</span>
        </v-tooltip>
        <v-list-item-title
          class="grey--text text--darken-3 d-flex align-center"
        >
          <div
            :style="[
              field.measurementType ? { width: '70%' } : {},
              field.mfCode ? { marginBottom: '-3px' } : {},
            ]"
          >
            <div>
              <span
                :class="{ 'font-weight-bold': field.inputType == 'SECTION' }"
              >
                {{ field.name }}
              </span>
              <span v-if="field.required" style="margin-left: 1px">*</span>
              <span v-if="clonedField"> (cloned) </span>
            </div>
            <div class="caption">{{ field.mfCode }}</div>
          </div>
          <div>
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
              <span v-else-if="field.inputType === 'NUMERIC_ALLOWANCE'"
                >Skin +</span
              >
            </v-chip>
          </div>
        </v-list-item-title>
      </div>
    </v-list-item-content>

    <!-- field type display logic -->
    <v-list-item-content v-if="$vuetify.breakpoint.smAndUp">
      <v-list-item-title class="grey--text">{{
        displayFieldType(field)
      }}</v-list-item-title>
    </v-list-item-content>

    <!-- action buttons for desktop -->
    <v-list-item-icon
      v-if="$vuetify.breakpoint.smAndUp"
      :class="{
        'hover-toggle': !isIos && !isMobile,
        hide: drag || dragItem,
      }"
      class="field-buttons"
    >
      <v-btn class="mr-2" @click="editField(field)" small>
        <v-icon left size="14">mdi-pencil</v-icon> Edit
      </v-btn>
      <v-btn class="mr-2" @click="copyField(field)" small>
        <v-icon left size="14">mdi-content-copy</v-icon> Clone
      </v-btn>
      <v-btn icon small @click="openDeleteDialog" color="error">
        <v-icon size="15" color="error">mdi-trash-can-outline</v-icon>
      </v-btn>
    </v-list-item-icon>

    <!-- action buttons for mobile -->
    <v-list-item-icon v-else-if="$vuetify.breakpoint.xs">
      <v-btn icon small @click="copyField(field)">
        <v-icon size="20">mdi-content-copy</v-icon>
      </v-btn>
      <v-btn icon small @click="editField(field)">
        <v-icon size="20">mdi-pencil</v-icon>
      </v-btn>
      <v-btn icon small @click="openDeleteDialog" color="error">
        <v-icon size="15" color="error">mdi-trash-can-outline</v-icon>
      </v-btn>
    </v-list-item-icon>
  </v-list-item>
</template>

<script>
import checkApp from "@/utils/checkApp";

export default {
  mixins: [checkApp],
  props: {
    field: {
      type: Object,
      required: true,
    },
    drag: Boolean,
    dragItem: Boolean, // Pass from parent
    clonedField: Object,
    isLogicField: Boolean,
  },
  computed: {
    localDragItem: {
      get() {
        return this.dragItem;
      },
      set(value) {
        this.$emit("update-drag-item", value); // Emit event to parent to update dragItem
      },
    },
  },
  methods: {
    startDragItem() {
      this.localDragItem = true; // Use local computed property
    },
    stopDragItem() {
      this.localDragItem = false; // Use local computed property
    },
    displayMeasurementType(field) {
      return (
        (field.inputType === "NUMERIC" ||
          field.inputType === "NUMERIC_ALLOWANCE") &&
        field.measurementType &&
        field.measurementType !== "Other"
      );
    },
    displayFieldType(field) {
      const types = {
        ALPHA_NUM: "Text",
        TEXT: "Formatted Notes",
        SINGLE_SELECT: "Select One",
        MULTI_SELECT: "Select Many",
        NUMERIC: "Measurement",
        BOOLEAN: "Checkbox",
        SECTION: "Section Header",
        NUMERIC_ALLOWANCE: "Skin + Allowance",
        TRY_ON_ADJUSTMENT: "Try-on ± Adjustment",
        FIXED_VALUE: "Fixed Value",
      };
      return types[field.inputType] || "";
    },
    editField(field) {
      this.$emit("edit-field", field);
    },
    copyField(field) {
      this.$emit("copy-field", field);
    },
    openDeleteDialog() {
      this.$emit("open-delete-dialog", this.field); // Emit event to parent with field data
    },
  },
};
</script>

<style lang="scss" scoped src="../../scss/formbuilder.scss"></style>

<style lang="scss" scoped>
.field-name-content {
  min-width: 290px;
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
</style>
