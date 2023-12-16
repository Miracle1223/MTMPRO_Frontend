<template>
  <v-container>
    <!-- <v-container class="with-help-bar"> -->
    <v-card flat class="mt-2">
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
            <v-card
              outlined
              :class="$vuetify.breakpoint.smOnly ? 'mr-0' : 'mr-6'"
              class="mb-10 py-2"
            >
              <v-card-text class="pb-2 pl-5 pt-2 font-weight-bold black--text"
                >Order Management</v-card-text
              >
              <v-tab href="#manufacturers" @click="curManu = null"
                ><v-icon class="tab-icon">mdi-factory</v-icon>Manufacturers &
                Forms
              </v-tab>
              <v-tab href="#linked_measurements" class="text-left">
                <v-icon class="tab-icon">mdi-link-variant</v-icon>
                Connected Measurements
              </v-tab>
              <v-tab
                v-if="isMeasurementBoundary"
                href="#boundaries"
                class="text-left"
              >
                <v-icon class="tab-icon">mdi-arrow-expand-horizontal</v-icon>
                Measurement Boundaries
              </v-tab>
              <v-tab href="#alterations">
                <v-icon class="tab-icon">mdi-scissors-cutting</v-icon>
                Alterations<v-icon
                  size="19"
                  class="d-flex ml-auto"
                  v-if="!isAltsEnabled"
                  color="upgrade"
                  >mdi-arrow-up-bold-circle</v-icon
                ></v-tab
              >

              <v-card-text class="pb-2 pt-7 pl-5 font-weight-bold black--text"
                >Templates</v-card-text
              >
              <v-tab href="#template">Style Templates</v-tab>
              <v-tab href="#measurement_template">Measurement Templates</v-tab>
              <v-tab href="#tryon_template">Try-on Sizes</v-tab>

              <v-card-text class="pb-2 pt-7 pl-5 font-weight-bold black--text"
                >CMT Fabrics</v-card-text
              >
              <v-tab href="#fabrics" @click="curSupplier = null">
                Fabric Suppliers
                <v-icon
                  size="19"
                  class="d-flex ml-auto"
                  v-if="!isPOEnabled"
                  color="upgrade"
                  >mdi-arrow-up-bold-circle</v-icon
                >
              </v-tab>
              <v-tab v-if="isPOEnabled" href="#fabric_pos">
                Purchase Orders
                <v-icon
                  class="d-flex ml-auto"
                  v-if="isPOEnabled && missingFabricPosInfo"
                  color="error lighten-1"
                  >mdi-alert-circle-outline</v-icon
                >
              </v-tab>
              <v-tab href="#fabric_quantities">Default Lengths </v-tab>
              <v-card-text class="pb-2 pt-7 pl-5 font-weight-bold black--text"
                >Workflow</v-card-text
              >
              <v-tab href="#status">Statuses</v-tab>
              <!-- <v-tab href="#notification">Notifications</v-tab> -->
              <v-tab v-if="isReviewProcess" href="#review">
                Review Process
              </v-tab>
              <v-tab href="#tags">Customer Tags</v-tab>
            </v-card>
          </template>
          <template v-else>
            <v-tab href="#manufacturers" @click="curManu = null"
              >Manufacturers & Forms
            </v-tab>
            <v-tab href="#linked_measurements">Connected Measurements</v-tab>
            <v-tab v-if="isMeasurementBoundary" href="#boundaries">
              Measurement Boundaries
            </v-tab>
            <v-tab href="#alterations">Alterations</v-tab>
            <v-tab href="#template">Style Templates</v-tab>
            <v-tab href="#measurement_template">Measurement Templates</v-tab>
            <v-tab href="#tryon_template">Try-on Sizes</v-tab>
            <v-tab href="#fabrics">CMT Fabric Suppliers </v-tab>
            <v-tab v-if="isPOEnabled" href="#fabric_pos">Purchase Orders</v-tab>
            <v-tab href="#fabric_quantities">Fabric Lengths</v-tab>
            <v-tab href="#status">Garment Status</v-tab>
            <v-tab v-if="isReviewProcess" href="#review">Review Process</v-tab>
            <v-tab href="#tags">Tags</v-tab>
          </template>
          <v-tabs-items :value="tab" class="pt-1">
            <v-tab-item value="manufacturers" class="mb-10" :transition="false">
              <!-- Order Management -->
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
              value="linked_measurements"
              class="mb-10"
              :transition="false"
            >
              <LinkedMeasurements ref="linkedMeasurements"></LinkedMeasurements>
            </v-tab-item>
            <!-- Measurement Boundaries -->
            <v-tab-item value="boundaries" class="mb-10" :transition="false">
              <ManageMeasurementBoundaries
                ref="boundaries"
              ></ManageMeasurementBoundaries>
            </v-tab-item>
            <v-tab-item value="alterations" class="mb-10" :transition="false">
              <Alterations ref="alterations"></Alterations>
            </v-tab-item>
            <!-- Templates -->
            <v-tab-item value="template" class="mb-10" :transition="false">
              <ManageTemplates ref="templates"></ManageTemplates>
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
            <v-tab-item
              value="tryon_template"
              class="mb-10"
              :transition="false"
            >
              <manage-tryon-sizes ref="tryonTemplates"></manage-tryon-sizes>
            </v-tab-item>
            <!-- Fabrics -->
            <v-tab-item value="fabrics" class="mb-10" :transition="false">
              <manage-supplier-setting
                v-if="curSupplier"
                :supplier="curSupplier"
                @back="curSupplier = null"
              ></manage-supplier-setting>
              <manage-supplier-general-setting
                v-else
                ref="manageFabrics"
                @manage-supplier="showSupplierSetting"
              ></manage-supplier-general-setting>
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
            <v-tab-item
              v-if="isPOEnabled"
              eager
              value="fabric_pos"
              class="mb-10"
              :transition="false"
            >
              <manage-fabric-pos
                ref="fabricPos"
                @missing-fabric-pos-info="handleMissingFabricPosInfo"
              ></manage-fabric-pos>
            </v-tab-item>
            <!-- Workflow -->
            <v-tab-item value="status" class="mb-10" :transition="false">
              <Status ref="status"></Status>
            </v-tab-item>
            <!-- <v-tab-item value="notifications" class="mb-10" :transition="false">
              <ManageNotifications ref="nofitications"></ManageNotifications>
            </v-tab-item> -->
            <v-tab-item value="review" class="mb-10" :transition="false">
              <ManageReview ref="review"></ManageReview>
            </v-tab-item>
            <v-tab-item value="tags" class="mb-10" :transition="false">
              <Tags ref="tags"></Tags>
            </v-tab-item>
          </v-tabs-items>
        </v-tabs>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import LinkedMeasurements from "@/components/store/admin-settings/linked-measurements/LinkedMeasurements";
import ManageStoreManufacturers from "@/components/store/admin-settings/manufacturer-options/ManageStoreManufacturers";
import ManageManufacturerSetting from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerSetting";
import Alterations from "@/components/store/admin-settings/alterations/ManageAlterations";
import ManageTemplates from "@/components/store/admin-settings/design-templates/ManageTemplates";
import ManageMeasurementTemplates from "@/components/store/admin-settings/measurement-templates/MeasurementManageTemplates";
import ManageTryonSizes from "@/components/store/admin-settings/tryon-sizes/ManageTryonSizes";
import Status from "@/components/store/admin-settings/ManageStatus";
import ManageReview from "@/components/store/admin-settings/review/ManageReview";
import Tags from "@/components/store/admin-settings/tags/ManageTags";
import ManageSupplierGeneralSetting from "@/components/store/admin-settings/fabric-suppliers/ManageSupplierGeneralSetting";
import ManageSupplierSetting from "@/components/store/admin-settings/fabric-suppliers/ManageSupplierSetting";
import ManageFabricQuantities from "@/components/store/admin-settings/fabrics/ManageQuantities";
import ManageFabricPos from "@/components/store/admin-settings/fabric-pos/ManageFabricPos";
import ManageMeasurementBoundaries from "@/components/store/admin-settings/boundaries/ManageMeasurementBoundaries";

// import ManageNotifications from "@/components/store/admin-settings/notifications/ManageNotifications.vue";

export default {
  name: "AdminSettings",
  components: {
    LinkedMeasurements,
    ManageStoreManufacturers,
    ManageManufacturerSetting,
    ManageTemplates,
    ManageTryonSizes,
    Status,
    ManageSupplierGeneralSetting,
    ManageSupplierSetting,
    ManageFabricPos,
    ManageFabricQuantities,
    Tags,
    ManageMeasurementTemplates,
    Alterations,
    ManageReview,
    ManageMeasurementBoundaries,
    // ManageNotifications,
  },
  data() {
    return {
      loading: false,
      curManu: null,
      curSupplier: null,
      missingFabricPosInfo: false,
    };
  },
  mounted() {
    // const missingInfo = this.isAddressMissingValue || this.isEmailMissingValue;
    // this.$emit("missing-fabric-pos-info", missingInfo);

    // setTimeout(() => {
    //   this.$refs.tabs.callSlider();
    // }, 1000);
    this.$root.$on("update-manu", async () => {
      if (!this.curManu) {
        return;
      }
      const manufacturerFabrics = await this.getManufacturerFabrics(
        this.curManu.id
      );
      this.curManu.manufacturerFabrics = manufacturerFabrics;
      this.$root.$emit("update-fabrics");
    });
  },
  computed: {
    ...mapGetters([
      "storeId",
      "isLinkedEnabled",
      "isAltsEnabled",
      "isPOEnabled",
      "isMultiStoreEnabled",
      "isReviewProcess",
      "isMeasurementBoundary",
    ]),
    tab: {
      set(tab) {
        if (tab === "manufacturers" && this.$refs.manufacturer) {
          this.$refs.manufacturer.getManufacturers();
        } else if (tab === "email" && this.$refs.orderEmails) {
          this.$refs.orderEmails.getEmails();
        } else if (tab === "template" && this.$refs.templates) {
          this.$refs.templates.fetchForms();
        } else if (
          tab === "linked_measurements" &&
          this.$refs.linkedMeasurements
        ) {
          this.$refs.linkedMeasurements.fetchLinkedMeasurements();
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
      this.curSupplier = null;
      this.setCurTab(this.tab);
    },
  },
  methods: {
    ...mapActions(["setCurTab"]),
    showManuDetailSetting(manu) {
      this.curManu = manu;
    },
    showSupplierSetting(supplier) {
      this.curSupplier = supplier;
    },
    handleMissingFabricPosInfo(missingInfo) {
      this.missingFabricPosInfo = missingInfo;
    },
    async getManufacturerFabrics(manuId) {
      try {
        const resp = await this.$http.get(
          `/manufacturers/fabrics/${this.storeId}/${manuId}`
        );

        resp.data.sort((a, b) => {
          if (a.fabricSource.name > b.fabricSource.name) {
            return 1;
          } else if (a.fabricSource.name < b.fabricSource.name) {
            return -1;
          }
          return 0;
        });

        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
      return [];
    },
  },
};
</script>
<style scoped lang="scss">
.v-tabs.v-tabs--vertical .v-tab {
  padding: 11px 26px 12px 24px;
  .tab-icon {
    color: rgba(0, 0, 0, 0.34) !important;
    margin-right: 16px;
  }
  &.v-tab--active .tab-icon {
    color: rgba(0, 0, 0, 0.9) !important;
  }
}
.v-tabs.v-tabs--vertical.gap::v-deep .v-tabs-bar__content {
  margin-right: 16px;
}
::v-deep .v-tabs-slider-wrapper {
  display: none;
}
</style>
