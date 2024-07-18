<template>
  <v-btn
    class="edit-btn"
    :class="
      $vuetify.breakpoint.xs
        ? 'd-block mb-3 w-100'
        : $vuetify.breakpoint.sm
        ? 'mr-2'
        : 'mr-3'
    "
    @click="$emit('open-mm-form')"
    :disabled="mmMeasureLoading"
  >
    <div class="absolute">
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
                >mdi-alert</v-icon
              >
              <!-- measurements available -->
              <v-icon
                :key="3"
                size="18"
                v-else
                color="success"
                style="z-index: 1"
                >mdi-check-circle
              </v-icon>
            </div>
          </div>
        </v-scroll-y-reverse-transition>
      </v-fade-transition>
    </div>
    <span class="button-text">Master Measurements</span>
  </v-btn>
</template>
<script>
import { mapGetters } from "vuex";

export default {
  name: "CustomerMasterMeasurementButton",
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
    ...mapGetters(["ongoingCustomer"]),
    masterMeasurementFormStatus() {
      return this.ongoingCustomer
        ? this.ongoingCustomer.masterMeasurementFormStatus
        : "";
    },
  },
  methods: {},
};
</script>
<style scoped lang="scss">
.edit-btn::v-deep {
  //&:hover {
  //&::before {
  //opacity: 0.04 !important;
  //}
  // }
  > .v-btn__content {
    justify-content: flex-start;
    align-content: center;
  }
}
.button-text {
  margin: 0 0 0 26px;
}
</style>
