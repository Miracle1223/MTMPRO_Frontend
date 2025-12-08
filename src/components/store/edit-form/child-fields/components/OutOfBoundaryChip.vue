<template>
  <v-slide-x-transition>
    <div class="boundary-chip-wrapper" v-if="visible">
      <v-chip dark label color="transparent">
        <v-icon size="18" left color="measurementBoundary darken-3">
          mdi-arrow-expand-horizontal
        </v-icon>
        <span class="measurementBoundary--text text--darken-4">
          Exceeds Boundary
        </span>
      </v-chip>
    </div>
  </v-slide-x-transition>
</template>

<script>
  export default {
    name: 'OutOfBoundaryChip',
    props: {
      visible: {
        type: Boolean,
        default: false,
      },
    },
  };
</script>
<style scoped lang="scss">
  .boundary-chip-wrapper {
    position: absolute;
    top: 8px;
    right: 0;
  }
  .v-chip::v-deep {
    border-color: var(--v-measurementBoundary-darken2) !important;
    border-width: 1px !important;
    &::before,
    &:hover::before {
      background-color: var(--v-measurementBoundary-base);
      opacity: 0.22;
    }
  }
</style>
