<template>
  <v-container>
    <!-- <v-container class="with-help-bar"> -->
    <v-card flat style="min-height: calc(100vh - 180px)">
      <v-card-text class="py-0">
        <v-tabs
          v-model="tab"
          ref="tabs"
          :vertical="$vuetify.breakpoint.mdAndUp"
          :class="$vuetify.breakpoint.smAndDown ? 'horizontal' : 'vertical'"
        >
          <v-card class="mr-3" outlined flat>
            <v-tab href="#forms">Order Forms</v-tab>
            <v-tab href="#email">Order Emails</v-tab>
            <v-tab href="#template">Style Templates</v-tab>
            <v-tab href="#status">Garment Status</v-tab>
            <v-tab href="#manufacturers">Manfacturer Options</v-tab>
            <v-tab href="#users"> Users </v-tab>
            <!-- <v-tab href="#fabric-source">Fabric Sources</v-tab> -->
          </v-card>
          <v-tabs-items :value="tab">
            <v-tab-item
              value="forms"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <Forms></Forms>
            </v-tab-item>
            <v-tab-item
              value="template"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <ManageTemplates ref="templates"></ManageTemplates>
            </v-tab-item>
            <v-tab-item
              value="email"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <ManageOrderEmails ref="orderEmails"></ManageOrderEmails>
            </v-tab-item>
            <v-tab-item
              value="manufacturers"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <Manufacturers ref="manufacturer"></Manufacturers>
            </v-tab-item>
            <v-tab-item
              value="status"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <Status ref="status"></Status>
            </v-tab-item>
            <v-tab-item
              value="users"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <Users ref="users"></Users>
            </v-tab-item>
            <v-tab-item
              value="fabric-source"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <manage-fabric-source ref="fabricSource"></manage-fabric-source>
            </v-tab-item>
          </v-tabs-items>
        </v-tabs>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import Forms from "@/components/store/admin-settings/ManageForms";
import Manufacturers from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerOptions";
import ManageTemplates from "@/components/store/admin-settings/design-templates/ManageTemplates";
import ManageOrderEmails from "@/components/store/admin-settings/ManageOrderEmails";
import Status from "@/components/store/admin-settings/ManageStatus";
import Users from "@/components/store/admin-settings/users/ManageUsers";
import ManageFabricSource from "@/components/store/admin-settings/ManageFabricSource";
import { openSupportSite } from "@/utils/supportSite";

export default {
  name: "AdminSettings",
  components: {
    Forms,
    Manufacturers,
    ManageTemplates,
    ManageOrderEmails,
    Status,
    Users,
    ManageFabricSource,
  },
  data() {
    return {
      loading: false,
    };
  },
  mounted() {
    setTimeout(() => {
      this.$refs.tabs.callSlider();
    }, 1000);
  },
  computed: {
    tab: {
      set(tab) {
        if (tab === "manufacturers" && this.$refs.manufacturer) {
          this.$refs.manufacturer.getManufacturers();
        } else if (tab === "email" && this.$refs.orderEmails) {
          this.$refs.orderEmails.getEmails();
        } else if (tab === "template" && this.$refs.templates) {
          this.$refs.templates.fetchForms();
        }
        this.$router.replace({ query: { ...this.$route.query, tab } });
      },
      get() {
        return this.$route.query.tab;
      },
    },
  },
  methods: {
    openSupportSite,
  },
};
</script>
<style scoped lang="scss"></style>
