<template>
  <v-container
    v-if="$auth.isManufAdmin || $auth.isManufRep || $auth.isGlobalAdmin"
  >
    <!-- <v-container class="with-help-bar"> -->
    <v-card flat class="pt-2">
      <v-card-text
        class="py-0"
        :class="$vuetify.breakpoint.mdAndUp ? '' : 'px-0'"
      >
        <v-tabs
          v-model="tab"
          ref="tabs"
          :vertical="$vuetify.breakpoint.smAndUp"
          :class="$vuetify.breakpoint.mdAndUp ? 'gap' : ''"
          color="#444"
          :slider-size="$vuetify.breakpoint.mdAndUp ? 3 : 2"
        >
          <v-card flat :class="$vuetify.breakpoint.smOnly ? 'mr-0' : 'mr-6'">
            <!-- <v-card-text class="pb-2 pl-5 pt-2 font-weight-bold black--text"
              >Account Settings</v-card-text
            > -->
            <v-tab href="#settings">General</v-tab>
            <v-tab href="#forms">Order Forms</v-tab>
            <!-- <v-tab href="#shipping">Shipment</v-tab> -->
          </v-card>
          <v-tabs-items :value="tab" class="pt-1">
            <!-- <v-tab-item value="settings" class="mb-10" :transition="false">
              <v-radio-group dense v-model="language" class="mt-0" hide-details>
                <v-radio tabindex="9" label="English" :value="true"></v-radio>
                <v-radio label="Chinese" :value="false"> </v-radio>
              </v-radio-group>
            </v-tab-item> -->
            <v-tab-item value="settings" class="mb-10" :transition="false">
              <manage-general ref="general"></manage-general>
            </v-tab-item>
            <v-tab-item value="forms" class="mb-10" :transition="false">
              <manage-order-forms ref="forms"></manage-order-forms>
            </v-tab-item>
            <!-- <v-tab-item value="shipping" class="mb-10" :transition="false">
              <v-list dense>
                <v-list-item
                  ><v-list-item-content>DHL</v-list-item-content></v-list-item
                >
                <v-list-item
                  ><v-list-item-content>FedEx</v-list-item-content></v-list-item
                >
                <v-list-item
                  ><v-list-item-content
                    >SFExpress</v-list-item-content
                  ></v-list-item
                >
                <v-list-item
                  ><v-list-item-content>UPS</v-list-item-content></v-list-item
                >
              </v-list>
            </v-tab-item> -->
          </v-tabs-items>
        </v-tabs>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
  import { mapGetters } from 'vuex';
  import ManageGeneral from '@/components/manufacturer/settings/ManageGeneral.vue';
  import ManageOrderForms from '@/components/manufacturer/settings/ManageOrderForms.vue';

  export default {
    name: 'AdminSettings',
    components: {
      ManageGeneral,
      ManageOrderForms,
    },
    data() {
      return {
        loading: false,
        language: 'eng',
      };
    },
    mounted() {},
    computed: {
      ...mapGetters(['isMultiStoreEnabled']),
      tab: {
        set(tab) {
          // if (tab === "manufacturers" && this.$refs.manufacturer) {
          //   this.$refs.manufacturer.getManufacturers();
          // } else if (tab === "email" && this.$refs.orderEmails) {
          //   this.$refs.orderEmails.getEmails();
          // } else if (tab === "template" && this.$refs.templates) {
          //   this.$refs.templates.fetchForms();
          // }
          this.$router.replace({ query: { ...this.$route.query, tab } });
        },
        get() {
          return this.$route.query.tab;
        },
      },
    },
    methods: {},
  };
</script>
<style scoped lang="scss">
  .v-tabs.v-tabs--vertical .v-tab {
    padding: 11px 20px 11px 20px;
    min-width: 212px;
  }
  .v-tabs.v-tabs--vertical.gap::v-deep .v-tabs-bar__content {
    margin-right: 16px;
  }
</style>
