<template>
  <div>
    <v-card flat :disabled="!isMasterMeasurementFormEnabled">
      <v-card-title class="headline pb-2">Master Measurement Form</v-card-title>
      <v-card-text>
        Here is some information. It can be used with Connected Measurements. It
        does not work with try-on garments or measurement templates, or
        measurement profiles.
      </v-card-text>
      <v-row>
        <v-col class="col-md-5">
          <v-card-title class="pt-6 pb-2">Enable Feature</v-card-title>
          <v-card-text class="pt-0 pb-10">
            Enabling the feature will allow you to create an additional custom
            measurement order form
          </v-card-text>
        </v-col>
        <v-col class="col-md-7">
          <v-card-text class="pb-10">
            <v-switch
              v-model="active"
              @change="updateMMForEnabledOptionForStore"
              dense
              inset
              color="success"
              :label="active ? 'Enabled' : 'Disabled'"
              class="pt-0"
              hide-details
            ></v-switch>
          </v-card-text>
        </v-col>
      </v-row>
      <!-- Vlad-this divider fails to display when card below is present. Can you fix? -->
      <v-divider class="ml-6"></v-divider>
      <v-card flat :disabled="!active">
        <v-row class="pt-5 pb-7">
          <v-col class="col-md-5">
            <v-card-title class="pb-2">Edit Form</v-card-title>
            <v-card-text class="pt-0"> Some info about editing </v-card-text>
          </v-col>
          <v-col class="col-md-7">
            <v-card-text class="pb-10">
              <div class="d-flex align-center pt-2 pb-7">
                <v-btn
                  color="primary"
                  class="ml-3"
                  @click="handleOpenFormBuilder"
                  ><v-icon size="16" left>mdi-pencil</v-icon> Edit Form</v-btn
                >
              </div>
            </v-card-text>
          </v-col>
        </v-row>
      </v-card>
    </v-card>
    <master-measurement-form-builder ref="formBuilder" />
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import mixin from "@/utils/mixin";
import MasterMeasurementFormBuilder from "@/components/store/admin-settings/master-form/MasterMeasurementFormBuilder.vue";

export default {
  name: "MasterMeasurementForm",
  mixins: [mixin],
  components: {
    MasterMeasurementFormBuilder,
  },
  data() {
    return {
      active: false,
    };
  },
  computed: {
    ...mapGetters([
      "storeId",
      "isMasterMeasurementFormEnabled",
      "isMasterMeasurementFormEnabledForStore",
    ]),
  },
  watch: {
    isMasterMeasurementFormEnabledForStore(v) {
      this.active = v;
    },
  },
  mounted() {
    this.active = this.isMasterMeasurementFormEnabledForStore;
  },
  methods: {
    ...mapActions(["setMMForEnabledOptionForStore"]),
    async updateMMForEnabledOptionForStore() {
      const vm = this;
      try {
        await vm.$http.put(`/stores/mm-option-for-store/${vm.storeId}`, {
          isMasterMeasurementFormEnabledForStore: vm.active,
        });
        const obj = {
          message: `Master measurement form ${
            vm.active ? "enabled" : "disabled"
          }`,
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.setMMForEnabledOptionForStore(vm.active);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    handleOpenFormBuilder() {
      this.$refs.formBuilder.open();
    },
  },
};
</script>

<style lang="scss" scoped></style>
