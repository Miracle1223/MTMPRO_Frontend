<template>
  <v-container>
    <!-- <v-container class="with-help-bar"> -->
    <v-card flat>
      <v-card-text
        class="py-0"
        :class="$vuetify.breakpoint.mdAndUp ? '' : 'px-0'"
      >
        <v-tabs
          v-model="tab"
          ref="tabs"
          :vertical="$vuetify.breakpoint.mdAndUp"
          :class="$vuetify.breakpoint.mdAndUp ? 'vertical' : 'horizontal'"
        >
          <template v-if="$vuetify.breakpoint.mdAndUp">
            <v-card class="mr-7" flat outlined>
              <v-card-title class="title">Settings</v-card-title>
              <v-card-text
                class="pt-3 pb-2 pl-7 font-weight-bold grey--text text--darken-4"
                >Garments and Orders</v-card-text
              >
              <v-tab href="#forms"
                ><v-icon left>mdi-file-document-outline</v-icon>Order
                Forms</v-tab
              >
              <v-tab href="#email"
                ><v-icon left>mdi-email-outline</v-icon>Order Emails</v-tab
              >
              <v-tab href="#manufacturers"
                ><v-icon left>mdi-factory</v-icon>Manfacturer Options</v-tab
              >

              <v-card-text
                class="pt-7 pb-2 pl-7 font-weight-bold grey--text text--darken-4"
                >Templates</v-card-text
              >
              <v-tab href="#template"
                ><v-icon left>mdi-palette-outline</v-icon>Style Templates</v-tab
              >
              <v-tab href="#measurement_template"
                ><v-icon left>mdi-human-male-height</v-icon>Measurement
                Templates</v-tab
              >
              <v-card-text
                class="pt-7 pb-2 pl-7 font-weight-bold grey--text text--darken-4"
                >Fabrics</v-card-text
              >
              <v-tab href="#fabrics"
                ><v-icon left>mdi-select-inverse</v-icon>Fabric Options</v-tab
              >
              <v-tab href="#fabric_pos" v-if="isPOEnabled">
                <v-icon left>mdi-file-table-outline</v-icon>Fabric POs
              </v-tab>
              <v-card-text
                class="pt-7 pb-2 pl-7 font-weight-bold grey--text text--darken-4"
                >Data Management</v-card-text
              >
              <v-tab href="#status"
                ><v-icon left>mdi-timeline-clock</v-icon>Garment Status</v-tab
              >
              <v-tab href="#tags"
                ><v-icon left>mdi-tag-multiple</v-icon>Tags</v-tab
              >
              <v-tab href="#users"
                ><v-icon left>mdi-account-multiple</v-icon>Team Members</v-tab
              >
            </v-card>
          </template>
          <template v-else>
            <v-tab href="#forms"
              ><v-icon left>mdi-file-document-outline</v-icon>Order Forms</v-tab
            >
            <v-tab href="#email"
              ><v-icon left>mdi-email-outline</v-icon>Order Emails</v-tab
            >
            <v-tab href="#manufacturers"
              ><v-icon left>mdi-factory</v-icon>Manfacturer Options</v-tab
            >
            <v-tab href="#template"
              ><v-icon left>mdi-palette-outline</v-icon>Style Templates</v-tab
            >
            <v-tab href="#measurement_template"
              ><v-icon left>mdi-human-male-height</v-icon>Measurement
              Templates</v-tab
            >
            <v-tab href="#fabrics"
              ><v-icon left>mdi-select-inverse</v-icon>Fabric Options</v-tab
            >
            <v-tab href="#fabric_pos" v-if="isPOEnabled">
              <v-icon left>mdi-file-table-outline</v-icon>Fabric POs
            </v-tab>
            <v-tab href="#status"
              ><v-icon left>mdi-timeline-clock</v-icon>Garment Status</v-tab
            >
            <v-tab href="#tags"
              ><v-icon left>mdi-tag-multiple</v-icon>Tags</v-tab
            >
            <v-tab href="#users"
              ><v-icon left>mdi-account-multiple</v-icon>Team Members</v-tab
            >
          </template>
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
            <v-tab-item
              value="fabric_pos"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
              v-if="isPOEnabled"
            >
              <manage-fabric-pos ref="fabricPos"></manage-fabric-pos>
            </v-tab-item>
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
import ManageFabricPos from "@/components/store/admin-settings/fabric-pos/ManageFabricPos";
import { openSupportSite } from "@/utils/supportSite";
import { mapGetters } from "vuex";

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
    ManageFabricPos,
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
    ...mapGetters(["isPOEnabled"]),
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
<style scoped lang="scss">
.v-tabs.vertical::v-deep .v-tab {
  height: auto;
  padding: 12px 32px 12px 24px;

  // &.v-tab--active {
  //   color: #504156 !important;
  //   > .theme--light.v-icon {
  //     // color: var(--v-primary-base) !important;
  //     color: #504156 !important;
  //   }
  // }
}
// .v-tabs::v-deep .v-tabs-slider-wrapper {
//       .v-tabs-slider {
//         background-color: #504156 !important;
//       }
//     }

.v-tab--active.v-tab:not(:focus)::before {
  opacity: 0.03;
}
</style>
