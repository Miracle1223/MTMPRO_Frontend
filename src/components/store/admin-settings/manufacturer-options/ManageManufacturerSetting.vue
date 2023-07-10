<template>
  <v-card flat>
    <v-card-text class="pt-4 pb-0"
      ><router-link to="/admin-settings" class="back-link"
        ><v-icon>mdi-chevron-left</v-icon
        ><span>Manufacturers</span></router-link
      ></v-card-text
    >
    <v-card-title class="headline pb-8">{{ manu.name }}</v-card-title>

    <v-tabs ref="tabs2" v-model="tab2">
      <v-tab href="#general" id="general">
        <v-icon class="mr-2">mdi-cogs</v-icon>
        General
      </v-tab>
      <v-tab href="#orderForms" id="order-forms">
        <v-icon class="mr-2" size="17"
          >mdi-file-document-multiple-outline</v-icon
        >Order Forms
      </v-tab>
      <v-tab href="#emailManagement" id="email-management">
        <v-icon class="mr-2" size="22">mdi-account-check-outline</v-icon>Email
        Recipients
      </v-tab>
      <v-tab-item value="general" :transition="false">
        <GeneralSetting :manu="manu"></GeneralSetting>
      </v-tab-item>
      <v-tab-item value="orderForms" :transition="false">
        <OrderForms :manu="manu"></OrderForms>
      </v-tab-item>
      <v-tab-item value="emailManagement" :transition="false">
        <OrderEmails :manu="manu"></OrderEmails>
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
      tab2: "general",
    };
  },
};
</script>
<style scoped lang="scss">
// .v-tabs::v-deep {
//   .v-slide-group__wrapper {
//     width: 100%;
//     margin-right: auto;
//     margin-left: auto;
//   }
//   .v-slide-group__content {
//     margin-left: 36px !important;
//   }
// }
// @media (min-width: 1904px) {
//   .v-tabs::v-deep {
//     .v-slide-group__wrapper {
//       max-width: 1185px !important;
//     }
//   }
// }
// @media (min-width: 960px) {
//   .v-tabs::v-deep .v-slide-group__wrapper {
//     max-width: 1100px;
//   }
// }
</style>
