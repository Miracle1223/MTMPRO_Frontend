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
          <v-card class="mr-5" outlined flat>
            <v-card-title class="title">Settings</v-card-title>
            <v-tab href="#forms"
              ><v-icon>mdi-file-document-outline</v-icon>Order Forms</v-tab
            >
            <v-tab href="#email"
              ><v-icon>mdi-email-plus-outline</v-icon>Order Emails</v-tab
            >
            <v-tab href="#template">Style Templates</v-tab>
            <v-tab href="#measurement_template">Measurement Templates</v-tab>
            <v-tab href="#manufacturers">Manfacturer Options</v-tab>
            <v-tab href="#fabrics">Fabric Options</v-tab>
            <!-- <v-tab href="#fabric_pos">Fabric POs</v-tab> -->
            <v-tab href="#status">Garment Status</v-tab>
            <v-tab href="#tags">Tags</v-tab>
            <v-tab href="#users">Users</v-tab>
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
              value="tags"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <Tags ref="tags"></Tags>
            </v-tab-item>
            <v-tab-item
              value="fabrics"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <manage-fabrics ref="manageFabrics"></manage-fabrics>
            </v-tab-item>
            <!-- <v-tab-item
              value="fabric_pos"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <manage-fabric-pos ref="fabricPos"></manage-fabric-pos>
            </v-tab-item> -->
            <v-tab-item
              value="measurement_template"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <manage-measurement-templates
                ref="measurementTemplates"
              ></manage-measurement-templates>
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
import ManageMeasurementTemplates from "@/components/store/admin-settings/measurement-templates/MeasurementManageTemplates";
import ManageOrderEmails from "@/components/store/admin-settings/ManageOrderEmails";
import Status from "@/components/store/admin-settings/ManageStatus";
import Tags from "@/components/store/admin-settings/tags/ManageTags";
import Users from "@/components/store/admin-settings/users/ManageUsers";
import ManageFabrics from "@/components/store/admin-settings/fabrics/ManageFabrics";
// import ManageFabricPos from "@/components/store/admin-settings/fabric-pos/ManageFabricPos";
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
    ManageFabrics,
    // ManageFabricPos,
    Tags,
    ManageMeasurementTemplates,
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
