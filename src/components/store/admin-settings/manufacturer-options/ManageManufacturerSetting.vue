<template>
  <v-card flat>
    <v-card-text class="pt-5 pb-0">
      <!-- <v-icon size="17" color="grey" style="margin-right: 1px">
          mdi-chevron-left
        </v-icon> -->
      <!-- prettier-ignore -->
      <router-link
          to="/settings?tab=manufacturers"
          @click.native="$emit('back')"
          class="underline hover-links"
        >Manufacturer Settings
        </router-link>
    </v-card-text>
    <v-card-title class="headline pt-2 pb-8">{{ manu.name }}</v-card-title>

    <v-tabs ref="tabs2" v-model="tab2">
      <v-tab href="#general" id="general">
        <v-icon class="mr-2">mdi-cogs</v-icon>
        General
      </v-tab>
      <v-tab href="#orderForms" id="order-forms">
        <v-icon class="mr-2" size="19">mdi-file-cog-outline</v-icon>
        Order Forms
      </v-tab>
      <v-tab href="#measurements" id="measurements">
        <v-icon class="mr-2" size="18">mdi-human-male-height</v-icon>
        Measurement Options
      </v-tab>
      <v-tab href="#fabrics" id="fabrics">
        <v-icon class="mr-2" size="16">$fabricIcon</v-icon>
        Fabric Options
      </v-tab>
      <v-tab href="#emailManagement" id="email-management">
        <v-icon class="mr-2" size="20">mdi-email-fast-outline</v-icon>
        Order Sending
      </v-tab>
      <v-tab-item value="general">
        <GeneralSetting :manu="manu"></GeneralSetting>
      </v-tab-item>
      <v-tab-item value="orderForms">
        <OrderForms :manu="manu"></OrderForms>
      </v-tab-item>
      <v-tab-item value="measurements">
        <Measurements :manu="manu"></Measurements>
      </v-tab-item>
      <v-tab-item value="fabrics">
        <Fabrics :manu="manu"></Fabrics>
      </v-tab-item>
      <v-tab-item value="emailManagement">
        <OrderEmails :manu="manu"></OrderEmails>
      </v-tab-item>
    </v-tabs>
  </v-card>
</template>
<script>
  import GeneralSetting from '@/components/store/admin-settings/manufacturer-options/ManageManufacturerGeneralSetting';
  import OrderForms from '@/components/store/admin-settings/manufacturer-options/ManageManufacturerOrderForms';
  import Fabrics from '@/components/store/admin-settings/manufacturer-options/ManageManufacturerFabrics';
  import OrderEmails from '@/components/store/admin-settings/manufacturer-options/ManageManufacturerOrderEmails';
  import Measurements from '@/components/store/admin-settings/manufacturer-options/ManageManufacturerMeasurements';

  export default {
    components: {
      GeneralSetting,
      OrderForms,
      OrderEmails,
      Fabrics,
      Measurements,
    },
    props: {
      manu: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        tab2: 'general',
      };
    },
  };
</script>
<style scoped lang="scss">
  ::v-deep .v-tabs-bar {
    margin-left: 24px;
    margin-right: 24px;
  }
  .theme--light.v-tabs > .v-tabs-bar .v-tab:not(.v-tab--active) > .v-icon {
    fill: rgba(0, 0, 0, 0.54);
  }
  .theme--light.v-tabs > .v-tabs-bar .v-tab.v-tab--active > .v-icon {
    fill: #444;
  }
</style>
