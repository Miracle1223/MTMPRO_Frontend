<template>
  <v-container>
    <!-- <v-container class="with-help-bar"> -->
    <v-card outlined flat style="min-height: calc(100vh - 180px)">
      <v-card-title class="headline pb-8">
        Administator Settings
      </v-card-title>
      <v-tabs
        v-model="tab"
        ref="tabs"
        :vertical="$vuetify.breakpoint.mdAndUp"
        :class="$vuetify.breakpoint.smAndDown ? 'horizontal' : 'vertical'"
      >
        <v-tab href="#forms">
          <v-icon left size="23">
            mdi-file-document
          </v-icon>
          Order Forms
        </v-tab>
        <v-tab href="#template">
          <v-icon left size="23">
            mdi-format-list-bulleted-type
          </v-icon>
          Templates
        </v-tab>
        <!-- <v-tab href="#workflow">
          <v-icon left size="23">
            mdi-timeline-check
          </v-icon>
          Garment Status
        </v-tab> -->
        <v-tab href="#manufacturers">
          <v-icon left size="23">
            mdi-factory
          </v-icon>
          Manf. Options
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
            value="manufacturers"
            class="mb-10"
            transition="fade-up"
            reverse-transition="fade-up"
          >
            <Manufacturers ref="manufacturer"></Manufacturers>
          </v-tab-item>
          <v-tab-item
            value="template"
            class="mb-10"
            transition="fade-up"
            reverse-transition="fade-up"
          >
            <DesignTemplate></DesignTemplate>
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
import { openSupportSite } from "@/utils/supportSite";

export default {
  name: "AdminSettings",
  components: {
    Forms,
    Manufacturers,
    DesignTemplate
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
