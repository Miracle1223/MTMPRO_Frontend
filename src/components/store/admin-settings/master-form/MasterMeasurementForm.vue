<template>
  <div>
    <v-card flat>
      <v-card-title class="headline">Master Measurements</v-card-title>
      <v-card-text>
        <p class="mb-4">
          Create a custom order form that captures and organizes customer
          measurements independently of any garments.
        </p>
        <p>
          When measurements are added to the Master Measurements form, they can
          be automatically copied to any garments from any manufacturer using
          the
          <!-- prettier-ignore -->
          <router-link to="?tab=connectedMeasurements" class="underline">Connected Measurements</router-link>
          feature.
        </p>
        <p>
          If enabled, a 'Master Measurements' button will appear on the Customer
          Profile under the Measurements tab, as well as on the Order screen.
        </p>
        <div v-if="!isMasterMeasurementFormEnabled" class="mt-6 mb-6">
          <upgrade-banner
            title="Master Measurements"
            description="Create a separate, customizable measurement forms that organize measurements at a master-level, and automatically sends measurements to all of the customer's garments across different manufacturers."
          />
        </div>
      </v-card-text>
    </v-card>
    <v-card-text>
      <v-card :disabled="!isMasterMeasurementFormEnabled">
        <v-row>
          <v-col class="col-md-5">
            <v-card-title class="pt-6 pb-2">
              Enable Master Measurements
            </v-card-title>
            <!-- <v-card-text class="pt-0 pb-10">
              Enabling the feature will allow you to create an additional custom
              measurement order form
            </v-card-text> -->
          </v-col>
          <v-col class="col-md-7">
            <v-card-text class="pb-10">
              <v-switch
                v-model="active"
                @change="updateMMForEnabledOptionForStore"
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
        <v-row class="pt-5 pb-4">
          <v-col class="col-md-5">
            <v-card-title class="pb-2">Edit Form</v-card-title>
            <!--      <v-card-text class="pt-0"> Some info about editing </v-card-text>-->
          </v-col>
          <v-col class="col-md-7">
            <v-card-text class="pb-8">
              <div class="d-flex align-center pt-2">
                <v-btn
                  color="primary"
                  class="ml-3"
                  @click="handleOpenFormBuilder"
                >
                  <v-icon size="15" left>mdi-pencil</v-icon>
                  Edit Form
                </v-btn>
              </div>
            </v-card-text>
          </v-col>
        </v-row>
        <v-divider class="ml-6"></v-divider>
        <v-row class="pt-5 pb-4">
          <v-col class="col-md-5">
            <v-card-title class="pb-2">Unit Preference</v-card-title>
            <!--      <v-card-text class="pt-0"> Some info about editing </v-card-text>-->
          </v-col>
          <v-col class="col-md-7">
            <v-card-text class="pb-8">
              <v-radio-group
                v-model="unit"
                dense
                hide-details
                class="pt-0 mt-2"
              >
                <v-radio :value="0" label="Imperial" color="primary"></v-radio>
                <v-radio :value="1" label="Metric" color="primary"></v-radio>
              </v-radio-group>
              <v-btn
                class="mt-5"
                depressed
                @click="updateUnit()"
                :loading="updatingUnit"
              >
                Save
              </v-btn>
            </v-card-text>
          </v-col>
        </v-row>
      </v-card>
    </v-card-text>
    <master-measurement-form-builder ref="formBuilder" />
  </div>
</template>

<script>
  import { mapActions, mapGetters } from 'vuex';
  import mixin from '@/utils/mixin';
  import MasterMeasurementFormBuilder from '@/components/store/admin-settings/master-form/MasterMeasurementFormBuilder.vue';
  import UpgradeBanner from '@/components/store/UpgradeBanner.vue';

  export default {
    name: 'MasterMeasurementForm',
    mixins: [mixin],
    components: {
      MasterMeasurementFormBuilder,
      UpgradeBanner,
    },
    data() {
      return {
        unit: 0,
        updatingUnit: false,
        active: false,
      };
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isMasterMeasurementFormEnabled',
        'isMasterMeasurementFormEnabledForStore',
        'mmUnit',
      ]),
    },
    watch: {
      mmUnit() {
        this.unit = this.mmUnit;
      },
      isMasterMeasurementFormEnabledForStore(v) {
        this.active = v;
      },
    },
    mounted() {
      this.unit = this.mmUnit;
      this.active = this.isMasterMeasurementFormEnabled
        ? this.isMasterMeasurementFormEnabledForStore
        : false;
    },
    methods: {
      ...mapActions(['setStore', 'setMMForEnabledOptionForStore']),
      handleOpenFormBuilder() {
        this.$refs.formBuilder.open();
      },
      async fetchStore() {
        try {
          const resp = await this.$http.get('/stores/' + this.storeId);
          return resp.data;
        } catch (error) {
          return null;
        }
      },
      async updateUnit() {
        const vm = this;
        try {
          await vm.$http.put(`/stores/mm-unit/${vm.storeId}`, {
            mmUnit: vm.unit,
          });
          vm.setStore(await vm.fetchStore());
          const obj = {
            message: 'Unit updated',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async updateMMForEnabledOptionForStore() {
        const vm = this;
        try {
          await vm.$http.put(`/stores/mm-option-for-store/${vm.storeId}`, {
            isMasterMeasurementFormEnabledForStore: vm.active,
          });
          const obj = {
            message: `Master measurement form ${
              vm.active ? 'enabled' : 'disabled'
            }`,
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.setMMForEnabledOptionForStore(vm.active);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>

<style lang="scss" scoped></style>
