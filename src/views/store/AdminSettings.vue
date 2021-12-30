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
            <v-tab href="#forms">
              Order Forms
            </v-tab>
            <v-tab href="#template">
              Design Templates
            </v-tab>
            <v-tab href="#company">
              Order Emails
            </v-tab>
            <!-- <v-tab href="#workflow">
          <v-icon left size="23">
            mdi-timeline-check
          </v-icon>
          Garment Status
        </v-tab> -->
            <v-tab href="#users">
              Manage Users
            </v-tab>
            <v-tab href="#manufacturers">
              Manfacturer Options
            </v-tab>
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
              <ManageOrderEmails ref="companyMail"></ManageOrderEmails>
            </v-tab-item>
            <v-tab-item
              value="users"
              class="mb-10"
              transition="fade-up"
              reverse-transition="fade-up"
            >
              <Users ref="users"></Users>
            </v-tab-item>
          </v-tabs-items>
        </v-tabs>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import Forms from "@/components/store/admin-settings/ManageForms";
import Manufacturers from "@/components/store/admin-settings/ManageManufacturers";
import ManageTemplates from "@/components/store/admin-settings/design-templates/ManageTemplates";
import ManageOrderEmails from "@/components/store/admin-settings/ManageOrderEmails";
import Users from "@/components/store/admin-settings/ManageUsers";
import { openSupportSite } from "@/utils/supportSite";

export default {
  name: "AdminSettings",
  components: {
    Forms,
    Manufacturers,
    ManageTemplates,
    ManageOrderEmails,
    Users
  },
  data() {
    return {
      loading: false
    };
  },
  mounted() {
    setTimeout(() => {
      this.$refs.tabs.callSlider();
    }, 900);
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
