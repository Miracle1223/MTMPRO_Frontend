<template>
  <v-list-item
    @click="$emit('toggle', field)"
    :disabled="!isNumeric"
    :class="{ 'opacity-50': !isNumeric }"
  >
    <v-list-item-content class="d-flex align-center" style="max-width: 50px">
      <v-checkbox
        v-if="isNumeric"
        v-model="field.isBoundaryEnabled"
        class="ml-3 mt-0 pt-0"
        @click.stop
        dense
        hide-details
      ></v-checkbox>
      <v-icon v-else class="disable-checkbox" color="grey lighten-2" size="19">
        mdi-checkbox-blank-off-outline
      </v-icon>
    </v-list-item-content>

    <v-list-item-content
      :style="{
        'min-width: 190px': $vuetify.breakpoint.mdAndUp,
      }"
    >
      <div class="d-flex flex-row">
        <v-card-text class="pa-0" :class="{ 'black--text': isNumeric }">
          <div>
            <span class="font-weight-bold" v-if="field.inputType == 'SECTION'">
              {{ field.name }}
            </span>
            <span v-else>{{ field.name }}</span>
            <span v-if="field.required" style="margin-left: 1px">*</span>
          </div>
        </v-card-text>
      </div>
    </v-list-item-content>

    <v-list-item-content>
      <v-card-text class="pa-0 d-flex align-center">
        <div>
          {{ inputTypeLabels[field.inputType] || field.inputType }}
        </div>

        <div
          class="chip-wrapper"
          v-if="shouldShowMeasurementChip && field.inputType === 'NUMERIC'"
        >
          <v-chip
            class="text-capitalize grey--text px-2 ml-auto"
            color="grey lighten-4"
            label
            small
          >
            <span>
              {{ field.measurementType }}
            </span>
          </v-chip>
        </div>
      </v-card-text>
    </v-list-item-content>

    <v-list-item-content
      style="min-width: 134px; padding-top: 12px; overflow: visible"
    >
      <div v-if="isNumeric" class="d-flex align-center justify-end">
        <v-text-field
          ref="minInput"
          v-model="field.minValue"
          v-on:keydown.enter.prevent
          v-on:keypress="isNumber($event)"
          :disabled="!isAvailable"
          placeholder="Min"
          @click.stop
          @mousedown.stop
          outlined
          flat
          solo
          hide-details
          dense
          style="max-width: 60px"
        ></v-text-field>

        <v-icon
          class="mx-2"
          size="16"
          :color="!isAvailable ? 'grey lighten-2' : 'grey darken-3'"
        >
          mdi-arrow-left-right
        </v-icon>

        <v-text-field
          v-model="field.maxValue"
          v-on:keydown.enter.prevent
          v-on:keypress="isNumber($event)"
          :disabled="!isAvailable"
          placeholder="Max"
          @click.stop
          @mousedown.stop
          outlined
          flat
          solo
          hide-details
          dense
          style="max-width: 60px"
        ></v-text-field>
      </div>
    </v-list-item-content>
  </v-list-item>
</template>

<script>
  export default {
    name: 'BoundaryFieldRow',
    props: {
      field: {
        type: Object,
        required: true,
      },
    },
    data() {
      return {
        inputTypeLabels: {
          ALPHA_NUM: 'Text Field',
          TEXT: 'Formatted Notes',
          SINGLE_SELECT: 'Select Single',
          MULTI_SELECT: 'Select Multiple',
          NUMERIC: 'Measurement',
          BOOLEAN: 'Checkbox',
          SECTION: 'Section Header',
          NUMERIC_ALLOWANCE: 'Measurement + Allowance',
          TRY_ON_ADJUSTMENT: 'Try-on ± Adjustment',
          FIXED_VALUE: 'Fixed Value',
          ALTERATION_TYPE: 'Alteration',
        },
      };
    },
    computed: {
      isNumeric() {
        return (
          this.field.inputType === 'NUMERIC' ||
          this.field.inputType === 'NUMERIC_ALLOWANCE'
        );
      },
      isAvailable() {
        return this.isNumeric && this.field.isBoundaryEnabled;
      },
      shouldShowMeasurementChip() {
        return (
          (this.field.inputType === 'NUMERIC' && this.field.measurementType) ||
          this.field.inputType === 'NUMERIC_ALLOWANCE'
        );
      },
    },
    methods: {
      isNumber(evt) {
        evt = evt ? evt : window.event;
        var charCode = evt.which ? evt.which : evt.keyCode;
        if (
          charCode > 31 &&
          (charCode < 48 || charCode > 57) &&
          charCode !== 46 &&
          charCode !== 45
        ) {
          evt.preventDefault();
        } else {
          return true;
        }
      },
      focusMinInput() {
        this.$nextTick(() => {
          this.$refs.minInput?.focus();
        });
      },
    },
  };
</script>

<style scoped lang="scss">
  .opacity-50 {
    opacity: 0.5;
  }
  ::v-deep .chip-wrapper {
    min-width: 64px;
    margin-left: 6px;
  }
  .disable-checkbox {
    margin-left: -1px;
  }
</style>
