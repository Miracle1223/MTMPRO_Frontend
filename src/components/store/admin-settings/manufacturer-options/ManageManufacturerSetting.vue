<template>
  <v-card flat>
    <v-card-title class="headline pb-4">{{ manu.name }}</v-card-title>
    <v-tabs ref="tabs" v-model="tab" class="horizontal">
      <v-tab href="#general"> General Settings </v-tab>
      <v-tab href="#orderForms"> Order Forms </v-tab>
      <v-tab href="#emailManagement"> Email Management </v-tab>

      <v-tab-item value="general" :transition="false">
        <v-container class="py-0">
          <GeneralSetting :manu="manu"></GeneralSetting>
        </v-container>
      </v-tab-item>
      <v-tab-item value="orderForms" :transition="false">
        <v-container class="py-0">
          <OrderForms :manu="manu"></OrderForms>
        </v-container>
      </v-tab-item>
      <v-tab-item value="emailManagement" :transition="false">
        <v-container class="py-0">
          <OrderEmails :manu="manu"></OrderEmails>
        </v-container>
      </v-tab-item>
    </v-tabs>
  </v-card>
</template>
<script>
import GeneralSetting from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerGeneralSetting";
import OrderForms from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerOrderForms";
import OrderEmails from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerOrderEmails";

export default {
  components: {
    GeneralSetting,
    OrderForms,
    OrderEmails,
  },
  props: {
    manu: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      tab: "general",
    };
  },
};
</script>
<style scoped lang="scss">
.v-tabs::v-deep {
  .v-slide-group__wrapper {
    width: 100%;
    margin-right: auto;
    margin-left: auto;
  }
  .v-slide-group__content {
    margin-left: 36px !important;
  }
}
@media (min-width: 1904px) {
  .v-tabs::v-deep {
    .v-slide-group__wrapper {
      max-width: 1185px !important;
    }
  }
}
@media (min-width: 960px) {
  .v-tabs::v-deep .v-slide-group__wrapper {
    max-width: 1100px;
  }
}
</style>
