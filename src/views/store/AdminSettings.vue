<template>
  <v-container>
    <v-card outlined flat>
      <v-card-title class="headline">
        Settings
      </v-card-title>
      <v-tabs vertical ref="tabs">
        <v-tab>
          <v-icon left size="25">
            mdi-file-document
          </v-icon>
          My Forms
        </v-tab>
        <v-tab>
          <v-icon left size="25">
            mdi-factory
          </v-icon>
          Manufacturers
        </v-tab>
        <!-- <v-tab>
            <v-icon left>
              mdi-access-point
            </v-icon>
            Option 3
          </v-tab> -->

        <v-tab-item class="mb-10">
          <Forms></Forms>
        </v-tab-item>

        <v-tab-item> </v-tab-item>
        <!-- 
        <v-tab-item>
        </v-tab-item> -->
      </v-tabs>
    </v-card>
  </v-container>
</template>

<script>
import Forms from "@/components/store/admin-settings/Forms";
import { mapActions, mapGetters, mapMutations } from "vuex";
import { isNotNullish, isNullish, filters } from "../../utils/utils";
export default {
  name: "AdminSettings",
  components: {
    Forms
  },
  props: {
    id: {
      type: String
    }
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
        if (tab === "orders") {
          this.getCustomerOrder();
        } else if (tab === "measurements") {
          this.getCustomerOrder();
          this.fetchGarmentType();
          this.setCMLT();
        }
        this.$router.replace({ query: { ...this.$route.query, tab } });
      },
      get() {
        return this.$route.query.tab;
      }
    }
  },
  created() {
    if (this.tab === "orders") {
      this.getCustomerOrder();
      this.getCustomer();
    } else {
      this.getCustomer();
    }
  },
  methods: {}
};
</script>

<style scoped lang="scss">
.v-tabs::v-deep {
  .v-tabs-bar__content {
    margin-top: 20px;
  }
  .v-tab {
    height: auto;
    padding: 18px 65px 18px 35px;
    letter-spacing: 0.015rem;
    font-size: 1rem;
    text-transform: none;
    font-weight: 400;
    justify-content: left;
  }
}
//Tab active icon color
.v-tab.v-tab--active::v-deep > .theme--light.v-icon {
  color: var(--v-primary-base) !important;
}
.v-tab::v-deep > .theme--light.v-icon {
  color: #aaa !important;
  margin-bottom: -2px;
}
</style>
