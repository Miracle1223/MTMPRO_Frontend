<template>
  <div>
    <v-card flat :disabled="!isMasterMeasurementFormEnabled">
      <v-card-title class="headline pb-2"
        >Master Measurement Form (Beta)</v-card-title
      >
      <v-card-text>
        <p class="mb-4">
          The Master Measurement Form is a customizable order form that can be
          used to capture customer measurement data at a high level.
        </p>
        <p class="mb-4">
          Measurements from the Master Form can automatically be copied to
          various garment types and manufacturers using the
          <router-link to="?tab=connectedMeasurements" class="underline"
            >Connected Measurements</router-link
          >
          feature. Fields from the Master Form must be added to each connection
          to work.
        </p>
        <p>
          When enabled, a button to capture data in the Master Form will appear
          on the order screen, and in the customer profile, under the
          'Measurements' tab.
        </p>
      </v-card-text>
      <v-row>
        <v-col class="col-md-5">
          <v-card-title class="pt-6 pb-2">Enable Feature</v-card-title>
          <!-- <v-card-text class="pt-0 pb-10">
            Enabling the feature will allow you to create an additional custom
            measurement order form
          </v-card-text> -->
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pb-10">
            <v-switch
              v-model="isMasterMeasurementFormEnabled"
              readonly
              dense
              inset
              color="success"
              class="pt-0"
              hide-details
            ></v-switch>
          </v-card-text>
        </v-col>
      </v-row>
      <!-- Vlad-this divider fails to display when card below is present. Can you fix? -->
      <v-divider class="ml-6"></v-divider>
      <v-row class="pt-5 pb-7">
        <v-col class="col-md-5">
          <v-card-title class="pb-2">Edit Form</v-card-title>
          <v-card-text class="pt-0"> Some info about editing </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pb-10">
            <div class="d-flex align-center pt-2 pb-7">
              <v-btn color="primary" class="ml-3" @click="handleOpenFormBuilder"
                ><v-icon size="16" left>mdi-pencil</v-icon>Edit Form</v-btn
              >
            </div>
          </v-card-text>
        </v-col>
      </v-row>
    </v-card>
    <master-measurement-form-builder ref="formBuilder" />
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import mixin from "@/utils/mixin";
import MasterMeasurementFormBuilder from "@/components/store/admin-settings/master-form/MasterMeasurementFormBuilder.vue";

export default {
  name: "MasterMeasurementForm",
  mixins: [mixin],
  components: {
    MasterMeasurementFormBuilder,
  },
  data() {
    return {};
  },
  computed: {
    ...mapGetters(["storeId", "isMasterMeasurementFormEnabled"]),
  },
  methods: {
    handleOpenFormBuilder() {
      this.$refs.formBuilder.open();
    },
  },
};
</script>

<style lang="scss" scoped></style>
