<template>
  <span :class="['kpi__delta', 'kpi__delta--' + colorState]">
    <v-icon v-if="iconName" size="13">{{ iconName }}</v-icon>
    <template v-if="colorState === 'new'">New</template>
    <template v-else-if="colorState !== 'flat'">
      {{ signed }}{{ unit }}
    </template>
  </span>
</template>

<script>
  // Delta pill used on KPI tiles. Three+ states based on the input value:
  //
  //   value === null  → "New" (no prior period to compare against)
  //   value === 0     → flat em-dash (neutral)
  //   value > 0       → up   (good unless `lowerIsBetter`)
  //   value < 0       → down (bad  unless `lowerIsBetter`)
  //
  // `lowerIsBetter` flips the color (not the arrow direction) for metrics
  // where a smaller number is healthier — e.g. Remake Rate.
  export default {
    name: 'KpiDelta',
    props: {
      value: { default: null },
      unit: { type: String, default: '%' },
      lowerIsBetter: { type: Boolean, default: false },
    },
    computed: {
      isNew() {
        return this.value == null;
      },
      isFlat() {
        return !this.isNew && Number(this.value) === 0;
      },
      isUp() {
        return !this.isNew && Number(this.value) > 0;
      },
      isGood() {
        if (this.isNew || this.isFlat) return null;
        return this.lowerIsBetter ? !this.isUp : this.isUp;
      },
      colorState() {
        if (this.isNew) return 'new';
        if (this.isFlat) return 'flat';
        return this.isGood ? 'up' : 'down';
      },
      iconName() {
        if (this.isNew) return null;
        if (this.isFlat) return 'mdi-minus';
        return this.isUp ? 'mdi-arrow-up' : 'mdi-arrow-down';
      },
      signed() {
        const v = Number(this.value);
        return v > 0 ? '+' + v : '' + v;
      },
    },
  };
</script>
