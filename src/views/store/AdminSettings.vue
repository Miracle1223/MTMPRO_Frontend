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
          color="#444"
          :slider-size="$vuetify.breakpoint.mdAndUp ? 3 : 2"
        >
          <!-- :class="$vuetify.breakpoint.mdAndUp ? 'vertical' : 'horizontal'" -->
          <template v-if="$vuetify.breakpoint.mdAndUp">
            <v-card class="mr-6" flat>
              <v-card-subtitle class="caps pb-2 pl-2 pt-1"
                >Order Management</v-card-subtitle
              >
              <v-tab href="#manufacturers" @click="curManu = null"
                ><v-icon left size="17">mdi-factory</v-icon>Manufacturers
              </v-tab>
              <v-tab href="#linked_measurements" class="text-left">
                <v-icon left size="17">mdi-diversify</v-icon>Linked
                <br />Measurements
                <v-icon
                  size="19"
                  class="d-flex ml-auto"
                  v-if="!isLinkedEnabled"
                  color="upgrade"
                  >mdi-arrow-up-bold-circle</v-icon
                >
              </v-tab>
              <v-tab href="#alterations" v-if="isAltsEnabled"
                ><v-icon left size="17">mdi-tag</v-icon>Alterations<v-icon
                  size="19"
                  class="d-flex ml-auto"
                  v-if="!isAltsEnabled"
                  color="upgrade"
                  >mdi-arrow-up-bold-circle</v-icon
                ></v-tab
              >

              <v-card-subtitle class="caps pb-2 pt-7 pl-2"
                >Templates</v-card-subtitle
              >
              <v-tab href="#template"
                ><v-icon left size="17">mdi-palette-swatch</v-icon>Style
                Templates</v-tab
              >
              <v-tab href="#measurement_template"
                ><v-icon left size="17">mdi-human-male-height</v-icon>Try-on
                Sizes</v-tab
              >
              <v-card-subtitle class="caps pb-2 pt-7 pl-2"
                >Fabrics</v-card-subtitle
              >
              <v-tab href="#fabrics"
                ><v-icon left size="17">mdi-sheep</v-icon>Mills and
                Distributors</v-tab
              >
              <v-tab href="#fabric_quantities">
                <v-icon left size="17">mdi-scissors-cutting</v-icon>Quantities
              </v-tab>
              <v-tab href="#fabric_pos">
                <v-icon left size="17">mdi-file-table-outline</v-icon>Fabric
                Ordering
                <v-icon
                  size="19"
                  class="d-flex ml-auto"
                  v-if="!isPOEnabled"
                  color="upgrade"
                  >mdi-arrow-up-bold-circle</v-icon
                >
              </v-tab>
              <v-card-subtitle class="caps pb-2 pt-7 pl-2"
                >Tracking</v-card-subtitle
              >
              <v-tab href="#status"
                ><v-icon left size="17">mdi-timeline-clock</v-icon>Garment
                Status</v-tab
              >
              <!-- <v-tab href="#tasks"
                ><v-icon left size="17"
                  >mdi-checkbox-marked-circle-outline</v-icon
                >Tasks</v-tab
              > -->
              <v-card-subtitle class="caps pb-2 pt-7 pl-2"
                >Data Management</v-card-subtitle
              >
              <v-tab href="#users"
                ><v-icon left size="17">mdi-account-multiple</v-icon>Team
                Members</v-tab
              >
              <v-tab href="#tags"
                ><v-icon left size="17">mdi-tag-multiple</v-icon>Tags</v-tab
              >
            </v-card>
          </template>
          <template v-else>
            <v-tab href="#manufacturers" @click="curManu = null"
              ><v-icon left size="17">mdi-factory</v-icon>Manufacturers
            </v-tab>
            <v-tab href="#alterations" v-if="isLinkedEnabled"
              ><v-icon left size="17">mdi-tag</v-icon>Alterations</v-tab
            >
            <v-tab href="#linked_measurements">
              <v-icon left size="17">mdi-diversify</v-icon>Linked Measurements
            </v-tab>
            <v-tab href="#template"
              ><v-icon left size="17">mdi-palette-swatch</v-icon>Style
              Templates</v-tab
            >
            <v-tab href="#measurement_template"
              ><v-icon left size="17">mdi-human-male-height</v-icon>Try-on
              Sizes</v-tab
            >
            <v-tab href="#fabrics"
              ><v-icon left size="17">mdi-sheep</v-icon>Mills and
              Distributors</v-tab
            >
            <v-tab href="#fabric_quantities">
              <v-icon left size="17">mdi-scissors-cutting</v-icon>Quantities
            </v-tab>
            <v-tab href="#fabric_pos">
              <v-icon left size="17">mdi-file-table-outline</v-icon>Fabric
              Ordering
            </v-tab>
            <v-tab href="#status"
              ><v-icon left size="17">mdi-timeline-clock</v-icon>Garment
              Status</v-tab
            >
            <v-tab href="#users"
              ><v-icon left size="17">mdi-account-multiple</v-icon>Team
              Members</v-tab
            >
            <v-tab href="#tags"
              ><v-icon left size="17">mdi-tag-multiple</v-icon>Tags</v-tab
            >
          </template>
          <v-tabs-items :value="tab">
            <v-tab-item value="forms" class="mb-10" :transition="false">
              <Forms></Forms>
            </v-tab-item>
            <v-tab-item value="email" class="mb-10" :transition="false">
              <ManageOrderEmails ref="orderEmails"></ManageOrderEmails>
            </v-tab-item>
            <v-tab-item value="manufacturers" class="mb-10" :transition="false">
              <ManageManufacturerSetting
                ref="storeManufacturers"
                v-if="curManu"
                :manu="curManu"
              ></ManageManufacturerSetting>
              <ManageStoreManufacturers
                ref="storeManufacturers"
                @manage-manu="showManuDetailSetting"
                v-else
              ></ManageStoreManufacturers>
            </v-tab-item>
            <v-tab-item
              value="alterations"
              class="mb-10"
              :transition="false"
              v-if="isAltsEnabled"
            >
              <Alterations ref="alterations"></Alterations>
            </v-tab-item>
            <v-tab-item
              value="linked_measurements"
              class="mb-10"
              :transition="false"
            >
              <LinkedMeasurements></LinkedMeasurements>
            </v-tab-item>
            <v-tab-item value="template" class="mb-10" :transition="false">
              <ManageTemplates ref="templates"></ManageTemplates>
            </v-tab-item>
            <v-tab-item value="fabrics" class="mb-10" :transition="false">
              <manage-fabrics ref="manageFabrics"></manage-fabrics>
            </v-tab-item>
            <v-tab-item value="status" class="mb-10" :transition="false">
              <Status ref="status"></Status>
            </v-tab-item>
            <v-tab-item value="users" class="mb-10" :transition="false">
              <Users ref="users"></Users>
            </v-tab-item>
            <v-tab-item value="tags" class="mb-10" :transition="false">
              <Tags ref="tags"></Tags>
            </v-tab-item>
            <v-tab-item
              value="fabric_quantities"
              class="mb-10"
              :transition="false"
            >
              <manage-fabric-quantities
                ref="fabricQuantities"
              ></manage-fabric-quantities>
            </v-tab-item>
            <v-tab-item value="fabric_pos" class="mb-10" :transition="false">
              <manage-fabric-pos ref="fabricPos"></manage-fabric-pos>
            </v-tab-item>
            <v-tab-item
              value="measurement_template"
              class="mb-10"
              :transition="false"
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
import { mapGetters } from "vuex";
import Forms from "@/components/store/admin-settings/ManageForms";
import LinkedMeasurements from "@/components/store/admin-settings/linked-measurements/LinkedMeasurements";
import ManageStoreManufacturers from "@/components/store/admin-settings/manufacturer-options/ManageStoreManufacturers";
import ManageManufacturerSetting from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerSetting";
import Alterations from "@/components/store/admin-settings/alterations/ManageAlterations";
import ManageTemplates from "@/components/store/admin-settings/design-templates/ManageTemplates";
import ManageMeasurementTemplates from "@/components/store/admin-settings/measurement-templates/MeasurementManageTemplates";
import ManageOrderEmails from "@/components/store/admin-settings/ManageOrderEmails";
import Status from "@/components/store/admin-settings/ManageStatus";
import Tags from "@/components/store/admin-settings/tags/ManageTags";
import Users from "@/components/store/admin-settings/users/ManageUsers";
import ManageFabrics from "@/components/store/admin-settings/fabrics/ManageFabrics";
import ManageFabricQuantities from "@/components/store/admin-settings/fabrics/ManageQuantities";
import ManageFabricPos from "@/components/store/admin-settings/fabric-pos/ManageFabricPos";
import { openSupportSite } from "@/utils/supportSite";

export default {
  name: "AdminSettings",
  components: {
    Forms,
    LinkedMeasurements,
    ManageStoreManufacturers,
    ManageManufacturerSetting,
    ManageTemplates,
    ManageOrderEmails,
    Status,
    Users,
    ManageFabrics,
    ManageFabricPos,
    ManageFabricQuantities,
    Tags,
    ManageMeasurementTemplates,
    Alterations,
  },
  data() {
    return {
      loading: false,
      curManu: null,
    };
  },
  mounted() {
    setTimeout(() => {
      this.$refs.tabs.callSlider();
    }, 1000);
  },
  computed: {
    ...mapGetters(["isLinkedEnabled", "isAltsEnabled", "isPOEnabled"]),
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
  watch: {
    tab(v) {
      this.curManu = null;
    },
  },
  methods: {
    openSupportSite,
    showManuDetailSetting(manu) {
      this.curManu = manu;
    },
  },
};
</script>
<style scoped lang="scss"></style>
