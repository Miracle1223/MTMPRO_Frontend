<template>
  <v-card flat>
    <v-card-text class="pt-4 pb-0" @click="$emit('back')">
      <v-icon>mdi-chevron-left</v-icon>
      <a>All Suppliers</a>
    </v-card-text>
    <v-card-title class="headline pb-8">
      {{ supplier ? supplier.name : "" }}
    </v-card-title>

    <v-tabs ref="tabs2" v-model="tab2">
      <v-tab href="#general" id="general"
        ><v-icon class="mr-2">mdi-cog-outline</v-icon>General Settings
      </v-tab>
      <v-tab v-if="isPOEnabled" href="#emailManagement" id="email-management">
        <v-icon class="mr-2">mdi-email-fast-outline</v-icon>Email Sending
      </v-tab>
      <!-- <v-tab v-if="isPOEnabled" href="#shippingAddress" id="shipping-address">
        Shipping Info
      </v-tab> -->
      <v-tab-item value="general" :transition="false">
        <ManageUnitSetting :supplier="supplier"></ManageUnitSetting>
      </v-tab-item>
      <v-tab-item
        v-if="isPOEnabled"
        value="emailManagement"
        :transition="false"
      >
        <ManageEmailSetting :supplier="supplier"></ManageEmailSetting>
      </v-tab-item>
      <!-- <v-tab-item
        v-if="isPOEnabled"
        value="shippingAddress"
        :transition="false"
      >
        <ManageShippingInfo :supplier="supplier"></ManageShippingInfo>
      </v-tab-item> -->
    </v-tabs>
  </v-card>
</template>
<script>
import ManageUnitSetting from "@/components/store/admin-settings/fabric-suppliers/ManageUnitSetting";
import ManageEmailSetting from "@/components/store/admin-settings/fabric-suppliers/ManageEmailSetting";
// import ManageShippingInfo from "@/components/store/admin-settings/fabric-suppliers/ManageShippingInfo";
import { mapGetters } from "vuex";

export default {
  components: {
    ManageUnitSetting,
    ManageEmailSetting,
    // ManageShippingInfo,
  },
  props: {
    supplier: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      tab2: "general",
    };
  },
  computed: {
    ...mapGetters(["isPOEnabled"]),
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
