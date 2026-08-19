<template>
  <v-dialog
    v-model="dialog"
    :activator="activator"
    transition="dialog-bottom-transition"
    scrollable
    fullscreen
  >
    <v-card v-if="garment">
      <!-- TOOLBAR -->
      <v-toolbar
        height="46"
        :dense="$vuetify.breakpoint.xs"
        color="grey darken-4"
      >
        <v-toolbar-title class="ml-3 d-none d-sm-flex white--text">
          Review Garments
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <!-- Close Button -->
        <v-btn color="primary" @click="close(), $emit('modalhide')">
          Close
          <v-chip
            v-if="$vuetify.breakpoint.mdAndUp"
            class="keyboard-hint ml-2 white--text"
            x-small
            label
          >
            ESC
          </v-chip>
        </v-btn>
        <!-- modalhide necessary? links to softreset() -->
      </v-toolbar>
      <template v-if="garments.length > 1">
        <v-tabs :value="garment.id">
          <v-tab
            v-for="garment in garments"
            :key="garment.id"
            :tab-value="garment.id"
            @click="handleSwitchGarment(garment.id)"
          >
            <div
              class="d-flex flex-column align-start justify-start tab-wrapper"
            >
              <!-- Garment Type -->
              <div class="font-weight-bold">
                <span v-if="garment.form && garment.form.garmentType">
                  {{ garment.form.garmentType.name }}
                </span>
                <span
                  v-else-if="garment.form && garment.form.compositeGarmentType"
                >
                  {{ garment.form.compositeGarmentType.name }}
                </span>
                <span v-else>
                  {{ garment.garmentTypeName }}
                </span>
              </div>
              <!-- Mfr Name -->
              <div class="grey--text">
                {{
                  garment.form
                    ? garment.form.manufacturer.showName
                    : garment.lockedData.manufacturerDisplayName
                    ? garment.lockedData.manufacturerDisplayName
                    : garment.lockedData.manufacturerName
                }}
              </div>
              <div class="grey--text">{{ garment.garmentNumber }}</div>
            </div>
          </v-tab>
        </v-tabs>
      </template>
      <v-card-text
        ref="scrolldiv"
        class="scrollable custom-scroll pb-12"
        tabindex="-1"
        style="outline: none !important; height: -webkit-fill-available"
      >
        <div style="margin: 0 auto; max-width: 1280px">
          <!-- Download PDF Button -->
          <div class="w-100 d-flex justify-end mb-3">
            <!-- Conversion Switch -->
            <v-switch
              v-if="
                manufacturerData &&
                (manufacturerData.unit !== manufacturerData.targetUnit ||
                  (manufacturerData.unit == 0 &&
                    manufacturerData.heightUnit !==
                      manufacturerData.targetHeightUnit))
              "
              dense
              class="mr-8 mt-0 pt-0"
              color="primary"
              hide-details
              v-model="isShowConversions"
              @change="saveIsShowConversion"
              inset
            >
              <template v-slot:label>
                <div>Show Conversions</div>
              </template>
            </v-switch>
            <v-btn depressed @click="print">
              <v-icon left size="18">mdi-tray-arrow-down</v-icon>
              Download PDF
            </v-btn>
          </div>
          <!--TOP CARDS-->
          <v-row class="mb-1">
            <v-col class="col-md-6 col-sm-12 col-xs-12">
              <!-- ORDER INFO CARD -->
              <v-card-title class="px-0 pt-0 pb-3">
                <span v-if="garment.form && garment.form.garmentType">
                  {{ garment.form.garmentType.name }}
                </span>
                <span
                  v-else-if="garment.form && garment.form.compositeGarmentType"
                >
                  {{ garment.form.compositeGarmentType.name }}
                </span>
                <span v-else>{{ garment.garmentTypeName }}</span>
                <v-divider class="ml-3 grey"></v-divider>
              </v-card-title>
              <v-row>
                <v-col class="col-md-6 col-sm-6 col-xs-12">
                  <v-list class="py-0 field">
                    <!-- Account -->
                    <v-list-item>
                      <v-list-item-content class="field-name">
                        Account
                      </v-list-item-content>
                      <v-list-item-content class="field-value">
                        {{ storeName }}
                      </v-list-item-content>
                      <!-- <v-list-item-action></v-list-item-action> -->
                    </v-list-item>
                    <!-- Store -->
                    <v-list-item
                      v-if="isMultiStoreEnabled || isMultiStoreEnabledForPortal"
                    >
                      <v-list-item-content class="field-name">
                        Ship To
                      </v-list-item-content>
                      <v-list-item-content class="field-value">
                        {{ storeLocationName }}
                      </v-list-item-content>
                      <!-- <v-list-item-action></v-list-item-action> -->
                    </v-list-item>
                    <!-- Created Date -->
                    <v-list-item>
                      <v-list-item-content class="field-name">
                        Created
                      </v-list-item-content>
                      <v-list-item-content class="field-value">
                        <date-span :date="garment.createdDate" />
                      </v-list-item-content>
                      <!-- <v-list-item-action></v-list-item-action> -->
                    </v-list-item>
                    <!-- Customer Name -->
                    <v-list-item>
                      <v-list-item-content class="field-name">
                        Customer
                      </v-list-item-content>
                      <v-list-item-content
                        class="field-value"
                        v-if="ongoingCustomer"
                      >
                        {{ ongoingCustomer.firstName }}
                        {{ ongoingCustomer.lastName }}
                      </v-list-item-content>
                      <!-- <v-list-item-action></v-list-item-action> -->
                    </v-list-item>
                    <!-- Garment Type -->
                    <!-- <v-list-item>
                      <v-list-item-content class="field-name">
                        Garment
                      </v-list-item-content>
                      <v-list-item-content class="field-value">
                        <span v-if="garment.form && garment.form.garmentType">
                          {{ garment.form.garmentType.name }}
                        </span>
                        <span
                          v-else-if="
                            garment.form && garment.form.compositeGarmentType
                          "
                        >
                          {{ garment.form.compositeGarmentType.name }}
                        </span>
                        <span v-else>
                          {{ garment.garmentTypeName }}
                        </span>
                      </v-list-item-content>
                    </v-list-item> -->
                    <!-- Rep -->
                    <v-list-item>
                      <v-list-item-content class="field-name">
                        Sales Rep
                      </v-list-item-content>
                      <v-list-item-content class="field-value">
                        {{ order.storeUserFirstName }}
                        <!-- {{ order.storeUserLastName }} -->
                      </v-list-item-content>
                      <!-- <v-list-item-action></v-list-item-action> -->
                    </v-list-item>
                  </v-list>
                </v-col>
                <v-col class="col-md-6 col-sm-6 col-xs-12">
                  <v-list class="py-0">
                    <!-- Static like Retailer Need-By below, not a field: the
                         dynamic items are manufacturer form fields, and the
                         quantity lives on the garment record. Highlighted
                         when 2+ so a multi-unit garment is impossible to miss
                         at lock time. -->
                    <v-list-item
                      :class="{ 'qty-row--multi': garmentQuantity >= 2 }"
                    >
                      <v-list-item-content class="field-name">
                        Garment Quantity
                      </v-list-item-content>
                      <v-list-item-content class="field-value">
                        {{ garmentQuantity }}
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Dynamic List Items -->
                    <custom-list-item
                      :items="designBookendGarmentInfoAndGeneralInfo"
                      :garment="garment"
                    />
                    <v-list-item>
                      <v-list-item-content class="field-name">
                        Retailer Need-By
                      </v-list-item-content>
                      <v-list-item-content class="field-value">
                        <date-span :date="garment.retNeedByDate" />
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </v-col>
              </v-row>
            </v-col>
            <v-col
              v-if="garment.isAllowFabric"
              class="col-md-6 col-sm-12 col-xs-12"
            >
              <!-- FABRIC CARD - SINGLE FABRIC -->
              <template
                v-if="!garment.fabric_source2 && !garment.fabric_source3"
              >
                <v-card-title class="px-0 pt-0 pb-3">
                  Fabric
                  <v-divider class="ml-3 grey"></v-divider>
                </v-card-title>
                <v-row>
                  <!-- FABRIC INFO -->
                  <v-col class="col-md-6 col-sm-6 col-xs-12">
                    <v-list class="py-0">
                      <custom-list-item
                        :items="fabricAndButton.childField"
                        :garmentId="garment.id"
                        :garment="garment"
                        isFabricFields
                        :fabric="fabric"
                        :fabric2="fabric2"
                        :fabric3="fabric3"
                        :fabricSources="fabricSources"
                        ref="fabricInfo"
                      />
                    </v-list>
                  </v-col>
                  <!-- FABRIC PHOTO -->
                  <v-col class="col-md-6 col-sm-6 col-xs-12">
                    <div
                      v-if="
                        fabricAndButton.img &&
                        fabricAndButton.img.length &&
                        fabricAndButton.img[0].selectedItem
                      "
                      class="photo-container fabric d-flex justify-center align-center"
                    >
                      <img
                        :class="{ rotate: fabricRotate }"
                        :src="
                          UpdateFabricURL(fabricAndButton.img[0].selectedItem)
                        "
                        class="photo img-optimize rlfabric"
                      />
                    </div>
                    <div v-else style="font-size: 0.9rem" class="grey--text">
                      No fabric image available
                    </div>
                  </v-col>
                </v-row>
              </template>
              <!-- FABRIC CARD - 2 FABRICS -->
              <template v-else>
                <v-row>
                  <v-col class="col-md-6 col-sm-6 col-xs-12">
                    <v-card-title class="px-0 pt-0 pb-3">
                      Fabric 1
                      <v-divider class="ml-3 grey"></v-divider>
                    </v-card-title>
                    <v-row>
                      <!-- FABRIC INFO -->
                      <v-col class="col-md-12">
                        <v-list class="py-0">
                          <custom-list-item
                            :items="fabricAndButton.childField"
                            :garmentId="garment.id"
                            :garment="garment"
                            isFabricFields
                            :fabric="fabric"
                            :fabric2="fabric2"
                            :fabric3="fabric3"
                            :fabricSources="fabricSources"
                            ref="fabricInfo1"
                          />
                        </v-list>
                      </v-col>
                      <!-- FABRIC PHOTO -->
                      <v-col
                        class="col-md-12"
                        v-if="
                          fabricAndButton.img &&
                          fabricAndButton.img.length &&
                          fabricAndButton.img[0].selectedItem
                        "
                      >
                        <div
                          class="photo-container fabric d-flex justify-center align-center"
                        >
                          <img
                            :class="{ rotate: fabricRotate }"
                            :src="
                              UpdateFabricURL(
                                fabricAndButton.img[0].selectedItem
                              )
                            "
                            class="photo img-optimize rlfabric"
                          />
                        </div>
                        <!-- <div
                          v-else
                          style="font-size: 0.9rem"
                          class="grey--text"
                        >
                          No fabric image available
                        </div> -->
                      </v-col>
                    </v-row>
                  </v-col>
                  <v-col
                    v-if="garment.fabric_source2"
                    class="col-md-6 col-sm-6 col-xs-12"
                  >
                    <v-card-title class="px-0 pt-0 pb-3">
                      Fabric 2
                      <v-divider class="ml-3 grey"></v-divider>
                    </v-card-title>
                    <v-row>
                      <!-- SECOND FABRIC INFO -->
                      <v-col class="col-md-12">
                        <v-list class="py-0">
                          <custom-list-item
                            :items="secondFabricObj.form"
                            :garmentId="garment.id"
                            :garment="garment"
                            isFabricFields
                            isSecond
                            :fabric="fabric"
                            :fabric2="fabric2"
                            :fabric3="fabric3"
                            :fabricSources="fabricSources"
                            ref="fabricInfo2"
                          />
                        </v-list>
                      </v-col>
                      <!-- SECOND FABRIC PHOTO -->
                      <v-col class="col-md-12" v-if="garment.fabric_image2">
                        <div
                          class="photo-container fabric d-flex justify-center align-center"
                        >
                          <img
                            :class="{ rotate: fabricRotate2 }"
                            :src="UpdateFabricURL(garment.fabric_image2)"
                            class="photo img-optimize rlfabric"
                          />
                        </div>
                        <!-- <div
                          v-else
                          style="font-size: 0.9rem"
                          class="grey--text"
                        >
                          No fabric image available
                        </div> -->
                      </v-col>
                    </v-row>
                  </v-col>
                  <v-col
                    v-if="garment.fabric_source3"
                    class="col-md-6 col-sm-6 col-xs-12"
                  >
                    <v-card-title class="px-0 pt-0 pb-3">
                      Fabric 3
                      <v-divider class="ml-3 grey"></v-divider>
                    </v-card-title>
                    <v-row>
                      <!-- THIRD FABRIC INFO -->
                      <v-col class="col-md-12">
                        <v-list class="py-0">
                          <custom-list-item
                            :items="thirdFabricObj.form"
                            :garmentId="garment.id"
                            :garment="garment"
                            isFabricFields
                            isThird
                            :fabric="fabric"
                            :fabric2="fabric2"
                            :fabric3="fabric3"
                            :fabricSources="fabricSources"
                            ref="fabricInfo3"
                          />
                        </v-list>
                      </v-col>
                      <!-- THIRD FABRIC PHOTO -->
                      <v-col class="col-md-12" v-if="garment.fabric_image3">
                        <div
                          class="photo-container fabric d-flex justify-center align-center"
                        >
                          <img
                            :class="{ rotate: fabricRotate3 }"
                            :src="UpdateFabricURL(garment.fabric_image3)"
                            class="photo img-optimize rlfabric"
                          />
                        </div>
                        <!-- <div
                          v-else
                          style="font-size: 0.9rem"
                          class="grey--text"
                        >
                          No fabric image available
                        </div> -->
                      </v-col>
                    </v-row>
                  </v-col>
                </v-row>
              </template>
            </v-col>
          </v-row>

          <!-- Single Garment -->
          <template v-if="garment.form && garment.form.garmentType">
            <v-row>
              <v-col class="col-12 col-sm-7 col-md-7">
                <!-- DESIGN FIELDS -->
                <user-generated-form-fields
                  :childField="userGeneratedFormFieldsDesign"
                  :garmentType="garment.form.garmentType.name"
                  :status="garment.garmentStatus"
                  :section="section.design"
                  :manufacturerData="manufacturerData"
                  :isShowConversions="isShowConversions"
                />
              </v-col>
              <v-col class="col-12 col-sm-5 col-md-5">
                <!--MEASUREMENTS-->
                <user-generated-form-fields-two-line
                  :garment="garment"
                  :childField="userGeneratedFormFieldsMeasurement"
                  :garmentType="garment.form.garmentType.name"
                  :garmentTypeId="garment.form.garmentType.id"
                  :status="garment.garmentStatus"
                  :section="section.measurements"
                  :whFields="measurementsBookendBasicInfo"
                  :lockedFields="lastLockedMeasurementFields"
                  :isDisplayPostureField="isDisplayPostureField"
                  :manufacturerData="manufacturerData"
                  :isShowConversions="isShowConversions"
                  :customerProfiles="customerProfiles"
                  :defaultProfileFields="defaultProfileFields"
                  :customerMeasurementSections="customerMeasurementSections"
                  :forms="forms"
                />
              </v-col>
            </v-row>
          </template>
          <!-- Composite Garment -->
          <template v-if="garment.form && !garment.form.garmentType">
            <v-row
              v-for="(parentArray, indx) in structureComposite"
              :key="indx"
            >
              <v-col class="col-12 col-sm-7 col-md-7">
                <!-- DESIGN FIELDS -->
                <template>
                  <user-generated-form-fields
                    v-for="(n, i) in parentArray.design"
                    :key="'c' + i"
                    :childField="n.form"
                    :garmentType="n.gType"
                    :status="garment.garmentStatus"
                    :section="section.design"
                    :manufacturerData="manufacturerData"
                    :isShowConversions="isShowConversions"
                  />
                </template>
              </v-col>
              <v-col class="col-12 col-sm-5 col-md-5">
                <!--MEASUREMENTS-->
                <template v-if="garment.form && !garment.form.garmentType">
                  <user-generated-form-fields-two-line
                    v-for="(n, i) in parentArray.measurement"
                    :garment="garment"
                    :key="'b' + i"
                    :childField="n.form"
                    :garmentType="n.gType"
                    :garmentTypeId="n.gTypeId"
                    :status="garment.garmentStatus"
                    :section="section.measurements"
                    :whFields="indx === 0 ? measurementsBookendBasicInfo : []"
                    :lockedFields="getLastLockedFieldForGarment(n.gType)"
                    :composite="true"
                    :isDisplayPostureField="isDisplayPostureField"
                    :manufacturerData="manufacturerData"
                    :isShowConversions="isShowConversions"
                    :customerProfiles="customerProfiles"
                    :defaultProfileFields="defaultProfileFields"
                    :customerMeasurementSections="customerMeasurementSections"
                    :forms="forms"
                  />
                </template>
              </v-col>
            </v-row>
          </template>
          <!-- Form Delete Garment -->
          <!-- DESIGN PHOTOS -->
          <template
            v-if="backBookendDesign.length && backBookendDesign[0].selectedItem"
          >
            <v-row>
              <v-col
                class="col-12 col-md-6 col-sm-6"
                v-for="(n, index) in backBookendDesign"
                :key="'a' + index"
              >
                <div
                  class="photo-container photo-container-full d-flex align-center justify-center"
                  v-if="n.selectedItem"
                >
                  <!-- :class="{
													expand: activeDesignImageIndex.includes(index),
												}" -->
                  <!-- @click="expandDesignImg(index)" -->
                  <img :src="imgSrc(n.selectedItem)" class="photo photo-full" />
                </div>
              </v-col>
            </v-row>
          </template>
        </div>
        <v-overlay
          :value="loading"
          class="custom-overlay"
          :class="{ 'full-height-overlay': garments.length === 1 }"
          color="white"
          opacity="1"
        >
          <v-progress-circular
            color="grey lighten-2"
            indeterminate
            size="40"
            width="2"
          ></v-progress-circular>
        </v-overlay>
      </v-card-text>

      <!-- dialogue confirm lock -->
      <LockPromptModal
        ref="lockPromptModal"
        :isLoading="isLockLoading"
        @toggleLock="toggleLock"
        @lock-confirm="lockGarment()"
      />
      <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
    </v-card>
  </v-dialog>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import CustomListItem from '@/components/store/review-and-lock/CustomListItem';
  import UserGeneratedFormFields from '@/components/store/review-and-lock/UserGeneratedFormFields';
  import UserGeneratedFormFieldsTwoLine from '@/components/store/review-and-lock/UserGeneratedFormFieldsTwoLine';
  import LockPromptModal from '@/components/store/review-and-lock/LockPromptModal';
  import DownloadPdfSnack from '@/components/store/DownloadPdfSnack';
  import { mapGetters } from 'vuex';
  import {
    SECOND_FABRIC,
    THIRD_FABRIC,
    parseWriteInContentForMultiSelect,
  } from '@/utils/utils';
  import mixin from '@/utils/mixin';
  import { filters } from '@/utils/filters';
  import _ from 'lodash';

  export default {
    name: 'MultiReviewAndLock',
    mixins: [mixin],
    props: {
      activator: String,
      garments: {
        type: Array,
        default: () => [],
      },
      fabricSourcesForStore: {
        type: Array,
        default: () => [],
      },
      manufacturerFabricSources: {
        type: Array,
        default: () => [],
      },
      order: {
        type: Object,
        default: () => {},
      },
    },
    filters,
    components: {
      LockPromptModal,
      CustomListItem,
      UserGeneratedFormFields,
      UserGeneratedFormFieldsTwoLine,
      DownloadPdfSnack,
    },
    data() {
      return {
        section: {
          design: 'Style',
          measurements: 'Measurements',
        },
        garment: null,
        loading: false,
        dialog: false,
        storeName: localStorage.getItem('storeName') || '',
        MMdata: [],
        designBookendGarmentInfoAndGeneralInfo: [],
        measurementsBookendBasicInfo: [],
        userGeneratedFormFieldsMeasurement: [],
        userGeneratedFormFieldsDesign: [],
        backBookendMeasurements: [],
        backBookendDesign: [],
        fabricAndButton: {},
        activeDesignImageIndex: [],
        activeMeasurementImageIndex: [],
        tryonSizeFields: [],
        fabricRotate: null,
        fabricRotate2: null,
        fabricRotate3: null,
        disableLock: false,
        isLockLoading: false,
        secondFabricObj: _.cloneDeep(SECOND_FABRIC),
        thirdFabricObj: _.cloneDeep(THIRD_FABRIC),
        lastLockedMeasurementFields: [],
        isShowConversions: false,
        manufacturerData: null,
        isMultiStoreEnabledForPortal: false,
        customerProfiles: [],
        defaultProfileFields: [],
        forms: [],
        customerMeasurementSections: [],

        fabric: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        fabric2: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        fabric3: {
          fabric_image: '',
          fabric_source: '',
          fabric_collection: '',
          fabric_number: '',
          fabric_description: '',
          fabric_composition: '',
          fabric_length: 0,
          fabric_unit: 0,
          fabric_target_unit: 0,
          isStockFabric: false,
        },
        fields: {},
        gtfsData: [],
        viewReport: [],
      };
    },
    mounted() {
      this.secondFabricObj.form.splice(4, 1);
      this.thirdFabricObj.form.splice(4, 1);
    },
    computed: {
      // Rows created before quantity existed have no value; treat them as 1.
      garmentQuantity() {
        return Number((this.garment || {}).unitQuantity) || 1;
      },
      //computed property to construct new structure UI for composite garments merging 2 arrays
      structureComposite() {
        if (!this.garment) {
          return [];
        }

        let compositeParentArray = [];
        if (
          this.garment.form &&
          !this.garment.form.garmentType &&
          this.sortedDesignFields &&
          this.userGeneratedFormFieldsMeasurement
        ) {
          const design = this.sortedDesignFields;
          const topFieldsData = this.userGeneratedFormFieldsMeasurement.find(
            (el) => el.parentGarmentType == null
          );
          this.userGeneratedFormFieldsMeasurement =
            this.userGeneratedFormFieldsMeasurement.filter(
              (el) => el.parentGarmentType
            );
          const measurement = this.userGeneratedFormFieldsMeasurement;
          design.forEach((el, index) => {
            let findGarmentmatch = measurement.filter(
              (ele) => ele.gType === el.gType
            );
            if (topFieldsData && findGarmentmatch[0]?.form && index == 0) {
              findGarmentmatch[0].form.push(...topFieldsData.form);
            }
            const tryonSizeField = this.tryonSizeFields.find(
              (ele) => ele.garmentTypeId == el.parentGarmentType?.id
            );
            if (tryonSizeField && findGarmentmatch[0]?.form) {
              const lockedTryonSizeField =
                this.userGeneratedFormFieldsMeasurement.find(
                  (ele) =>
                    ele.inputType === 'TRY_ON_SIZE' &&
                    ele.garmentTypeId === el.gType.id
                );

              if (lockedTryonSizeField) {
                //
              } else {
                findGarmentmatch[0].form.unshift({
                  adminSnapshot: true,
                  createdBy: 'managedForm',
                  extra: 'list,md,none,none',
                  // fieldUid: "141b2191-2c49-4298-bcfc-b91fe7a0aa70",
                  globalField: null,
                  globalStatus: true,
                  header: 'Custom form',
                  hint: '',
                  id: 0,
                  inputType: 'TRY_ON_SIZE',
                  tryonSizeField: true,
                  isGlobal: true,
                  isTopField: false,
                  isVisible: true,
                  logic: '',
                  mfCode: null,
                  name: 'Try-on Size',
                  options: [],
                  parentGarmentType: {},
                  parentManufacturer: {},
                  required: false,
                  selectStatus: true,
                  selected: `${tryonSizeField.size} ${tryonSizeField.length}`,
                  sortOrder: 0,
                  store: null,
                  tid: 0,
                  toShow: true,
                  type: 'MEASUREMENT',
                });
              }
            }
            // if (!index) {
            //   findGarmentmatch.unshift(
            //     ...measurement.filter((ele) => !ele.gType)
            //   );
            // }
            compositeParentArray.push({
              design: [el],
              measurement: findGarmentmatch,
            });
          });
          if (this.garment.garmentStatus === 'locked' && design.length !== 3) {
            // compositeParentArray.reverse();
          }
        }
        return compositeParentArray;
      },
      storeLocationName() {
        return this.garment?.order?.storeLocation
          ? this.garment.order.storeLocation.location
          : '';
      },
      ...mapGetters({
        storeId: 'storeId',
        ongoingCustomer: 'ongoingCustomer',
        isMultiStoreEnabled: 'isMultiStoreEnabled',
      }),
      sortedDesignFields() {
        const arr = [...this.userGeneratedFormFieldsDesign];
        arr.sort((a, b) => {
          if (a.gTypeId > b.gTypeId) {
            return 1;
          } else if (a.gTypeId < b.gTypeId) {
            return -1;
          }
          return 0;
        });
        return arr;
      },
      isDisplayPostureField() {
        if (!this.garment) return false;
        if (this.garment.garmentStatus === 'locked') {
          return this.garment.isDisplayPostureField;
        } else {
          return this.garment.form.isDisplayPostureField;
        }
      },
      hasCollectionField() {
        const fabricFieldOption = this.garment?.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCollection;
      },
      hasDescriptionField() {
        const fabricFieldOption = this.garment?.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabDesc;
      },
      hasCompositionField() {
        const fabricFieldOption = this.garment?.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabComposition;
      },
      hasLengthField() {
        const fabricFieldOption = this.garment?.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabLength;
      },
      fabricSources() {
        if (!this.garment) {
          return [];
        }

        let fabricSourcesForGarment = _.cloneDeep(this.fabricSourcesForStore);
        if (!this.garment.hasManufacturerFabrics) {
          fabricSourcesForGarment = fabricSourcesForGarment.filter(
            (el) => !el.isStockFabric
          );
        } else {
          const inStockFabric = fabricSourcesForGarment[0];
          if (
            inStockFabric &&
            this.garment.form &&
            this.garment.form.manufacturer
          ) {
            inStockFabric.name = this.garment.form.manufacturer.showName;
          }
        }
        if (!this.garment.hasCMTFabrics) {
          fabricSourcesForGarment = fabricSourcesForGarment.filter(
            (el) => el.isStockFabric
          );
        }
        if (this.garment.hasManufacturerOrderedFabrics) {
          let stockFabricSources = fabricSourcesForGarment.filter(
            (el) => el.isStockFabric
          );
          let nonStockFabricSources = fabricSourcesForGarment.filter(
            (el) => !el.isStockFabric
          );
          let manuFabricSources = _.cloneDeep(this.manufacturerFabricSources);
          manuFabricSources = manuFabricSources.filter(
            (el) => el.manu.id == this.garment.form.manufacturer.id
          );
          manuFabricSources = manuFabricSources.map((el) => el.fabricSource);
          for (let mfs of manuFabricSources) {
            mfs.isStockFabric = 2;
          }
          fabricSourcesForGarment = [
            ...stockFabricSources,
            ...manuFabricSources,
            ...nonStockFabricSources,
          ];
        }
        return fabricSourcesForGarment;
      },
    },
    methods: {
      //Expand Image
      expandDesignImg(index) {
        if (this.activeDesignImageIndex.includes(index)) {
          this.activeDesignImageIndex = this.activeDesignImageIndex.filter(
            (el) => el !== index
          );
        } else {
          this.activeDesignImageIndex.push(index);
        }
      },
      expandMeasurementImg(index) {
        if (this.activeMeasurementImageIndex.includes(index)) {
          this.activeMeasurementImageIndex =
            this.activeMeasurementImageIndex.filter((el) => el !== index);
        } else {
          this.activeMeasurementImageIndex.push(index);
        }
      },
      //Auto-rotate Image
      async fitMeasurementImage(imgSrc) {
        if (imgSrc) {
          let img = await this.getMeasurementMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            return true;
          } else {
            return false;
          }
        }
      },
      async fitDesignImage(imgSrc) {
        if (imgSrc) {
          let img = await this.getDesignMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            return true;
          } else {
            return false;
          }
        }
      },
      async fitFabricImage(imgSrc) {
        if (imgSrc) {
          let img = await this.getFabricMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            this.fabricRotate = true;
          } else {
            this.fabricRotate = false;
          }
        }
      },
      async fitFabricImage2(imgSrc) {
        if (imgSrc) {
          let img = await this.getFabricMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            this.fabricRotate2 = true;
          } else {
            this.fabricRotate2 = false;
          }
        }
      },
      async fitFabricImage3(imgSrc) {
        if (imgSrc) {
          let img = await this.getFabricMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;
          if (aspectRatio < 1) {
            this.fabricRotate3 = true;
          } else {
            this.fabricRotate3 = false;
          }
        }
      },
      getMeasurementMeta(url) {
        return new Promise((resolve, reject) => {
          try {
            let img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject();
            img.src = url;
          } catch (err) {
            console.error(err);
          }
        });
      },
      getDesignMeta(url) {
        return new Promise((resolve, reject) => {
          let img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject();
          img.src = url;
        });
      },
      getFabricMeta(url) {
        if (url) {
          return new Promise((resolve, reject) => {
            let img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject();
            img.src = url;
          });
        }
      },
      async initialize() {
        const vm = this;
        const garmentStatus = vm.garment.garmentStatus;
        if (garmentStatus === 'locked') {
          const manufacturerID =
            this.garment.form && this.garment.form.manufacturer
              ? this.garment.form.manufacturer.id
              : this.garment.manufacturerId;
          const data = await vm.getFieldsData({ id: manufacturerID });
          vm.viewReport = vm.scopeLockedRowsForDisplay(data);
        } else {
          const data = await vm.getFieldsData(this.garment.form.manufacturer);
          vm.fields = data;
          vm.gtfsData = await vm.getGTFS();
        }
      },
      async open(garment, isRetailer = true) {
        this.garment = garment;
        this.dialog = true;
        this.loading = true;
        await this.fetchFabricSourceInfo();
        await this.initialize();

        this.fabricRotate = null;
        this.fabricRotate2 = null;
        this.fabricRotate3 = null;
        this.storeName = this.garment.order.store.name;

        this.secondFabricObj = _.cloneDeep(SECOND_FABRIC);
        this.secondFabricObj.form.splice(4, 1);
        this.thirdFabricObj = _.cloneDeep(THIRD_FABRIC);
        this.thirdFabricObj.form.splice(4, 1);

        this.lastLockedMeasurementFields = [];
        this.manufacturerData = null;

        if (!isRetailer) {
          this.isMultiStoreEnabledForPortal =
            this.garment.order.store.isMultiStoreEnabled;
        }

        // if (this.$refs.fabricInfo) {
        //   this.$refs.fabricInfo.updateFabricInfo();
        // } else if (this.$refs.fabricInfo1) {
        //   this.$refs.fabricInfo1.updateFabricInfo();
        //   this.$refs.fabricInfo2.updateFabricInfo();
        // }
        await this.getUserOption();
        await this.fetchLastMeasurement();
        await this.getCustomerProfilesForGarment();
        await this.getDefaultCustomerProfilesByFilter();
        if (this.garment.form && this.garment.form.manufacturer) {
          await this.getManufacturerData(this.garment.form.manufacturer.id);
        }
        await this.fetchTryonFields();
        await this.getMeasurementSectionsData();
        if (this.garment.garmentStatus === 'locked') {
          this.edit = false;
          this.showReport();
        } else {
          this.setItemGI();
          this.setItemMeasurementBasicInfo();
          await this.setUserGeneratedFormFields();
          await this.setBackBookendMeasurements();
          this.setBackBookendDesign();
          await this.setFabricAndButton();
        }
        await this.fitFabricImage();
        await this.fitFabricImage2(
          this.UpdateFabricURL(this.garment.fabric_image2)
        );
        await this.fitFabricImage3(
          this.UpdateFabricURL(this.garment.fabric_image3)
        );
        // this.updateFabricFields();
        this.$nextTick(() => {
          this.$refs.scrolldiv.scrollTop = 0;
          this.$refs.scrolldiv.focus();
        });
        this.loading = false;
      },
      async showReport() {
        this.designBookendGarmentInfoAndGeneralInfo = [];
        this.measurementsBookendBasicInfo = [];
        this.userGeneratedFormFieldsMeasurement = [];
        this.userGeneratedFormFieldsDesign = [];
        this.backBookendMeasurements = [];
        this.backBookendDesign = [];
        this.fabricAndButton = {};
        let childFields_FAB = [];
        this.viewReport.forEach((el) => {
          if (el.field) {
            el['measurementType'] = el.field.measurementType;
            el['logic'] = el.field.logic;
            el['fieldId'] = el.field.id;
            el['options'] = el.field.options;
            el['locked'] = true;
            if (el.inputType === 'FIXED_VALUE') {
              el['hint'] = el.field.hint;
            }
          }
          if (el.type === 'MEASUREMENT') {
            if (el.inputType === 'IMAGE') {
              el['field'] = {};
              el['field']['selectedItem'] = el.value;
              el['selectedItem'] = el.value;
              this.backBookendMeasurements.push(el);
            } else if (el.name === 'Height' || el.name === 'Weight') {
              el['field'] = {};
              el['field']['selected'] = el.value;
              el['field']['selectedItem'] = el.value;
              el['selected'] = el.value;
              el['selectedItem'] = el.value;
              this.measurementsBookendBasicInfo.push(el);
            } else {
              if (this.garment.form && this.garment.form.garmentType) {
                el['selected'] = el.value;
                el['selectedItem'] = el.value;
              } else if (el.parentGarmentType) {
                if (el.parentGarmentType) {
                  el['garmentName'] = el.parentGarmentType.name;
                  el['gType'] = el.parentGarmentType.name;
                  el['gTypeId'] = el.parentGarmentType.id;
                } else {
                  return;
                }
                el['selected'] = el.value;
                el['selectedItem'] = el.value;
                el['form'] = [el];
              } else {
                el['selected'] = el.value;
                el['selectedItem'] = el.value;
              }
              if (el.inputType === 'MULTI_SELECT' && el.value) {
                if (el.value.includes('[')) {
                  el.selectedItem = JSON.parse(el.value);
                } else {
                  el.selectedItem = el.value.split(',');
                }
              }
              if (el.inputType === 'SINGLE_SELECT') {
                el.selectedItem = el.selectedItem ? el.selectedItem : '';
              }
              if (el.inputType === 'TRIMMING_LIBRARY') {
                el.selectedItem = el.selectedItem ? el.selectedItem : '';
              }
              this.userGeneratedFormFieldsMeasurement.push(el);
            }
          } else if (el.type == 'BOOKEND_DESIGN_TOP') {
            if (el.header === 'garment Info') {
              el['selected'] = el.value;
              el['selectedItem'] = el.value;
              this.designBookendGarmentInfoAndGeneralInfo.push(el);
            } else if (el.header === 'fabric' || el.header === 'button') {
              el['selected'] = el.value;
              el['selectedItem'] = el.value;
              childFields_FAB.push(el);
            }
          } else if (el.type == 'BOOKEND_DESIGN_BOTTOM' && el.value) {
            el['selected'] = el.value;
            el['selectedItem'] = el.value;
            this.backBookendDesign.push(el);
          } else if (el.type === 'DESIGN_OPTION') {
            if (this.garment.form && this.garment.form.garmentType) {
              el['selected'] = el.value;
              el['selectedItem'] = el.value;
            } else {
              if (el.parentGarmentType) {
                el['garmentName'] = el.parentGarmentType.name;
                el['gType'] = el.parentGarmentType.name;
                el['gTypeId'] = el.parentGarmentType.id;
              } else {
                return;
              }
              el['selected'] = el.value;
              el['selectedItem'] = el.value;
              el['form'] = [el];
            }
            if (el.inputType === 'MULTI_SELECT' && el.value) {
              if (el.value) {
                if (el.value.includes('[')) {
                  el.selectedItem = JSON.parse(el.value);
                } else {
                  el.selectedItem = el.value.split(',');
                }
              }
            }
            if (el.inputType === 'SINGLE_SELECT') {
              el.selectedItem = el.selectedItem ? el.selectedItem : '';
            }
            if (el.inputType === 'TRIMMING_LIBRARY') {
              el.selectedItem = el.selectedItem ? el.selectedItem : '';
            }
            this.userGeneratedFormFieldsDesign.push(el);
          }
        });
        if (this.backBookendDesign.length) {
          this.backBookendDesign.forEach(async (el) => {
            if (el.selectedItem) {
              el.selectedItem = await this.UpdateURL(el.selectedItem);
              const isDRotate = await this.fitDesignImage(el.selectedItem);
              // el["isRotate"] = isDRotate;
              this.$forceUpdate();
            }
          });
        }
        if (this.backBookendMeasurements.length) {
          this.backBookendMeasurements.forEach(async (el) => {
            if (el.selectedItem) {
              el.selectedItem = await this.UpdateURL(el.selectedItem);
              const isMRotate = await this.fitMeasurementImage(el.selectedItem);
              // el["isRotate"] = isMRotate;
              this.$forceUpdate();
            }
          });
        }
        if (
          (this.garment.form && !this.garment.form.garmentType) ||
          (!this.garment.form && this.garment.garmentType === 'composite')
        ) {
          this.userGeneratedFormFieldsMeasurement =
            this.userGeneratedFormFieldsMeasurement.reduce((a, c) => {
              let te = a.findIndex(
                (el) => el.garmentName === c.garmentName && el.gType === c.gType
              );
              if (te < 0) {
                c['form'] = [{ ...c }];
                a.push(c);
              } else {
                a[te].form.push({ ...c });
              }
              return a;
            }, []);
          // const topFieldsData = this.userGeneratedFormFieldsMeasurement.find(
          //   (el) => el.parentGarmentType == null
          // );
          // console.log('topfields', topFieldsData)
          // this.userGeneratedFormFieldsMeasurement =
          //   this.userGeneratedFormFieldsMeasurement.filter(
          //     (el) => el.parentGarmentType
          //   );
          // if (topFieldsData) {
          //   if (this.userGeneratedFormFieldsMeasurement.length) {
          //     this.userGeneratedFormFieldsMeasurement[0].form.push(
          //       ...topFieldsData.form
          //     );
          //     console.log('yes', this.userGeneratedFormFieldsMeasurement)
          //   }
          // }

          // if (this.tryonSizeFields.length && this.garment.form.garmentType) {
          //   const tryonSizeField = this.tryonSizeFields[0];
          //   this.userGeneratedFormFieldsMeasurement[0].form.unshift({
          //     adminSnapshot: true,
          //     createdBy: "managedForm",
          //     extra: "list,md,none,none",
          //     // fieldUid: "141b2191-2c49-4298-bcfc-b91fe7a0aa70",
          //     globalField: null,
          //     globalStatus: true,
          //     header: "Custom form",
          //     hint: "",
          //     id: 0,
          //     inputType: "SECTION",
          //     tryonSizeField: true,
          //     isGlobal: true,
          //     isTopField: false,
          //     isVisible: true,
          //     logic: "",
          //     mfCode: null,
          //     name: "Try-on Size",
          //     options: [],
          //     parentGarmentType: {},
          //     parentManufacturer: {},
          //     required: false,
          //     selectStatus: true,
          //     selected: `${tryonSizeField.size} ${tryonSizeField.length}`,
          //     sortOrder: 0,
          //     store: null,
          //     tid: 0,
          //     toShow: true,
          //     type: "MEASUREMENT",
          //   });
          // }
          this.userGeneratedFormFieldsDesign =
            this.userGeneratedFormFieldsDesign.reduce((a, c) => {
              let te = a.findIndex(
                (el) => el.garmentName === c.garmentName && el.gType === c.gType
              );
              if (te < 0) {
                c['form'] = [{ ...c }];
                a.push(c);
              } else {
                a[te].form.push({ ...c });
              }
              return a;
            }, []);
        } else {
          if (this.tryonSizeFields.length && this.garment.form.garmentType) {
            const tryonSizeField = this.tryonSizeFields[0];
            const lockedTryonSizeField =
              this.userGeneratedFormFieldsMeasurement.find(
                (el) => el.inputType === 'TRY_ON_SIZE'
              );
            if (lockedTryonSizeField) {
              this.userGeneratedFormFieldsMeasurement =
                this.userGeneratedFormFieldsMeasurement.filter(
                  (field) => field !== lockedTryonSizeField
                );
              this.userGeneratedFormFieldsMeasurement.unshift({
                ...lockedTryonSizeField,
                adminSnapshot: true,
                createdBy: 'managedForm',
                extra: 'list,md,none,none',
                globalField: null,
                globalStatus: true,
                header: 'Custom form',
                hint: '',
                id: 0,
                inputType: 'TRY_ON_SIZE',
                tryonSizeField: true,
                isGlobal: true,
                isTopField: false,
                isVisible: true,
                logic: '',
                options: [],
                parentGarmentType: {},
                parentManufacturer: {},
                required: false,
                selectStatus: true,
                selected: lockedTryonSizeField.value,
                store: null,
                tid: 0,
                toShow: true,
              });
            } else {
              this.userGeneratedFormFieldsMeasurement.unshift({
                adminSnapshot: true,
                createdBy: 'managedForm',
                extra: 'list,md,none,none',
                // fieldUid: "141b2191-2c49-4298-bcfc-b91fe7a0aa70",
                globalField: null,
                globalStatus: true,
                header: 'Custom form',
                hint: '',
                id: 0,
                inputType: 'TRY_ON_SIZE',
                tryonSizeField: true,
                isGlobal: true,
                isTopField: false,
                isVisible: true,
                logic: '',
                mfCode: null,
                name: 'Try-on Size',
                options: [],
                parentGarmentType: {},
                parentManufacturer: {},
                required: false,
                selectStatus: true,
                selected: `${tryonSizeField.size} ${tryonSizeField.length}`,
                sortOrder: 0,
                store: null,
                tid: 0,
                toShow: true,
                type: 'MEASUREMENT',
              });
            }
          }
        }
        if (childFields_FAB && childFields_FAB.length) {
          this.fabricAndButton['childField'] = childFields_FAB.filter(
            (el) => el.inputType !== 'IMAGE'
          );
          this.fabricAndButton['img'] = childFields_FAB.filter(
            (el) => el.inputType === 'IMAGE'
          );
          if (this.fabricAndButton.img[0].selectedItem) {
            this.fabricAndButton.img[0].selectedItem =
              await this.UpdateFabricURL(
                this.fabricAndButton.img[0].selectedItem
              );
          }
        }
      },
      close() {
        this.dialog = false;
        this.isLockLoading = false;
        if (this.$refs.lockPromptModal) {
          this.$refs.lockPromptModal.close();
        }
      },
      closeLockModal() {
        this.isLockLoading = false;
        if (this.$refs.lockPromptModal) {
          this.$refs.lockPromptModal.close();
        }
      },
      // shakeCLI(val) {
      //   this.showCLI = false;
      //   setTimeout(() => {
      //     this.showCLI = true;
      //   }, 500);
      // },
      setItemGI() {
        if (this.garment && Object.keys(this.garment).length) {
          this.designBookendGarmentInfoAndGeneralInfo = [];
          let childFields_BDT = [];
          if (this.fields.garmentType) {
            this.fields.garmentType.childFields.forEach((el) => {
              if (
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.header === 'garment Info'
              ) {
                childFields_BDT.push(el);
              }
            });
          }
          // for composite garment
          if (this.fields.compositeGarmentType) {
            const { garmentTypeData } = this.fields.compositeGarmentType;
            garmentTypeData[0].childFields.forEach((el) => {
              if (
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.header === 'garment Info'
              ) {
                childFields_BDT.push(el);
              }
            });
          }
          childFields_BDT.map((el) => {
            const found = this.gtfsData.find((ele) => ele.fieldId === el.id);
            if (el.inputType === 'MULTI_SELECT' && found) {
              const gtfselArray = found.value.split(',');
              let selectedArray = [];
              el.options.forEach((optionsel, i) => {
                const valFound = gtfselArray.find(
                  (str) => str === optionsel.value
                );
                if (valFound) {
                  selectedArray.push(i);
                }
              });
              el['selected'] = selectedArray;
              el['writeInContent'] = found.writeInContent;
            } else if (el.inputType === 'SINGLE_SELECT' && found) {
              const gtfselArray = found.value.split();
              let selectedArray = [];
              el.options.forEach((optionsel, i) => {
                const valFound = gtfselArray.find(
                  (str) => str === optionsel.value
                );
                if (valFound) {
                  selectedArray.push(i);
                }
              });
              el['selected'] =
                selectedArray && selectedArray.length ? selectedArray[0] : '';
              el['writeInContent'] = found.writeInContent;
              el['isWriteInContentField'] = found.isWriteInContentField;
            } else if (el.inputType === 'TRIMMING_LIBRARY' && found) {
              const gtfselArray = found.value.split();
              let selectedArray = [];
              el.libraryOptions.forEach((optionsel, i) => {
                const valFound = gtfselArray.find(
                  (str) => str === optionsel.value
                );
                if (valFound) {
                  selectedArray.push(i);
                }
              });
              el['selected'] =
                selectedArray && selectedArray.length ? selectedArray[0] : '';
              el['writeInContent'] = found.writeInContent;
              el['isWriteInContentField'] = found.isWriteInContentField;
            } else {
              el['selected'] = found && found.value ? found.value : '';
            }
            if (found) {
              return (el['selectedItem'] = found.value);
            } else {
              return el;
            }
          });
          console.log('childFields_BDT', childFields_BDT);
          const uniqueBDT = childFields_BDT.reduce((acc, item) => {
            const existingIndex = acc.findIndex((el) => el.name === item.name);
            if (existingIndex === -1) {
              acc.push(item);
            } else if (item.selected && !acc[existingIndex].selected) {
              acc[existingIndex] = item;
            }
            return acc;
          }, []);
          this.designBookendGarmentInfoAndGeneralInfo = uniqueBDT;
        }
      },
      setItemMeasurementBasicInfo() {
        if (this.garment && Object.keys(this.garment).length) {
          this.measurementsBookendBasicInfo = [];
          let childFields_MBT = [];
          if (this.garment.availableMMBookend) {
            if (this.garment.garmentStatus === 'locked') {
              this.garment.lockedMeasurmentGtFs.map((el) => {
                if (el.field.type === 'BOOKEND_MEASUREMENT_TOP') {
                  el['field']['selected'] = el.gtfs ? el.gtfs.value : '';
                  el['field']['selectedItem'] = el.gtfs ? el.gtfs.value : '';
                  childFields_MBT.push(el.field);
                }
              });
            } else {
              this.garment.availableMMBookend.map((el) => {
                if (el.field.name === 'Height' || el.field.name === 'Weight') {
                  el['field']['selected'] = el.gtfs ? el.gtfs.value : '';
                  el['field']['selectedItem'] = el.gtfs ? el.gtfs.value : '';
                  childFields_MBT.push(el.field);
                }
              });
            }
          }
          if (
            this.fields.compositeGarmentType &&
            this.garment.form.compositeGarmentType &&
            this.garment.form.compositeGarmentType.garmentTypeData
          ) {
            let { garmentTypeData } = this.garment.form.compositeGarmentType;
            if (
              garmentTypeData[0].availableMMBookend &&
              garmentTypeData[0].availableMMBookend.length
            ) {
              if (this.garment.garmentStatus === 'locked') {
                this.garment.lockedMeasurmentGtFs.map((el) => {
                  if (el.field.type === 'BOOKEND_MEASUREMENT_TOP') {
                    el['field']['selected'] = el.gtfs ? el.gtfs.value : '';
                    el['field']['selectedItem'] = el.gtfs ? el.gtfs.value : '';
                    childFields_MBT.push(el.field);
                  }
                });
              } else {
                garmentTypeData[0].availableMMBookend.map((el) => {
                  if (
                    el.field.name === 'Height' ||
                    el.field.name === 'Weight'
                  ) {
                    el['field']['selected'] = el.gtfs ? el.gtfs.value : '';
                    el['field']['selectedItem'] = el.gtfs ? el.gtfs.value : '';
                    childFields_MBT.push(el.field);
                  }
                });
              }
            }
          }
          this.measurementsBookendBasicInfo = childFields_MBT;
        }
      },
      async setUserGeneratedFormFields() {
        await this.fetchMMData();
        this.userGeneratedFormFieldsMeasurement = [];
        this.userGeneratedFormFieldsDesign = [];
        let childFields_UGF = [];
        if (this.garment.form.garmentType) {
          this.fields.garmentType.childFields.forEach((el) => {
            if (el.type === 'MEASUREMENT' || el.type === 'DESIGN_OPTION') {
              childFields_UGF.push(el);
            }
          });
          if (this.garment.garmentStatus === 'locked') {
            const lockedMeasurements = this.garment.lockedMeasurmentGtFs.filter(
              (el) => el.field.type === 'MEASUREMENT'
            );
            childFields_UGF = childFields_UGF.concat(lockedMeasurements);
          }
        }
        if (this.fields.compositeGarmentType) {
          let { garmentTypeData } = this.fields.compositeGarmentType;
          garmentTypeData.forEach((element) => {
            element.childFields.forEach((el) => {
              if (el.type === 'MEASUREMENT' || el.type === 'DESIGN_OPTION') {
                el['garmentName'] = element.value
                  ? element.value[0]
                  : element.name;
                el['gType'] = element.name;
                el['gTypeId'] = element.id;
                childFields_UGF.push(el);
              }
            });
            if (this.garment.garmentStatus === 'locked') {
              const lockedMeasurements = this.gtfsData
                .filter(
                  (el) =>
                    el.field.type === 'MEASUREMENT' &&
                    el.field.parentGarmentType.id === element.id
                )
                .map((el) => {
                  el['garmentName'] = element.value
                    ? element.value[0]
                    : element.name;
                  el['gType'] = element.name;
                  el['gTypeId'] = element.id;
                  return el;
                });
              childFields_UGF = childFields_UGF.concat(lockedMeasurements);
            }
          });
        }
        childFields_UGF.map((el) => {
          if (el.inputType === 'FIXED_VALUE') {
            el['selectedItem'] = el.hint || '';
            return el;
          }
          let found = {};
          if (
            this.garment.statusMeasurement === 'MODIFIED' &&
            el.type === 'MEASUREMENT'
          ) {
            found = this.gtfsData.find((ele) => ele.fieldId === el.id);
          } else if (el.type === 'MEASUREMENT') {
            let foundM = null;
            if (this.garment.garmentStatus === 'locked') {
              foundM = this.garment.lockedMeasurmentGtFs.find(
                (f2el) => f2el.field.id === el.id
              );
              foundM = JSON.parse(JSON.stringify(foundM));
            } else {
              foundM = this.MMdata.find((f2el) => f2el.field.id === el.id);
            }
            found.field = foundM ? foundM.field : null;
            found = foundM ? foundM.gtfs : {};
            if (foundM && foundM.field.inputType === 'SINGLE_SELECT') {
              const isInteger = !isNaN(foundM.gtfs.value);
              const unmuted = foundM.gtfs.value;
              if (isInteger && foundM.gtfs.value !== '') {
                found['value'] = foundM.gtfs.value;
                // el["selected"] = parseInt(unmuted);
                el['selected'] = unmuted;
              } else {
                el['selected'] = foundM.field.options.findIndex(
                  (el) => el.value === foundM.gtfs.value
                );
                found['value'] = foundM.gtfs.value;
              }
              el['writeInContent'] = foundM.gtfs.writeInContent;
              el['isWriteInContentField'] = foundM.gtfs.isWriteInContentField;
            } else if (
              foundM &&
              foundM.field.inputType === 'TRIMMING_LIBRARY'
            ) {
              const isInteger = !isNaN(foundM.gtfs.value);
              const unmuted = foundM.gtfs.value;
              if (isInteger && foundM.gtfs.value !== '') {
                found['value'] = foundM.gtfs.value;
                // el["selected"] = parseInt(unmuted);
                el['selected'] = unmuted;
              } else {
                el['selected'] = foundM.field.libraryOptions.findIndex(
                  (el) => el.value === foundM.gtfs.value
                );
                found['value'] = foundM.gtfs.value;
              }
              el['writeInContent'] = foundM.gtfs.writeInContent;
              el['isWriteInContentField'] = foundM.gtfs.isWriteInContentField;
            } else if (foundM && foundM.field.inputType === 'MULTI_SELECT') {
              const selected = foundM.gtfs.value.split(',');
              const unmuted = foundM.gtfs.value;
              const result = foundM.field.options
                .filter((p, index) => selected.includes(index.toString()))
                .map((el) => el.value);
              found['value'] = foundM.gtfs.value
                ? foundM.gtfs.value
                : result.toString();
              el['selected'] = unmuted.split(', ');
              el['writeInContent'] = foundM.gtfs.writeInContent;
              parseWriteInContentForMultiSelect(el, foundM.gtfs);
            } else {
              el['selected'] = foundM ? foundM.gtfs.value : null;
              found['value'] = foundM ? foundM.gtfs.value : null;
            }
          } else {
            found = this.gtfsData.find((ele) => ele.fieldId === el.id);
            if (found === undefined) {
              found = {};
              found['field'] = el;
            } else {
              found['field']['options'] = el.options;
            }
            if (
              found &&
              found.field.inputType === 'SINGLE_SELECT' &&
              found.value
            ) {
              const value = found.value.split('->')[0];
              el['selected'] = found.field.options.findIndex(
                (el) => el.value === value
              );
              el['writeInContent'] = found.writeInContent;
              el['isWriteInContentField'] = found.isWriteInContentField;
            } else if (
              found &&
              found.field.inputType === 'TRIMMING_LIBRARY' &&
              found.value
            ) {
              const value = found.value.split('->')[0];
              el['selected'] = found.field.libraryOptions.findIndex(
                (el) => el.value === value
              );
              el['writeInContent'] = found.writeInContent;
              el['isWriteInContentField'] = found.isWriteInContentField;
            } else if (
              found &&
              found.field.inputType === 'MULTI_SELECT' &&
              found.value
            ) {
              const selected = found.value.split(',');
              const result = found.field.options
                .map((x, index) => {
                  if (selected.includes(x.value)) return index;
                })
                .filter((el) => el !== undefined);
              el['selected'] = result;
              el['writeInContent'] = found.writeInContent;
              parseWriteInContentForMultiSelect(el, found);
            } else {
              found['selected'] = found && found.value ? found.value : '';
            }
          }
          if (found && Object.keys(found).length) {
            return (el['selectedItem'] = found.value);
          } else {
            return el;
          }
        });
        this.userGeneratedFormFieldsMeasurement = childFields_UGF.filter(
          (el) => el.type === 'MEASUREMENT'
        );
        this.userGeneratedFormFieldsDesign = childFields_UGF.filter(
          (el) => el.type === 'DESIGN_OPTION'
        );
        this.userGeneratedFormFieldsMeasurement.forEach((el) => {
          if (el.inputType === 'MULTI_SELECT' && el.selectedItem) {
            const arrayValue = el.selectedItem.split(',');
            el.value = arrayValue;
            el.selectedItem = arrayValue;
          }
        });
        this.userGeneratedFormFieldsDesign.forEach((el) => {
          if (el.inputType === 'MULTI_SELECT' && el.selectedItem) {
            let arrayValue;
            if (el.selectedItem.charAt(0) === '[') {
              arrayValue = JSON.parse(el.selectedItem);
            } else {
              arrayValue = el.selectedItem.split(',');
            }
            el.value = arrayValue;
            el.selectedItem = arrayValue;
          }
        });

        if (this.tryonSizeFields.length && this.garment.form.garmentType) {
          const tryonSizeField = this.tryonSizeFields[0];
          this.userGeneratedFormFieldsMeasurement.unshift({
            adminSnapshot: true,
            createdBy: 'managedForm',
            extra: 'list,md,none,none',
            // fieldUid: "141b2191-2c49-4298-bcfc-b91fe7a0aa70",
            globalField: null,
            globalStatus: true,
            header: 'Custom form',
            hint: '',
            id: 0,
            inputType: 'TRY_ON_SIZE',
            tryonSizeField: true,
            isGlobal: true,
            isTopField: false,
            isVisible: true,
            logic: '',
            mfCode: null,
            name: 'Try-on Size',
            options: [],
            parentGarmentType: {},
            parentManufacturer: {},
            required: false,
            selectStatus: true,
            selected: `${tryonSizeField.size} ${tryonSizeField.length}`,
            sortOrder: 0,
            store: null,
            tid: 0,
            toShow: true,
            type: 'MEASUREMENT',
          });
        }
        // for composite garment
        if (this.fields.compositeGarmentType) {
          this.userGeneratedFormFieldsMeasurement =
            this.userGeneratedFormFieldsMeasurement.reduce((a, c) => {
              let te = a.findIndex(
                (el) => el.garmentName === c.garmentName && el.gType === c.gType
              );
              if (te < 0) {
                c['form'] = [{ ...c }];
                a.push(c);
              } else {
                a[te].form.push({ ...c });
              }
              return a;
            }, []);
          this.userGeneratedFormFieldsDesign =
            this.userGeneratedFormFieldsDesign.reduce((a, c) => {
              let te = a.findIndex(
                (el) => el.garmentName === c.garmentName && el.gType === c.gType
              );
              if (te < 0) {
                c['form'] = [{ ...c }];
                a.push(c);
              } else {
                a[te].form.push({ ...c });
              }
              return a;
            }, []);
        }
      },
      async setBackBookendMeasurements() {
        if (this.garment && Object.keys(this.garment).length) {
          this.backBookendMeasurements = [];
          let childFields_MBB = [];
          if (
            this.garment.availableMMBookend &&
            this.garment.garmentStatus !== 'locked'
          ) {
            this.garment.availableMMBookend.map((el) => {
              if (el.field.inputType === 'IMAGE') {
                el['field']['selectedItem'] = el.gtfs ? el.gtfs.value : '';
                childFields_MBB.push(el.field);
              }
            });
          }
          if (
            this.fields.compositeGarmentType &&
            this.garment.form.compositeGarmentType &&
            this.garment.form.compositeGarmentType.garmentTypeData &&
            this.garment.garmentStatus !== 'locked'
          ) {
            let { garmentTypeData } = this.garment.form.compositeGarmentType;
            if (
              garmentTypeData[0].availableMMBookend &&
              garmentTypeData[0].availableMMBookend.length
            ) {
              garmentTypeData[0].availableMMBookend.map((el) => {
                if (el.field.inputType === 'IMAGE') {
                  el['field']['selectedItem'] = el.gtfs ? el.gtfs.value : '';
                  childFields_MBB.push(el.field);
                }
              });
            }
          }
          this.backBookendMeasurements = childFields_MBB;
        }
        if (this.backBookendMeasurements.length) {
          for (let el of this.backBookendMeasurements) {
            try {
              if (el.selectedItem) {
                el.selectedItem = await this.UpdateURL(el.selectedItem);
                const isMRotate = await this.fitMeasurementImage(
                  el.selectedItem
                );
                // el["isRotate"] = isMRotate;
              }
            } catch (e) {
              console.log(e);
            }
          }
          this.$forceUpdate();
        }
      },
      setBackBookendDesign() {
        if (this.garment && Object.keys(this.garment).length && this.fields) {
          this.backBookendDesign = [];
          let childFields_MBB = [];
          if (!this.fields.compositeGarmentType) {
            const { childFields } = this.fields.garmentType;
            if (childFields.length) {
              childFields_MBB = childFields
                .filter(
                  (el) =>
                    el.type === 'BOOKEND_DESIGN_BOTTOM' &&
                    el.header === 'design photos'
                )
                .map((el) => {
                  const foundVal = this.gtfsData.find(
                    (gel) => gel.field.id === el.id
                  );
                  el.selectedItem = foundVal ? foundVal.value : null;
                  return el;
                });
            }
          }
          if (this.fields.compositeGarmentType) {
            let { garmentTypeData } = this.fields.compositeGarmentType;
            if (
              garmentTypeData[0].childFields &&
              garmentTypeData[0].childFields.length
            ) {
              childFields_MBB = garmentTypeData[0].childFields
                .filter(
                  (el) =>
                    el.type === 'BOOKEND_DESIGN_BOTTOM' &&
                    el.header === 'design photos'
                )
                .map((el) => {
                  const foundVal = this.gtfsData.find(
                    (gel) => gel.field.id === el.id
                  );
                  el.selectedItem = foundVal ? foundVal.value : null;
                  return el;
                });
            }
          }
          // this.backBookendDesign = childFields_MBB.filter(el => el.selectedItem);
          this.backBookendDesign = childFields_MBB;
        }
        if (this.backBookendDesign) {
          this.backBookendDesign.forEach(async (el) => {
            if (el.selectedItem && el.selectedItem.indexOf('http') == 0) {
              el.selectedItem = await this.UpdateURL(el.selectedItem);
              const isDRotate = await this.fitDesignImage(el.selectedItem);
              // el["isRotate"] = isDRotate;
              this.$forceUpdate();
            }
          });
          // this.designRotate.reverse();
        }
      },
      imgSrc(item) {
        let img = null;
        img = item ? item : null;
        return img;
      },
      async getCustomerProfilesForGarment() {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/measurement-profile/profile/garment/${vm.garment.id}`
          );
          vm.customerProfiles = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async getDefaultCustomerProfilesByFilter() {
        const vm = this;
        try {
          const manufacturerId = vm.garment.form.manufacturer.id;
          const filter = {
            garmentId: vm.garment.id,
            data: [],
          };
          if (vm.garment.form.garmentType) {
            filter.data.push({
              garmentTypeId: vm.garment.form.garmentType.id,
              manufacturerId,
            });
          } else if (vm.garment.form.compositeGarmentType) {
            vm.garment.form.compositeGarmentType.garmentTypeData.forEach(
              (el) => {
                filter.data.push({
                  garmentTypeId: el.id,
                  manufacturerId,
                });
              }
            );
          }
          const resp = await this.$http.post(
            `/measurement-profile/profile/default/${vm.ongoingCustomer.id}`,
            filter
          );
          vm.defaultProfileFields = resp.data.map((item) => {
            const inputType = item.field.inputType;
            if (inputType === 'MULTI_SELECT') {
              item.selected = vm.setValueMultiselect(item);
            } else if (inputType === 'SINGLE_SELECT') {
              item.selected = vm.setValueSingleselect(item);
            } else if (inputType === 'TRIMMING_LIBRARY') {
              item.selected = vm.setValueTrimmingLibrary(item);
            } else {
              item.selected = item.gtfs.value;
            }
            item.field.selected = item.selected;
            return item;
          });
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async setFabricAndButton() {
        if (this.garment && Object.keys(this.garment).length && this.fields) {
          this.fabricAndButton = {};
          let childFields_FAB = [];
          if (this.fields.garmentType) {
            this.fields.garmentType.childFields.forEach((el) => {
              if (
                el.type === 'BOOKEND_DESIGN_TOP' &&
                (el.header === 'fabric' || el.header === 'button')
              ) {
                childFields_FAB.push(el);
              }
            });
          }
          // for composite garment
          if (this.fields.compositeGarmentType) {
            let { garmentTypeData } = this.fields.compositeGarmentType;
            garmentTypeData[0].childFields.forEach((el) => {
              if (
                el.type === 'BOOKEND_DESIGN_TOP' &&
                (el.header === 'fabric' || el.header === 'button')
              ) {
                childFields_FAB.push(el);
              }
            });
          }
          childFields_FAB.map((el) => {
            const found = this.gtfsData.find((ele) => ele.fieldId === el.id);
            if (found) {
              el['selected'] = found.value;
              el['selectedItem'] = found.value;
              return el;
            } else {
              return el;
            }
          });
          this.fabricAndButton['childField'] = childFields_FAB.filter(
            (el) => el.inputType !== 'IMAGE'
          );
          this.fabricAndButton['img'] = childFields_FAB.filter(
            (el) => el.inputType === 'IMAGE'
          );
          if (
            this.fabricAndButton.img.length > 0 &&
            this.fabricAndButton.img[0].selectedItem
          ) {
            this.fabricAndButton.img[0].selectedItem =
              await this.UpdateFabricURL(
                this.fabricAndButton.img[0].selectedItem
              );
          } else {
            this.fabricAndButton.img = [];
            this.fabricAndButton.img[0] = { selectedItem: '' };
          }
        }
      },
      async lockGarment(param = null) {
        this.isLockLoading = true;
        await this.fetchMMData();
        const vm = this;
        let data = [];
        // for custom garments & non master measurements
        /* vm.fields = field data, vm.gtfsData = gtfsData and vm.MMdata = measurement data from api

       this if condition is for single garment, we get value from selectedItem
      */
        if (vm.fields.garmentType && vm.gtfsData && vm.MMdata) {
          vm.fields.garmentType.childFields.forEach((el) => {
            let obj = {};
            let foundId = vm.gtfsData.find((fel) => fel.fieldId === el.id);
            let foundId2 = null;
            if (!foundId) {
              foundId2 = vm.MMdata.find((f2el) => f2el.field.id === el.id);
            }
            let foundItem = foundId || (foundId2 && foundId2.gtfs);
            obj['value'] = '';
            obj['writeInContent'] = foundItem ? foundItem.writeInContent : '';
            obj['isWriteInContentField'] = foundItem
              ? foundItem.isWriteInContentField
              : false;
            if (el.inputType === 'FIXED_VALUE') {
              obj['value'] = el.hint;
            } else if (el.inputType === 'MULTI_SELECT') {
              obj.value = el.selectedItem
                ? JSON.stringify(el.selectedItem)
                : '';
            } else if (
              el.inputType === 'SINGLE_SELECT' &&
              el.type === 'MEASUREMENT'
            ) {
              //if el.selectedItem has value in object form havig value and mfCode
              if (el.selectedItem && el.selectedItem.value) {
                obj.value = el.selectedItem.mfCode
                  ? `${el.selectedItem.value}->${el.selectedItem.mfCode}`
                  : el.selectedItem.value.toString();
              } else {
                // if el.selected item has value in string formate having value->mfcode
                const getValue = el.selectedItem
                  ? el.selectedItem.split('->')
                  : '';
                const letterNumber = /^[0-9]+$/;
                if (
                  getValue[0] &&
                  getValue[0].match(letterNumber) &&
                  el.options.length > +getValue[0]
                ) {
                  obj.value = el.options[getValue[0]].mfCode
                    ? `${el.options[getValue[0]].value}->${
                        el.options[getValue[0]].mfCode
                      }`
                    : el.options[getValue[0]].value.toString();
                } else {
                  obj.value = el.selectedItem ? el.selectedItem : '';
                }
              }
            } else if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              el.type === 'MEASUREMENT'
            ) {
              //if el.selectedItem has value in object form havig value and mfCode
              if (el.selectedItem && el.selectedItem.value) {
                obj.value = el.selectedItem.mfCode
                  ? `${el.selectedItem.value}->${el.selectedItem.mfCode}`
                  : el.selectedItem.value.toString();
              } else {
                // if el.selected item has value in string formate having value->mfcode
                const getValue = el.selectedItem
                  ? el.selectedItem.split('->')
                  : '';
                const letterNumber = /^[0-9]+$/;
                if (
                  getValue[0] &&
                  getValue[0].match(letterNumber) &&
                  el.libraryOptions.length > +getValue[0]
                ) {
                  obj.value = el.libraryOptions[getValue[0]].mfCode
                    ? `${el.libraryOptions[getValue[0]].value}->${
                        el.libraryOptions[getValue[0]].mfCode
                      }`
                    : el.libraryOptions[getValue[0]].value.toString();
                } else {
                  obj.value = el.selectedItem ? el.selectedItem : '';
                }
              }
            } else {
              obj.inputType = el.inputType;
              obj.value = el.selectedItem
                ? el.selectedItem.mfCode
                  ? `${el.selectedItem.value}->${el.selectedItem.mfCode}`
                  : el.selectedItem
                : '';
            }
            obj['fieldId'] = foundId
              ? foundId.field.id
              : foundId2
              ? foundId2.field.id
              : el.type === 'MEASUREMENT'
              ? el.id
              : el.id;
            data.push(obj);
          });

          // we are fetching top and bottom measurement bookend here

          if (vm.garment.availableMMBookend) {
            vm.garment.availableMMBookend.forEach((el) => {
              let obj = {};
              obj['value'] = el.field.selectedItem
                ? el.field.selectedItem
                : el.gtfs.value
                ? el.gtfs.value
                : '';
              obj['fieldId'] = el.field.id;
              data.push(obj);
            });
          }
        }
        // this is for composite garment
        if (vm.fields && vm.fields.compositeGarmentType) {
          let { garmentTypeData } = vm.fields.compositeGarmentType;
          garmentTypeData.forEach((element) => {
            element.childFields.forEach((el) => {
              let obj = {};
              let foundId = vm.gtfsData.find((fel) => fel.fieldId === el.id);
              let foundId2 = null;
              if (!foundId) {
                foundId2 = vm.MMdata.find((f2el) => f2el.field.id === el.id);
              }
              let foundItem = foundId || (foundId2 && foundId2.gtfs);
              obj['designTopField'] = el.type === 'BOOKEND_DESIGN_TOP';
              obj['parentGarmentType'] = el.parentGarmentType;
              obj['parentManufacturer'] = el.parentManufacturer;
              obj['name'] = el.name ? el.name : null;
              obj['value'] = '';
              obj['writeInContent'] = foundItem ? foundItem.writeInContent : '';
              obj['isWriteInContentField'] = foundItem
                ? foundItem.isWriteInContentField
                : false;
              if (el.inputType === 'FIXED_VALUE') {
                obj['value'] = el.hint;
              } else if (el.inputType === 'MULTI_SELECT') {
                obj.value = el.selectedItem
                  ? JSON.stringify(el.selectedItem)
                  : '';
              } else if (
                el.inputType === 'SINGLE_SELECT' &&
                el.type === 'MEASUREMENT'
              ) {
                const getValue = el.selectedItem
                  ? el.selectedItem.split('->')
                  : '';
                const letterNumber = /^[0-9]+$/;
                if (
                  getValue[0] &&
                  getValue[0].match(letterNumber) &&
                  el.options.length > +getValue[0]
                ) {
                  obj.value = el.options[getValue[0]].mfCode
                    ? `${el.options[getValue[0]].value}->${
                        el.options[getValue[0]].mfCode
                      }`
                    : el.options[getValue[0]].value.toString();
                } else {
                  obj.value = el.selectedItem ? el.selectedItem : '';
                }
              } else if (
                el.inputType === 'TRIMMING_LIBRARY' &&
                el.type === 'MEASUREMENT'
              ) {
                const getValue = el.selectedItem
                  ? el.selectedItem.split('->')
                  : '';
                const letterNumber = /^[0-9]+$/;
                if (
                  getValue[0] &&
                  getValue[0].match(letterNumber) &&
                  el.libraryOptions.length > +getValue[0]
                ) {
                  obj.value = el.libraryOptions[getValue[0]].mfCode
                    ? `${el.libraryOptions[getValue[0]].value}->${
                        el.libraryOptions[getValue[0]].mfCode
                      }`
                    : el.libraryOptions[getValue[0]].value.toString();
                } else {
                  obj.value = el.selectedItem ? el.selectedItem : '';
                }
              } else {
                obj.value = el.selectedItem ? el.selectedItem : '';
              }
              obj['fieldId'] = foundId
                ? foundId.field.id
                : foundId2
                ? foundId2.field.id
                : el.type === 'MEASUREMENT'
                ? el.id
                : el.id;
              data.push(obj);
            });
          });
          const multipleFieldsData = [];
          for (let val of data) {
            if (val.parentGarmentType && val.parentManufacturer) {
              const exist = multipleFieldsData.find(
                (el) =>
                  (el.fieldId === val.fieldId && !el.designTopField) ||
                  (el.designTopField &&
                    val.designTopField &&
                    el.name === val.name &&
                    el.inputType === el.inputType &&
                    el.parentGarmentType &&
                    el.parentManufacturer &&
                    el.parentGarmentType.id === val.parentGarmentType.id &&
                    el.parentManufacturer.id === val.parentManufacturer.id)
              );
              if (!exist) {
                multipleFieldsData.push(val);
              }
            } else {
              const exist = multipleFieldsData.find(
                // (el) => el.name === val.name && el.inputType === el.inputType
                (el) =>
                  (el.fieldId === val.fieldId && !el.designTopField) ||
                  (el.designTopField &&
                    val.designTopField &&
                    el.name === val.name &&
                    el.inputType === el.inputType)
              );
              if (!exist) {
                multipleFieldsData.push(val);
              }
            }
          }
          data = multipleFieldsData;
          if (
            vm.garment.form.compositeGarmentType &&
            vm.garment.form.compositeGarmentType.garmentTypeData
          ) {
            const gtData = vm.garment.form.compositeGarmentType.garmentTypeData;
            if (
              gtData[0] &&
              gtData[0].availableMMBookend &&
              gtData[0].availableMMBookend.length
            ) {
              gtData[0].availableMMBookend.forEach((el) => {
                let obj = {};
                obj['value'] = el.field.selectedItem
                  ? el.field.selectedItem
                  : '';
                obj['fieldId'] = el.field.id;
                data.push(obj);
              });
            }
          }
        }

        // here we are extracting other data for ui like single or composite garment, manufacturer name and id etc.
        if (vm.garment.form.garmentType) {
          let objs = { name: '', value: '', fieldId: '' };
          objs.name = 'garmentTypeName';
          objs.value = vm.garment.form.garmentType.name;
          objs.fieldId = 0;
          data.push(objs);
          let objSG = { name: '', value: '', fieldId: '' };
          objSG.name = 'garmentType';
          objSG.value = 'single';
          objSG.fieldId = 0;
          data.push(objSG);
        } else {
          let objc = { name: '', value: '', fieldId: '' };
          objc.name = 'garmentTypeName';
          objc.value = vm.garment.form.compositeGarmentType.name;
          objc.fieldId = 0;
          data.push(objc);
          let objCG = { name: '', value: '', fieldId: '' };
          objCG.name = 'garmentType';
          objCG.value = 'composite';
          objCG.fieldId = 0;
          data.push(objCG);
        }
        if (vm.garment.form.manufacturer.name) {
          let obj1 = { name: '', value: '', fieldId: '' };
          obj1.name = 'manufacturerName';
          obj1.value = vm.garment.form.manufacturer.name;
          obj1.fieldId = 0;
          data.push(obj1);
          let obj2 = { name: '', value: '', fieldId: '' };
          obj2.name = 'manufacturerId';
          obj2.value = vm.garment.form.manufacturer.id;
          obj2.fieldId = 0;
          data.push(obj2);
        }

        // we also need to send manufacturerdisplayname in payload
        if (
          vm.garment.form.manufacturer.showName &&
          vm.garment.form.manufacturer.showName !==
            vm.garment.form.manufacturer.name
        ) {
          let obj = { name: '', value: '', fieldId: '' };
          obj.name = 'manufacturerDisplayName';
          obj.value = vm.garment.form.manufacturer.showName;
          obj.fieldId = 0;
          data.push(obj);
        }

        //created payload
        const payload = {
          data,
          garmentId: vm.garment.id,
          customerId: vm.ongoingCustomer.id,
          createdBy: this.$auth.user.picture,
        };

        // here we are checking if all value are string or not, if not then we are stringifying here
        payload.data.forEach((el) => {
          const typeOfData = typeof el.value;
          if (typeOfData === 'object') {
            if (el.inputType && el.inputType === 'SINGLE_SELECT') {
              el.value =
                el.value && el.value.mfCode
                  ? `${el.value.value}->${el.value.mfCode}`
                  : el.value.value;
            } else if (el.inputType && el.inputType === 'TRIMMING_LIBRARY') {
              el.value =
                el.value && el.value.mfCode
                  ? `${el.value.value}->${el.value.mfCode}`
                  : el.value.value;
            } else {
              el.value = (el.value || '').toString();
            }
          }
          if (el.inputType && el.inputType === 'FIXED_VALUE') {
            el.value = el.hint;
          }
        });

        vm.disableLock = false;

        //now we are calling lock api from different component and sending payload in that
        vm.$emit('done', payload);
      },

      async fetchMMData() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `measurement/master/garment/${vm.ongoingCustomer.id}/${vm.storeId}/${vm.garment.id}`
          );
          vm.MMdata = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async print(param = null) {
        // this.pdfloader = true; //button loader
        if (param !== 'orderCard') {
          this.$refs.downloadPdfSnack.open();
        }
        let garmentId = null;
        if (
          this.viewReport &&
          this.viewReport.length &&
          this.viewReport[0].garment
        ) {
          garmentId = this.viewReport[0].garment.id;
        } else {
          garmentId = this.garment.id;
        }
        const storeId = this.storeId;
        const location = window.location.origin;
        // new method
        // const payload = {
        //   location: location,
        //   garmentId: garmentId,
        //   storeId: storeId
        // };
        // const resp = await this.$http.post(
        //   `${process.env.VUE_APP_PDF_GEN_BASE_URL}/download-garment-pdf`,
        //   payload,
        //   { responseType: "blob" }
        // );
        // const a = document.createElement("a");
        // a.style.display = "none";
        // const url = window.URL.createObjectURL(resp.data);

        // old method
        const resp = await this.$http.post(
          `/garment/download-garment-pdf/${garmentId}/${storeId}`,
          {
            location: location,
          },
          { responseType: 'blob' }
        );
        // const arr = new Uint8Array(resp.data.data);
        const blob = new Blob([resp.data], { type: 'application/pdf' });
        const a = document.createElement('a');
        a.style.display = 'none';
        const url = window.URL.createObjectURL(blob);

        a.href = url;
        const lastname = this.ongoingCustomer.lastName;
        const firstname = this.ongoingCustomer.firstName;
        let garment = null;
        if (this.garment.form && this.garment.form.garmentType) {
          garment = this.garment.form.garmentType.name;
        } else if (
          this.garment.form &&
          this.garment.form.compositeGarmentType
        ) {
          garment = this.garment.form.compositeGarmentType.name;
        } else {
          garment = this.garment.garmentTypeName;
        }
        const garmentNumber = this.garment.garmentNumber;
        const manufacturer = this.garment.form
          ? this.garment.form.manufacturer.showName
          : this.garment.lockedData.manufacturerDisplayName
          ? this.garment.lockedData.manufacturerDisplayName
          : this.garment.lockedData.manufacturerName;
        let date = new Date().toISOString().substr(0, 10);
        const mmddyyyy = this.formatDate(date);
        // this.pdfloader = false;
        // const payload = {
        //   lastname: lastname,
        //   firstname: firstname,
        //   garment: garment,
        //   garmentNumber: garmentNumber,
        //   manufacturer: manufacturer,
        //   mmddyyyy: mmddyyyy
        // }
        a.download = `${lastname}_${firstname}_${garment}_${garmentNumber}_${manufacturer}_${mmddyyyy}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
        if (param !== 'orderCard') {
          this.$refs.downloadPdfSnack.close();
        } else {
          this.$emit('closeDownloadModal');
        }
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
      toggleLock() {
        this.disableLock = !this.disableLock;
      },
      UpdateURL(url) {
        if (!url) {
          return '';
        }

        if (url.indexOf('http://res.cloudinary.com/') == -1) {
          return '';
        }

        const dynamicWidth = 'w_500,f_auto,q_auto:eco/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      UpdateFabricURL(url) {
        if (!url) {
          return '';
        }
        if (url.indexOf('http://res.cloudinary.com/') == -1) {
          return '';
        }
        if (url.includes('f_auto,q_auto')) {
          return url;
        }
        const dynamicWidth = 'w_400,f_auto,q_auto:eco/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      async fetchLastMeasurement() {
        try {
          const garmentId = this.garment.id;
          const orderId = this.garment.order.id;
          const customerId = this.ongoingCustomer.id;
          const manufacturerId = this.garment.form.manufacturer.id;
          let garmentTypeId = null;
          let resp = null;
          if (this.garment.form.garmentType) {
            garmentTypeId = this.garment.form.garmentType.id;
            resp = await this.$http.get(
              `garment/last-locked/${garmentId}/${orderId}/${customerId}/${manufacturerId}/${garmentTypeId}`
            );
          } else {
            garmentTypeId = this.garment.form.compositeGarmentType.id;
            resp = await this.$http.get(
              `garment/last-locked-composite/${garmentId}/${orderId}/${customerId}/${manufacturerId}/${garmentTypeId}`
            );
          }

          this.lastLockedMeasurementFields = resp.data;
          // console.log(this.lastLockedMeasurementFields);
        } catch (error) {
          console.log(error);
          globalErrorShow(this, error);
        }
      },
      getLastLockedFieldForGarment(garmentType) {
        return this.lastLockedMeasurementFields.filter(
          (item) =>
            item.parentGarmentType && item.parentGarmentType.name == garmentType
        );
      },
      async fetchTryonFields() {
        const vm = this;
        vm.tryonSizeFields = [];
        try {
          const customerId = vm.ongoingCustomer.id;
          const garmentTypeIds = [];
          const manufacturerIds = [];

          if (vm.garment.form && vm.garment.form.garmentType) {
            const manufacturerId = vm.garment.form.manufacturer.id;
            manufacturerIds.push(manufacturerId);
            garmentTypeIds.push(vm.garment.form.garmentType.id);
          } else if (vm.garment.form && vm.garment.form.compositeGarmentType) {
            const manufacturerId = vm.garment.form.manufacturer.id;
            for (const garmentType of vm.garment.form.compositeGarmentType
              .garmentTypeData) {
              manufacturerIds.push(manufacturerId);
              garmentTypeIds.push(garmentType.id);
            }
          }

          const activeProfileIds = (this.garment.activeProfileIds || '')
            .split(',')
            .map(Number);
          const customerProfileId =
            this.customerProfiles.find(
              (el) => activeProfileIds.indexOf(el.id) > -1
            )?.id ?? null;
          const resp = await vm.$http.post(`/tryon-size-template/field/get`, {
            customerId,
            manufacturerIds,
            garmentTypeIds,
            customerProfileId,
          });
          vm.tryonSizeFields = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async getMeasurementSectionsData() {
        const vm = this;
        try {
          const respMeasureSection = await vm.$http.post(
            `/customers/measurement-section/${vm.ongoingCustomer.id}`,
            {
              garmentId: vm.garment.id,
            }
          );

          const { forms, customerMeasurementSections } =
            respMeasureSection.data;
          vm.forms = forms;
          vm.customerMeasurementSections = customerMeasurementSections;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async getUserOption() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/auto-link/${vm.$auth.user.sub}`
          );
          vm.isShowConversions = resp.data.bShowConversion;
        } catch (error) {
          console.error(error);
          globalErrorShow(vm, error);
        }
      },
      async saveIsShowConversion() {
        const vm = this;
        try {
          await vm.$http.post(`/stores/show-conversion/${vm.$auth.user.sub}`, {
            value: vm.isShowConversions,
          });
          const obj = {
            message: 'Setting updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async getManufacturerData(manuId) {
        const vm = this;
        try {
          const storeId = vm.storeId || vm.garment.order.store.id;
          const resp = await vm.$http.get(
            `garment/get-show-manu-code/${storeId}/${manuId}`
          );
          if (resp.data) {
            vm.manufacturerData = resp.data;
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      updateFabricFields() {
        if (!this.hasCollectionField) {
          this.fabricAndButton.childField =
            this.fabricAndButton.childField.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name == 'collection' &&
                el.header.includes('fabric')
              );
            });
        }
        if (!this.hasDescriptionField) {
          this.fabricAndButton.childField =
            this.fabricAndButton.childField.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name == 'description' &&
                el.header.includes('fabric')
              );
            });
        }
        if (!this.hasCompositionField) {
          this.fabricAndButton.childField =
            this.fabricAndButton.childField.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name == 'composition' &&
                el.header.includes('fabric')
              );
            });
        }
        if (!this.hasLengthField) {
          this.fabricAndButton.childField =
            this.fabricAndButton.childField.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name == 'fabric length' &&
                el.header.includes('fabric')
              );
            });
        }
      },
      async fetchFabricSourceInfo() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/fabric-source/${vm.garment.id}`
          );

          const { first, second, third } = resp.data;

          if (first) {
            if (first.isStockFabric) {
              this.fabric.fabric_source = first.id + '#stock';
            } else {
              this.fabric.fabric_source = first.id;
            }
            this.fabric.fabric_unit = first.fabric_unit;
            this.fabric.fabric_target_unit = first.fabric_target_unit;
            this.fabric.isStockFabric = first.isStockFabric;
          } else {
            this.fabric.fabric_source = 0;
            this.fabric.isStockFabric = false;
          }

          if (second) {
            if (second.isStockFabric) {
              this.fabric2.fabric_source = second.id + '#stock';
            } else {
              this.fabric2.fabric_source = second.id;
            }
            this.fabric2.fabric_unit = second.fabric_unit;
            this.fabric2.fabric_image = second.fabric_image;
            this.fabric2.fabric_collection = second.fabric_collection;
            this.fabric2.fabric_number = second.fabric_number;
            this.fabric2.fabric_description = second.fabric_description;
            this.fabric2.fabric_composition = second.fabric_composition;
            this.fabric2.fabric_length = second.fabric_length;
            this.fabric2.fabric_target_unit = second.fabric_target_unit;
            this.fabric2.isStockFabric = second.isStockFabric;
            this.secondFabric = true;
          } else {
            this.fabric2.fabric_source = 0;
            this.fabric2.fabric_unit = 0;
            this.fabric2.fabric_target_unit = 0;
            this.fabric2.fabric_image = '';
            this.fabric2.fabric_collection = '';
            this.fabric2.fabric_number = '';
            this.fabric2.fabric_description = '';
            this.fabric2.fabric_composition = '';
            this.fabric2.fabric_length = '';
            this.fabric2.isStockFabric = false;
            this.secondFabric = false;
          }

          if (third) {
            if (third.isStockFabric) {
              this.fabric3.fabric_source = third.id + '#stock';
            } else {
              this.fabric3.fabric_source = third.id;
            }
            this.fabric3.fabric_unit = third.fabric_unit;
            this.fabric3.fabric_image = third.fabric_image;
            this.fabric3.fabric_collection = third.fabric_collection;
            this.fabric3.fabric_number = third.fabric_number;
            this.fabric3.fabric_description = third.fabric_description;
            this.fabric3.fabric_composition = third.fabric_composition;
            this.fabric3.fabric_length = third.fabric_length;
            this.fabric3.fabric_target_unit = third.fabric_target_unit;
            this.fabric3.isStockFabric = third.isStockFabric;
            this.thirdFabric = true;
          } else {
            this.fabric3.fabric_source = 0;
            this.fabric3.fabric_unit = 0;
            this.fabric3.fabric_target_unit = 0;
            this.fabric3.fabric_image = '';
            this.fabric3.fabric_collection = '';
            this.fabric3.fabric_number = '';
            this.fabric3.fabric_description = '';
            this.fabric3.fabric_composition = '';
            this.fabric3.fabric_length = '';
            this.fabric3.isStockFabric = false;
            this.thirdFabric = false;
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      // Display-only: a locked garment's snapshot carries rows for other garment
      // types and for other manufacturers' forms of the same type (write-side
      // pollution). Keep what belongs to this garment's own form, then collapse
      // repeats. Never feeds the lock payload.
      scopeLockedRowsForDisplay(rows) {
        if (!Array.isArray(rows)) return rows;
        const typeIds = [];
        const form = this.garment && this.garment.form;
        if (form && form.garmentType) {
          typeIds.push(form.garmentType.id);
        } else if (form && form.compositeGarmentType) {
          (form.compositeGarmentType.garmentTypeData || []).forEach((gt) =>
            typeIds.push(gt.id)
          );
        }
        const manufacturerId =
          form && form.manufacturer
            ? form.manufacturer.id
            : this.garment && this.garment.manufacturerId;

        // A field with no garment type of its own is a body measurement shared
        // across the order, so it stays whatever manufacturer owns it.
        const scopeRows = (applyManufacturer) =>
          rows.filter((row) => {
            const field = row.field;
            const fieldType = field && field.parentGarmentType;
            if (!fieldType) return true;
            if (typeIds.length && !typeIds.includes(fieldType.id)) return false;
            if (
              applyManufacturer &&
              manufacturerId &&
              field.parentManufacturer &&
              field.parentManufacturer.id !== manufacturerId
            ) {
              return false;
            }
            return true;
          });

        // A garment moved onto another manufacturer's form after locking keeps a
        // snapshot the current manufacturer owns nothing in. Applying the
        // manufacturer rule there would blank the panel, so only apply it when
        // this manufacturer actually wrote some of these rows.
        const ownsSomeRow = rows.some(
          (r) =>
            r.field &&
            r.field.parentManufacturer &&
            r.field.parentManufacturer.id === manufacturerId
        );
        const scoped = scopeRows(ownsSomeRow);

        const result = [];
        const seenMeasurement = new Map();
        scoped.forEach((row) => {
          const field = row.field;
          // Section headers repeat a field's name by design. Collapsing them
          // either drops the header or hides the field sitting under it.
          if (
            row.type !== 'MEASUREMENT' ||
            !field ||
            row.inputType === 'SECTION'
          ) {
            result.push(row);
            return;
          }
          // Keyed on what the row displays, not the field id: the same
          // measurement exists as a separate field record per manufacturer, so a
          // field-id key leaves every copy on screen. inputType keeps a numeric
          // reading apart from a same-named description. Only composite forms
          // need the garment type, which repeats a name per type; on a
          // single-type form the row's own type is unreliable and splits groups.
          const typePart =
            typeIds.length > 1 && row.parentGarmentType
              ? row.parentGarmentType.id
              : '';
          const key = `${typePart}|${row.name}|${row.inputType}`;
          const seen = seenMeasurement.get(key);
          if (!seen) {
            seenMeasurement.set(key, row);
            result.push(row);
            return;
          }
          const rowIsOurs =
            !!field.parentManufacturer &&
            field.parentManufacturer.id === manufacturerId;
          const seenIsOurs =
            !!seen.field &&
            !!seen.field.parentManufacturer &&
            seen.field.parentManufacturer.id === manufacturerId;
          // Prefer a filled value, then this garment's own manufacturer: a body
          // measurement is stored once per manufacturer and the copies disagree.
          if (
            (!seen.value && row.value) ||
            (!seen.value === !row.value && rowIsOurs && !seenIsOurs)
          ) {
            result[result.indexOf(seen)] = row;
            seenMeasurement.set(key, row);
          }
        });
        return result;
      },
      async getFieldsData(param) {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/garment/form/${this.storeId}/${vm.garment.id}/${param.id}`
          );
          return resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
          return false;
        }
      },
      async getGTFS() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/garment/gtfs/${vm.garment.id}`);
          return resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
          return false;
        }
      },
      handleSwitchGarment(garmentId) {
        if (this.garment?.id === garmentId) return;
        const garment = this.garments.find((g) => g.id === garmentId);
        if (!garment) return;
        this.open(garment);
      },
    },
  };
</script>
<style lang="scss" scoped src="../../../scss/pdfgen.scss"></style>
<style lang="scss" scoped>
  .custom-overlay {
    top: 144px;
    &.full-height-overlay {
      top: 46px;
    }
    &::after {
      display: none;
    }
  }
  .v-tabs::v-deep {
    margin-top: 16px;
    .v-slide-group__content {
      justify-content: center;
    }
    .v-tab--active.v-tab:not(:focus)::before {
      opacity: 0.04 !important;
    }
    .v-tabs-bar {
      margin-bottom: 0;
      height: 82px !important;
    }
    .v-tab {
      padding: 44px 32px 38px 26px !important;

      .tab-wrapper {
        height: 60px;
      }
    }
  }
</style>
