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
          :vertical="$vuetify.breakpoint.smAndUp"
          color="#444"
          :slider-size="$vuetify.breakpoint.mdAndUp ? 3 : 2"
        >
          <template v-if="$vuetify.breakpoint.smAndUp">
            <v-card flat :class="$vuetify.breakpoint.smOnly ? 'mr-0' : 'mr-6'">
              <v-card-text class="pb-2 pl-5 pt-2 font-weight-bold black--text"
                >Order Management</v-card-text
              >
              <v-tab href="#manufacturers" @click="curManu = null"
                >Manufacturers & Forms
              </v-tab>
              <v-tab href="#linked_measurements" class="text-left">
                Connected Measurements
                <v-icon
                  size="19"
                  class="d-flex ml-auto"
                  v-if="!isLinkedEnabled"
                  color="upgrade"
                  >mdi-arrow-up-bold-circle</v-icon
                >
              </v-tab>
              <v-tab href="#alterations"
                >Alterations<v-icon
                  size="19"
                  class="d-flex ml-auto"
                  v-if="!isAltsEnabled"
                  color="upgrade"
                  >mdi-arrow-up-bold-circle</v-icon
                ></v-tab
              >

              <v-card-text class="pb-2 pt-8 pl-5 font-weight-bold black--text"
                >Templates</v-card-text
              >
              <v-tab href="#template">Style Templates</v-tab>
              <v-tab href="#measurement_template">Measurement Templates</v-tab>
              <v-tab href="#tryon_template">Try-on Sizes</v-tab>

              <v-card-text class="pb-2 pt-8 pl-5 font-weight-bold black--text"
                >Fabrics</v-card-text
              >
              <v-tab href="#fabrics" @click="curSupplier = null">
                Suppliers
              </v-tab>
              <v-tab href="#fabric_pos">
                Purchase Orders
                <v-icon
                  size="19"
                  class="d-flex ml-auto"
                  v-if="!isPOEnabled"
                  color="upgrade"
                  >mdi-arrow-up-bold-circle</v-icon
                >
                <v-icon
                  class="d-flex ml-auto"
                  v-else-if="isPOEnabled && missingFabricPosInfo"
                  color="error"
                  >mdi-alert-circle</v-icon
                >
              </v-tab>
              <v-tab href="#fabric_quantities">Default Lengths </v-tab>

              <v-card-text class="pb-2 pt-8 pl-5 font-weight-bold black--text"
                >Workflow</v-card-text
              >
              <v-tab href="#status">Statuses & Timers</v-tab>
              <v-tab href="#review">
                Review Process
                <v-icon
                  size="19"
                  class="d-flex ml-auto"
                  v-if="!isReviewProcess"
                  color="upgrade"
                  >mdi-arrow-up-bold-circle</v-icon
                >
              </v-tab>
              <v-tab href="#tags">Customer Tags</v-tab>
              <v-card-text class="pb-2 pt-8 pl-5 font-weight-bold black--text"
                >Account Management</v-card-text
              >
              <v-tab
                href="#account_options"
                v-if="$auth.isGlobalAdmin || $auth.isStoreOwner"
              >
                Account Options
              </v-tab>
              <v-tab href="#users">Team Members</v-tab>
              <v-tab href="#multi_stores" v-if="isMultiStoreEnabled">
                Multi-Store
              </v-tab>
            </v-card>
          </template>
          <template v-else>
            <v-tab href="#manufacturers" @click="curManu = null"
              >Manufacturers
            </v-tab>
            <v-tab href="#alterations">Alterations</v-tab>
            <v-tab href="#linked_measurements">Linked Measurements</v-tab>
            <v-tab href="#template">Style Templates</v-tab>
            <v-tab href="#measurement_template">Measurement Templates</v-tab>
            <v-tab href="#tryon_template">Try-on Sizes</v-tab>
            <v-tab href="#fabrics" @click="curSupplier = null">
              Fabric Suppliers
            </v-tab>
            <v-tab href="#fabric_quantities">Fabric Lengths</v-tab>
            <v-tab href="#fabric_pos">Purchase Orders</v-tab>
            <v-tab href="#status">Garment Status</v-tab>
            <v-tab
              href="#account_options"
              v-if="$auth.isGlobalAdmin || $auth.isStoreOwner"
            >
              Account Options
            </v-tab>
            <v-tab href="#users">Team Members</v-tab>
            <v-tab href="#tags">Tags</v-tab>
            <v-tab href="#multi_stores" v-if="isMultiStoreEnabled">
              Multi-Store
            </v-tab>
            <v-tab href="#review">Review Process</v-tab>
          </template>
          <v-tabs-items :value="tab">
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
            <v-tab-item value="alterations" class="mb-10" :transition="false">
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
            <v-tab-item value="status" class="mb-10" :transition="false">
              <Status ref="status"></Status>
            </v-tab-item>
            <v-tab-item value="review" class="mb-10" :transition="false">
              <ManageReview ref="review"></ManageReview>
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
              <manage-fabric-pos
                ref="fabricPos"
                @missing-fabric-pos-info="handleMissingFabricPosInfo"
              ></manage-fabric-pos>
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
            <v-tab-item
              value="multi_stores"
              class="mb-10"
              :transition="false"
              v-if="isMultiStoreEnabled"
            >
              <multi-stores ref="multiStores"></multi-stores>
            </v-tab-item>
            <v-tab-item
              value="account_options"
              class="mb-10"
              :transition="false"
              v-if="$auth.isGlobalAdmin || $auth.isStoreOwner"
            >
              <manage-account-option
                ref="accountOptions"
              ></manage-account-option>
            </v-tab-item>
          </v-tabs-items>
        </v-tabs>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { mapGetters } from "vuex";
import LinkedMeasurements from "@/components/store/admin-settings/linked-measurements/LinkedMeasurements";
import ManageStoreManufacturers from "@/components/store/admin-settings/manufacturer-options/ManageStoreManufacturers";
import ManageManufacturerSetting from "@/components/store/admin-settings/manufacturer-options/ManageManufacturerSetting";
import Alterations from "@/components/store/admin-settings/alterations/ManageAlterations";
import ManageTemplates from "@/components/store/admin-settings/design-templates/ManageTemplates";
import ManageMeasurementTemplates from "@/components/store/admin-settings/measurement-templates/MeasurementManageTemplates";
import ManageTryonSizes from "@/components/store/admin-settings/tryon-sizes/ManageTryonSizes";
import ManageOrderEmails from "@/components/store/admin-settings/ManageOrderEmails";
import Status from "@/components/store/admin-settings/ManageStatus";
import ManageReview from "@/components/store/admin-settings/review/ManageReview";
import Tags from "@/components/store/admin-settings/tags/ManageTags";
import Users from "@/components/store/admin-settings/users/ManageUsers";
import ManageSupplierGeneralSetting from "@/components/store/admin-settings/fabric-suppliers/ManageSupplierGeneralSetting";
import ManageSupplierSetting from "@/components/store/admin-settings/fabric-suppliers/ManageSupplierSetting";
import ManageFabricQuantities from "@/components/store/admin-settings/fabrics/ManageQuantities";
import ManageFabricPos from "@/components/store/admin-settings/fabric-pos/ManageFabricPos";
import MultiStores from "@/components/store/admin-settings/multi-stores/MultiStores";
import ManageAccountOption from "@/components/store/admin-settings/account-options/ManageAccountOption";
import { openSupportSite } from "@/utils/supportSite";

export default {
  name: "AdminSettings",
  components: {
    LinkedMeasurements,
    ManageStoreManufacturers,
    ManageManufacturerSetting,
    ManageTemplates,
    ManageOrderEmails,
    ManageTryonSizes,
    Status,
    Users,
    ManageSupplierGeneralSetting,
    ManageSupplierSetting,
    ManageFabricPos,
    ManageFabricQuantities,
    Tags,
    ManageMeasurementTemplates,
    Alterations,
    MultiStores,
    ManageAccountOption,
    ManageReview,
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
    setTimeout(() => {
      this.$refs.tabs.callSlider();
    }, 1000);
    this.$nextTick(() => {
      this.handleMissingFabricPosInfo(this.isMissingInfo());
    });
  },
  computed: {
    ...mapGetters([
      "isLinkedEnabled",
      "isAltsEnabled",
      "isPOEnabled",
      "isMultiStoreEnabled",
      "isReviewProcess",
    ]),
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
      this.curSupplier = null;
    },
  },
  methods: {
    openSupportSite,
    showManuDetailSetting(manu) {
      this.curManu = manu;
    },
    showSupplierSetting(supplier) {
      this.curSupplier = supplier;
    },
    handleMissingFabricPosInfo(missingInfo) {
      this.missingFabricPosInfo = missingInfo;
    },
    isMissingInfo() {
      // Access the child component using the ref
      const childComponent = this.$refs.fabricPos;

      // Check if the child component is available and the method exists
      if (childComponent && childComponent.isAddressMissingValue) {
        // Check if either the address or email is missing
        const missingInfo =
          childComponent.isAddressMissingValue() ||
          childComponent.isEmailMissingValue();

        return missingInfo;
      }

      return false;
    },
  },
};
</script>
<style scoped lang="scss"></style>
