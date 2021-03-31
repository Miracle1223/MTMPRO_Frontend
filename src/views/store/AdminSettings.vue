<template>
  <v-container class="with-help-bar">
    <v-row no-gutters class="mt-2">
      <v-col class="text-right">
        <!-- <v-btn
          plain
          :ripple="false"
          @click=""
        >
          <v-icon left size="18">
            mdi-help-circle-outline
          </v-icon>
          Quick Tips
        </v-btn> -->
        <v-btn
          plain
          :ripple="false"
          @click="
            openSupportSite('https://support.mtmpro.com/customer-profile/')
          "
        >
          <v-icon left size="18">
            mdi-play-circle-outline
          </v-icon>
          Watch Demo
        </v-btn>
      </v-col>
    </v-row>
    <v-card outlined flat style="min-height: calc(100vh - 180px)">
      <v-card-title class="headline">
        Settings
      </v-card-title>
      <v-tabs
        v-model="tab"
        ref="tabs"
        :vertical="$vuetify.breakpoint.mdAndUp"
        :class="$vuetify.breakpoint.smAndDown ? 'horizontal' : 'vertical'"
      >
        <v-tab href="#forms">
          <v-icon left size="25">
            mdi-file-document
          </v-icon>
          Manage Forms
        </v-tab>
        <v-tab href="#manufacturers">
          <v-icon left size="25">
            mdi-factory
          </v-icon>
          Manufacturers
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
            <Manufacturers></Manufacturers>
          </v-tab-item>
        </v-tabs-items>
      </v-tabs>
    </v-card>
  </v-container>
</template>

<script>
import Forms from "@/components/store/admin-settings/ManageForms";
import Manufacturers from "@/components/store/admin-settings/ManageManufacturers";
import { openSupportSite } from "@/utils/supportSite";

export default {
  name: "AdminSettings",
  components: {
    Forms,
    Manufacturers
  },
  data() {
    return {
      loading: false
    };
  },
  mounted() {
    setTimeout(() => {
      this.$refs.tabs.callSlider();
    }, 800);
  },
  computed: {
    tab: {
      set(tab) {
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
