<template>
  <v-container>
    <!-- <v-container class="with-help-bar"> -->
    <v-card outlined flat style="min-height: calc(100vh - 180px)">
      <v-card-title class="headline pb-8">
        Admin Settings
      </v-card-title>
      <v-tabs
        v-model="tab"
        ref="tabs"
        :vertical="$vuetify.breakpoint.mdAndUp"
        :class="$vuetify.breakpoint.smAndDown ? 'horizontal' : 'vertical'"
      >
        <v-tab href="#forms">
          Order Forms
        </v-tab>
        <v-tab href="#template">
          Templates
        </v-tab>
        <!-- <v-tab href="#workflow">
          <v-icon left size="23">
            mdi-timeline-check
          </v-icon>
          Garment Status
        </v-tab> -->
        <v-tab href="#manufacturers">
          Manfacturers
        </v-tab>
        <v-tab href="#company">
          My Company
        </v-tab>
        <v-tab href="#users">
          Users
        </v-tab>
        <v-tab href="#workflow">
          Workflow
        </v-tab>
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
            <DesignTemplate ref="templates"></DesignTemplate>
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
            value="company"
            class="mb-10"
            transition="fade-up"
            reverse-transition="fade-up"
          >
            <ManageCompany ref="companyMail"></ManageCompany>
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
            value="workflow"
            class="mb-10"
            transition="fade-up"
            reverse-transition="fade-up"
          >
            <WorkFlow ref="workflow"></WorkFlow>
          </v-tab-item>
        </v-tabs-items>
      </v-tabs>
    </v-card>
  </v-container>
</template>

<script>
import Forms from "@/components/store/admin-settings/ManageForms";
import Manufacturers from "@/components/store/admin-settings/ManageManufacturers";
import DesignTemplate from "@/components/store/admin-settings/DesignTemplate";
import ManageCompany from "@/components/store/admin-settings/ManageCompany";
import Users from "@/components/store/admin-settings/ManageUsers";
import WorkFlow from "@/components/store/admin-settings/ManageWorkflow";
import { openSupportSite } from "@/utils/supportSite";

export default {
  name: "AdminSettings",
  components: {
    Forms,
    Manufacturers,
    DesignTemplate,
    ManageCompany,
    Users,
    WorkFlow
  },
  data() {
    return {
      loading: false
    };
  },
  mounted() {
    setTimeout(() => {
      this.$refs.tabs.callSlider();
    }, 500);
  },
  computed: {
    tab: {
      set(tab) {
        if (tab === "manufacturers" && this.$refs.manufacturer) {
          this.$refs.manufacturer.getManufacturers();
        } else if (tab === "company" && this.$refs.companyMail) {
          this.$refs.companyMail.getEmails();
        } else if (tab === "template" && this.$refs.templates) {
          this.$refs.templates.fetchForms();
        }
        this.$router.replace({ query: { ...this.$route.query, tab } });
      },
      get() {
        return this.$route.query.tab;
      }
    }
  },
  methods: {
    openSupportSite
  }
};
</script>
<style scoped lang="scss"></style>
