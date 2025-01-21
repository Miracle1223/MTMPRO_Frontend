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
      <v-fade-transition leave-absolute>
        <v-scroll-y-reverse-transition mode="out-in">
          <!-- measurements empty -->
          <div :key="masterMeasurementFormStatus">
            <template v-if="mmMeasureLoading">
              <v-progress-circular
                style="margin-top: -4px"
                size="16"
                color="primary"
                width="2"
                indeterminate
              ></v-progress-circular>
            </template>
            <div v-else>
              <v-icon
                :key="1"
                size="18"
                v-if="masterMeasurementFormStatus.toLowerCase() === 'empty'"
                color="grey"
              >
                <!-- // !garment.isSavedMeasurement -->
                mdi-plus-circle-outline
              </v-icon>
              <!-- measurements required field missing -->
              <v-icon
                :key="2"
                size="19"
                v-else-if="
                  masterMeasurementFormStatus.toLowerCase() === 'required'
                "
                color="error"
                style="z-index: 1"
              >
                mdi-alert
              </v-icon>
              <!-- measurements available -->
              <v-icon
                :key="3"
                size="18"
                v-else
                color="success"
                style="z-index: 1"
              >
                mdi-check-circle
              </v-icon>
            </div>
          </div>
        </v-scroll-y-reverse-transition>
      </v-fade-transition>

      <span class="button-text">Master Measurements</span>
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
      return {};
    },
    computed: {
      ...mapGetters(['ongoingCustomer']),
      masterMeasurementFormStatus() {
        return this.ongoingCustomer
          ? this.ongoingCustomer.masterMeasurementFormStatus
          : '';
      },
    },
    methods: {},
  };
</script>
<style scoped lang="scss">
  .button-text {
    margin: 2px 0 0 6px;
  }
</style>
