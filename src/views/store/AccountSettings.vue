<template>
  <v-container v-if="$auth.isGlobalAdmin || $auth.isStoreOwner">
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
          <template v-if="$vuetify.breakpoint.smAndUp">
            <v-card flat :class="$vuetify.breakpoint.smOnly ? 'mr-0' : 'mr-6'">
              <v-card-text class="pb-2 pl-5 pt-2 font-weight-bold black--text"
                >Account Settings</v-card-text
              >

              <v-tab href="#users">Team Members</v-tab>
              <v-tab href="#multi_stores" v-if="isMultiStoreEnabled">
                Store Locations
              </v-tab>
              <v-tab
                href="#account_options"
                v-if="$auth.isGlobalAdmin || $auth.isStoreOwner"
              >
                App Branding
              </v-tab>
              <v-tab
                href="#billing"
                v-if="$auth.isGlobalAdmin || $auth.isStoreOwner"
              >
                Billing
              </v-tab>
            </v-card>
          </template>
          <template v-else>
            <v-tab
              href="#account_options"
              v-if="$auth.isGlobalAdmin || $auth.isStoreOwner"
            >
              Account Options
            </v-tab>
            <v-tab href="#users">Team Members</v-tab>
            <v-tab href="#multi_stores" v-if="isMultiStoreEnabled">
              Multi-Store
            </v-tab>
            <v-tab href="#review">Review Process</v-tab>
          </template>
          <v-tabs-items :value="tab" class="pt-1">
            <v-tab-item value="users" class="mb-10" :transition="false">
              <Users ref="users"></Users>
            </v-tab-item>
            <v-tab-item
              value="multi_stores"
              class="mb-10"
              :transition="false"
              v-if="isMultiStoreEnabled"
            >
              <multi-stores ref="multiStores"></multi-stores>
            </v-tab-item>
            <v-tab-item value="billing" class="mb-10" :transition="false">
              <manage-billing ref="billing"></manage-billing>
            </v-tab-item>
            <v-tab-item
              value="account_options"
              class="mb-10"
              :transition="false"
              v-if="$auth.isGlobalAdmin || $auth.isStoreOwner"
            >
              <manage-account-option
                ref="accountOptions"
              ></manage-account-option>
            </v-tab-item>
          </v-tabs-items>
        </v-tabs>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import Users from "@/components/store/admin-settings/users/ManageUsers";
import MultiStores from "@/components/store/admin-settings/multi-stores/MultiStores";
import ManageAccountOption from "@/components/store/admin-settings/account-options/ManageAccountOption";
import ManageBilling from "@/components/store/account-settings/ManageBilling";

export default {
  name: "AdminSettings",
  components: {
    Users,
    MultiStores,
    ManageAccountOption,
    ManageBilling,
  },
  data() {
    return {
      loading: false,
    };
  },
  mounted() {
    // const missingInfo = this.isAddressMissingValue || this.isEmailMissingValue;
    // this.$emit("missing-fabric-pos-info", missingInfo);

    setTimeout(() => {
      this.$refs.tabs.callSlider();
    }, 1000);
  },
  computed: {
    ...mapGetters(["isMultiStoreEnabled"]),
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
