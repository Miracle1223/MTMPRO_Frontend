<template>
  <v-btn
    :block="$vuetify.breakpoint.xs"
    :class="
      $vuetify.breakpoint.xs ? 'mb-3' : $vuetify.breakpoint.sm ? 'mr-2' : 'mr-3'
    "
    @click="$emit('open-mm-form')"
    :disabled="mmMeasureLoading"
  >
    <div class="d-flex align-center">
      <div
        class="mm-status-icon mr-1"
        :class="mmPulse ? `pulse-${mmPulse}` : ''"
      >
        <v-progress-circular
          v-if="mmMeasureLoading"
          size="14"
          color="primary"
          width="2"
          indeterminate
          class="mm-progress-circular"
        ></v-progress-circular>

        <!-- measurements empty -->
        <v-icon
          v-else-if="masterMeasurementFormStatus.toLowerCase() === 'empty'"
          size="18"
          color="grey lighten-1"
        >
          mdi-plus-circle-outline
        </v-icon>

        <!-- measurements required field missing -->
        <v-icon
          v-else-if="masterMeasurementFormStatus.toLowerCase() === 'required'"
          size="18"
          color="error"
        >
          mdi-alert
        </v-icon>

        <!-- measurements available -->
        <v-icon v-else size="18" color="success">mdi-check-circle</v-icon>
      </div>

      <span>Master Measurements</span>
    </div>
  </v-btn>
</template>
<script>
  import { mapGetters } from 'vuex';

  export default {
    name: 'CustomerMasterMeasurementButton',
    props: {
      mmMeasureLoading: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        mmPulse: null,
      };
    },
    computed: {
      ...mapGetters(['ongoingCustomer']),
      masterMeasurementFormStatus() {
        return this.ongoingCustomer
          ? this.ongoingCustomer.masterMeasurementFormStatus
          : '';
      },
      mmIconState() {
        const status = (this.masterMeasurementFormStatus || '').toLowerCase();
        if (!status || status === 'empty') return 'none';
        if (status === 'required') return 'error';
        return 'success';
      },
    },
    watch: {
      masterMeasurementFormStatus: {
        immediate: true,
        handler(newVal) {
          if (this._pulseReady) return;
          if (newVal) {
            // First real data load — allow pulses on subsequent changes only.
            this.$nextTick(() => {
              this._pulseReady = true;
            });
          }
        },
      },
      mmIconState(newVal, oldVal) {
        if (!this._pulseReady) return;
        if (newVal !== oldVal && (newVal === 'success' || newVal === 'error')) {
          this.mmPulse = newVal;
          clearTimeout(this._mmPulseTimer);
          this._mmPulseTimer = setTimeout(() => {
            this.mmPulse = null;
          }, 1500);
        }
      },
    },
    mounted() {
      this._pulseReady = false;
    },
    beforeDestroy() {
      clearTimeout(this._mmPulseTimer);
    },
    methods: {},
  };
</script>
<style scoped lang="scss">
  .mm-progress-circular {
    margin-left: -5px;
  }

  .mm-status-icon {
    position: relative;
    width: 20px;
    height: 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    isolation: isolate;

    &::after {
      content: '';
      position: absolute;
      top: calc(50% - 1.5px);
      left: calc(50% - 3.5px);
      width: 18px;
      height: 18px;
      border-radius: 50%;
      transform: translate(-50%, -50%) scale(0);
      opacity: 0;
      pointer-events: none;
      z-index: -1;
    }

    &.pulse-success::after {
      background: rgba(102, 187, 106, 0.75);
      animation: mm-pulse-success 1.5s ease-out forwards;
    }

    &.pulse-error::after {
      background: rgba(239, 83, 80, 0.75);
      animation: mm-pulse-error 1.5s ease-out forwards;
    }
  }

  @keyframes mm-pulse-success {
    0% {
      transform: translate(-50%, -50%) scale(0);
      opacity: 1;
    }
    100% {
      transform: translate(-50%, -50%) scale(3.5);
      opacity: 0;
    }
  }

  @keyframes mm-pulse-error {
    0% {
      transform: translate(-50%, -50%) scale(0);
      opacity: 1;
    }
    100% {
      transform: translate(-50%, -50%) scale(3.5);
      opacity: 0;
    }
  }
</style>
