<template>
  <v-card flat>
    <v-card-text class="pt-4 pb-0" @click="$emit('back')">
      <v-icon>mdi-chevron-left</v-icon>
      <a>CMT Fabric Suppliers</a>
    </v-card-text>
    <v-card-title class="headline">
      {{ supplier ? supplier.name : '' }}
    </v-card-title>
    <ManageSupplierSettingDetail :supplier="supplier" />
  </v-card>
</template>
<script>
  import ManageSupplierSettingDetail from '@/components/store/admin-settings/fabric-suppliers/ManageSupplierSettingDetail';

  import { mapGetters } from 'vuex';

  export default {
    components: {
      ManageSupplierSettingDetail,
      // ManageShippingInfo,
    },
    props: {
      supplier: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {};
    },
    computed: {
      ...mapGetters(['isPOEnabled']),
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
