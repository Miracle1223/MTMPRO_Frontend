<template>
  <!--CONTAINER -->

  <v-container
    style="
      width: 100% !important;
      max-width: none !important;
      padding: 0 6px !important;
    "
    class="pdfgen notranslate"
    v-if="!loading && !$route.query.isMeasurement"
    :id="finishedRendering ? 'pdf-gen-container' : null"
  >
    <!--TOP CARDS-->

    <v-row class="pb-3">
      <v-col class="col-md-6 col-sm-6 col-xs-12">
        <!-- ORDER INFO CARD -->

        <!-- <v-card-title class="pt-0 pl-0 pb-2"> Order Info </v-card-title> -->

        <v-card-title class="px-0 pt-0 pb-3">
          {{ garmentName }}

          <v-divider class="ml-3 grey"></v-divider>
        </v-card-title>

        <v-row>
          <v-col class="col-md-6 col-sm-6 col-xs-12 pb-1">
            <v-list class="py-0">
              <!-- Hardcode List Items -->

              <v-list-item>
                <v-list-item-content class="field-name">
                  Account
                </v-list-item-content>

                <v-list-item-content class="field-value">
                  {{ store.name }}
                </v-list-item-content>
              </v-list-item>

              <v-list-item v-if="store.isMultiStoreEnabled">
                <v-list-item-content class="field-name">
                  Ship To
                </v-list-item-content>

                <v-list-item-content class="field-value">
                  {{ storeLocationName }}
                </v-list-item-content>
              </v-list-item>

              <v-list-item>
                <v-list-item-content class="field-name">
                  Created
                </v-list-item-content>
                <v-list-item-content class="field-value">
                  <date-span :date="garment.createdDate" />
                </v-list-item-content>
                <!-- <v-list-item-action></v-list-item-action> -->
              </v-list-item>

              <v-list-item>
                <v-list-item-content class="field-name">
                  Customer
                </v-list-item-content>

                <v-list-item-content class="field-value">
                  {{ customer.firstName }} {{ customer.lastName }}
                </v-list-item-content>
              </v-list-item>

              <v-list-item>
                <v-list-item-content class="field-name">
                  Sales Rep
                </v-list-item-content>

                <v-list-item-content class="field-value">
                  {{ garment.order.storeUserFirstName }}
                </v-list-item-content>
              </v-list-item>
              <!-- <v-list-item>
                <v-list-item-content class="field-name">
                  Garment
                </v-list-item-content>

                <v-list-item-content class="field-value">
                  {{ garmentName }}
                </v-list-item-content>
              </v-list-item> -->
            </v-list>
          </v-col>

          <v-col class="col-md-6 col-sm-6 col-xs-12 pb-1">
            <v-list class="py-0">
              <!-- Dynamic List Items -->

              <v-list-item
                v-for="(bdt, index) in filteredDesignTopItems"
                :key="index"
              >
                <!--Field Name-->

                <v-list-item-content
                  class="field-name"
                  :style="
                    bdt.name === 'priority' ? 'text-transform: capitalize' : ''
                  "
                >
                  {{ bdt.name | updateName }}
                </v-list-item-content>

                <!--Field Value-->

                <v-list-item-content class="field-value">
                  <span v-if="bdt.name === 'priority' && bdt.value === 'Rush'">
                    <v-chip
                      x-small
                      label
                      color="error"
                      dark
                      class="px-2"
                      style="letter-spacing: 0.05rem; height: 20px !important"
                    >
                      RUSH
                    </v-chip>
                  </span>
                  <span v-else-if="bdt.name === tryonFittingName">
                    <v-chip v-if="bdt.value != 'No'" x-small class="px-2">
                      {{ bdt.value }}
                    </v-chip>
                    <div v-else>{{ bdt.value }}</div>
                  </span>
                  <span v-else>{{ bdt.value }}</span>
                </v-list-item-content>
              </v-list-item>
              <v-list-item>
                <v-list-item-content class="field-name">
                  Retailer Need-By
                </v-list-item-content>
                <v-list-item-content class="field-value">
                  {{ garment.retNeedByDate }}
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-col>
        </v-row>
      </v-col>

      <v-col
        v-if="garment.isAllowFabric"
        class="col-md-6 col-sm-6 col-xs-12 pb-1"
      >
        <!-- FABRIC CARD -->

        <template v-if="!garment.fabric_source2 && !garment.fabric_source3">
          <v-card-title class="px-0 pt-0 pb-3">
            Fabric

            <v-divider class="ml-3 grey"></v-divider>
          </v-card-title>
          <v-row>
            <!-- FABRIC INFO -->
            <v-col class="col-md-6 col-sm-6 col-xs-12 pb-1 pt-0">
              <v-list class="py-0">
                <v-list-item
                  v-for="(f, index) in bookend_design_top_garment_details"
                  :key="index"
                >
                  <!--Field Name-->

                  <v-list-item-content
                    class="field-name"
                    style="text-transform: capitalize"
                  >
                    {{ f.name | updateFabricName }}
                  </v-list-item-content>

                  <!--Field Value-->

                  <v-list-item-content
                    v-if="
                      f.name === 'source' &&
                      f.value &&
                      f.value !== 'Manufacturer' &&
                      f.value !== 'In-Stock' &&
                      garment.isStockFabric &&
                      garment.hasManufacturerOrderedFabrics
                    "
                    class="field-value"
                  >
                    <div>
                      <v-chip
                        x-small
                        label
                        color="yellow darken-4"
                        dark
                        class="px-2"
                        style="
                          letter-spacing: 0.02rem;
                          height: 20px !important;
                          margin-bottom: 4px;
                        "
                      >
                        Please Order Fabric
                      </v-chip>
                    </div>
                    <div>{{ f.value }}</div>
                  </v-list-item-content>
                  <v-list-item-content v-else class="field-value">
                    {{ f.value }}
                  </v-list-item-content>
                </v-list-item>
              </v-list>
            </v-col>
            <v-col v-if="fabricImage" class="col-md-6 col-sm-6 col-xs-12">
              <div
                v-if="fabricImage"
                class="photo-container fabric d-flex justify-center align-center"
              >
                <img
                  :class="{ rotate: fabricRotate }"
                  :src="fabricImage"
                  class="photo img-optimize fabric pdffabric"
                />
              </div>
              <!-- <div
                v-else
                class="photo-container fabric d-flex justify-center align-center"
              >
                <div style="font-size: 0.94rem; color: #999">No fabric image</div>
              </div> -->
            </v-col>
          </v-row>
        </template>

        <template v-else>
          <v-row>
            <v-col class="col-md-6 col-sm-6 col-xs-12 pb-0">
              <v-card-title class="px-0 pt-0 pb-3">
                Fabric 1
                <v-divider class="ml-3 grey"></v-divider>
              </v-card-title>
            </v-col>
            <v-col
              v-if="garment.fabric_source2"
              class="col-md-6 col-sm-6 col-xs-12 pb-0"
            >
              <v-card-title class="px-0 pt-0 pb-3">
                Fabric 2
                <v-divider class="ml-3 grey"></v-divider>
              </v-card-title>
            </v-col>
          </v-row>
          <v-row>
            <!-- FABRIC INFO -->

            <v-col class="col-md-6 col-sm-6 col-xs-12 pb-1 pt-0">
              <v-list class="py-0">
                <v-list-item
                  v-for="(f, index) in bookend_design_top_garment_details"
                  :key="index"
                >
                  <!--Field Name-->

                  <v-list-item-content
                    class="field-name"
                    style="text-transform: capitalize"
                  >
                    {{ f.name | updateFabricName }}
                  </v-list-item-content>

                  <!--Field Value-->

                  <v-list-item-content
                    v-if="
                      f.name === 'source' &&
                      f.value &&
                      f.value !== 'Manufacturer' &&
                      f.value !== 'In-Stock' &&
                      garment.isStockFabric &&
                      garment.hasManufacturerOrderedFabrics
                    "
                    class="field-value"
                  >
                    <div>
                      <v-chip
                        x-small
                        label
                        color="yellow darken-4"
                        dark
                        class="px-2"
                        style="
                          letter-spacing: 0.02rem;
                          height: 20px !important;
                          margin-bottom: 4px;
                        "
                      >
                        Please Order Fabric
                      </v-chip>
                    </div>
                    <div>{{ f.value }}</div>
                  </v-list-item-content>
                  <v-list-item-content v-else class="field-value">
                    {{ f.value }}
                  </v-list-item-content>
                </v-list-item>
              </v-list>
            </v-col>

            <!-- second fabric -->
            <v-col
              class="col-md-6 col-sm-6 col-xs-12 pb-1 pt-0"
              v-if="garment.fabric_source2"
            >
              <v-list class="py-0">
                <v-list-item
                  v-for="(f, index) in secondFabricFields"
                  :key="index"
                >
                  <!--Field Name-->

                  <v-list-item-content
                    class="field-name"
                    style="text-transform: capitalize"
                  >
                    {{ f.name | updateFabricName }}
                  </v-list-item-content>

                  <!--Field Value-->

                  <v-list-item-content
                    v-if="
                      f.name === 'source' &&
                      f.value &&
                      f.value !== 'Manufacturer' &&
                      f.value !== 'In-Stock' &&
                      garment.isStockFabric2 &&
                      garment.hasManufacturerOrderedFabrics
                    "
                    class="field-value"
                  >
                    <div>
                      <v-chip
                        x-small
                        label
                        color="yellow darken-4"
                        dark
                        class="px-2"
                        style="
                          letter-spacing: 0.05rem;
                          height: 20px !important;
                          margin-bottom: 4px;
                        "
                      >
                        Please Order Fabric
                      </v-chip>
                    </div>
                    <div>{{ f.value }}</div>
                  </v-list-item-content>
                  <v-list-item-content v-else class="field-value">
                    {{ f.value }}
                  </v-list-item-content>
                </v-list-item>
              </v-list>
            </v-col>
          </v-row>
          <!-- FABRIC PHOTO FOR TWO FABRICS -->
          <v-row>
            <v-col v-if="fabricImage" class="col-md-6 col-sm-6 col-xs-12">
              <div
                v-if="fabricImage"
                class="photo-container fabric d-flex justify-center align-center"
              >
                <img
                  :class="{ rotate: fabricRotate }"
                  :src="fabricImage"
                  class="photo img-optimize fabric pdffabric"
                />
              </div>
              <!-- <div
                v-else
                class="photo-container fabric d-flex justify-center align-center"
              >
                <div style="font-size: 0.94rem; color: #999">No fabric image</div>
              </div> -->
            </v-col>
            <v-col
              class="col-md-6 col-sm-6 col-xs-12"
              v-if="garment.fabric_image2"
            >
              <div
                v-if="garment.fabric_image2"
                class="photo-container fabric d-flex justify-center align-center"
              >
                <img
                  :class="{ rotate: fabricRotate2 }"
                  :src="garment.fabric_image2"
                  class="photo img-optimize fabric pdffabric"
                />
              </div>

              <!-- <div
                v-else
                class="photo-container fabric d-flex justify-center align-center"
              >
                <div style="font-size: 0.94rem; color: #999">No fabric image</div>
              </div> -->
            </v-col>
          </v-row>
          <!-- THIRD FABRIC -->
          <v-row>
            <v-col
              v-if="garment.fabric_source3"
              class="col-md-6 col-sm-6 col-xs-12 pb-0"
            >
              <v-card-title class="px-0 pt-0 pb-3">
                Fabric 3
                <v-divider class="ml-3 grey"></v-divider>
              </v-card-title>
            </v-col>
          </v-row>
          <v-row>
            <v-col
              class="col-md-6 col-sm-6 col-xs-12 pb-1 pt-0"
              v-if="garment.fabric_source3"
            >
              <v-list class="py-0">
                <v-list-item
                  v-for="(f, index) in thirdFabricFields"
                  :key="index"
                >
                  <!--Field Name-->

                  <v-list-item-content
                    class="field-name"
                    style="text-transform: capitalize"
                  >
                    {{ f.name | updateFabricName }}
                  </v-list-item-content>

                  <!--Field Value-->

                  <v-list-item-content
                    v-if="
                      f.name === 'source' &&
                      f.value &&
                      f.value !== 'Manufacturer' &&
                      f.value !== 'In-Stock' &&
                      garment.isStockFabric3 &&
                      garment.hasManufacturerOrderedFabrics
                    "
                    class="field-value"
                  >
                    <div>
                      <v-chip
                        x-small
                        label
                        color="yellow darken-4"
                        dark
                        class="px-2"
                        style="
                          letter-spacing: 0.05rem;
                          height: 20px !important;
                          margin-bottom: 4px;
                        "
                      >
                        Please Order Fabric
                      </v-chip>
                    </div>
                    <div>{{ f.value }}</div>
                  </v-list-item-content>
                  <v-list-item-content v-else class="field-value">
                    {{ f.value }}
                  </v-list-item-content>
                </v-list-item>
              </v-list>
            </v-col>
          </v-row>
          <!-- FABRIC PHOTO FOR THIRD FABRICS -->
          <v-row>
            <v-col
              class="col-md-6 col-sm-6 col-xs-12"
              v-if="garment.fabric_image3"
            >
              <div
                v-if="garment.fabric_image3"
                class="photo-container fabric d-flex justify-center align-center"
              >
                <img
                  :class="{ rotate: fabricRotate3 }"
                  :src="garment.fabric_image3"
                  class="photo img-optimize fabric pdffabric"
                />
              </div>

              <!-- <div
                v-else
                class="photo-container fabric d-flex justify-center align-center"
              >
                <div style="font-size: 0.94rem; color: #999">No fabric image</div>
              </div> -->
            </v-col>
          </v-row>
        </template>
      </v-col>
    </v-row>

    <!-- SINGLE GARMENT -->

    <template
      v-if="
        !loading &&
        ((garment.form && garment.form.garmentType) ||
          garment.garmentType === 'single')
      "
    >
      <v-row>
        <!-- SINGLE Design -->

        <v-col class="col-12 col-sm-7 col-md-7">
          <v-row>
            <v-col class="col-12 col-sm-12 col-md-12">
              <v-card-title class="pa-0">
                {{ garmentName }} Style

                <v-divider class="ml-3 grey"></v-divider>
              </v-card-title>
            </v-col>

            <v-col
              class="col-12 col-sm-6 col-md-6 pt-0 pb-1"
              v-for="(cf, key) in designColumns"
              :key="key"
            >
              <v-list class="py-0">
                <!-- Design Details List Single-Garment -->

                <div v-for="(item, index) in cf" :key="index">
                  <!-- Non-Text Area-Item -->

                  <v-list-item
                    class="field"
                    v-if="
                      item.inputType !== 'TEXT' && item.inputType !== 'SECTION'
                    "
                  >
                    <!--Field Name-->

                    <v-list-item-content
                      class="align-content-center field-name"
                    >
                      <span>
                        {{ item.name }}
                      </span>
                      <span
                        v-show="
                          showMeasurementType &&
                          item.inputType === 'NUMERIC' &&
                          item.measurementType &&
                          item.measurementType !== 'Other' &&
                          item.measurementType !== 'Posture'
                        "
                        class="mfCode text-capitalize"
                      >
                        {{ item.measurementType }}
                      </span>
                      <span
                        v-show="
                          showMeasurementType &&
                          item.inputType === 'NUMERIC_ALLOWANCE'
                        "
                        class="mfCode"
                      >
                        Skin + Allowance
                      </span>
                      <span class="mfCode" v-if="item.name && item.mfCode">
                        {{ item.mfCode }}
                      </span>
                    </v-list-item-content>

                    <!--Field Value-->

                    <!-- single select -->

                    <v-list-item-content
                      class="field-value"
                      v-if="item.inputType === 'SINGLE_SELECT'"
                    >
                      <template v-if="item.isWriteInContentField">
                        <div class="write-in-value">
                          {{ item.value?.value }}:
                        </div>
                        <div
                          v-show="item.item && item.item.mfCode"
                          class="mfCode"
                        >
                          {{ item.value.mfCode }}
                        </div>
                        <div>{{ item.writeInContent }}</div>
                      </template>
                      <template v-else>
                        <div>{{ item.value.value }}</div>
                        <div
                          v-if="item.value && item.value.mfCode"
                          class="mfCode"
                        >
                          {{ item.value.mfCode }}
                        </div>
                      </template>
                    </v-list-item-content>

                    <!-- Trimming Library -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType === 'TRIMMING_LIBRARY'"
                    >
                      <template v-if="item.isWriteInContentField">
                        <div class="write-in-value">
                          {{ getOptionValueFromItem(item) }}:
                        </div>
                        <div
                          v-show="item.item && item.item.mfCode"
                          class="mfCode"
                        >
                          {{ item.value.mfCode }}
                        </div>
                        <div>{{ item.writeInContent }}</div>
                      </template>
                      <template v-else>
                        <div>{{ getOptionValueFromItem(item) }}</div>

                        <div
                          v-if="item.value && item.value.mfCode"
                          class="mfCode"
                        >
                          {{ item.value.mfCode }}
                        </div>
                      </template>
                    </v-list-item-content>

                    <!-- multi-select -->

                    <v-list-item-content
                      v-else-if="item.inputType === 'MULTI_SELECT'"
                      class="field-value multi-select-content"
                    >
                      <div v-if="garment.garmentStatus === 'locked'">
                        <ul>
                          <li
                            v-for="(item, index1) in item.value"
                            :key="index1"
                          >
                            <template v-if="item.isWriteInContentField">
                              <div class="write-in-value">
                                {{ item.value }}
                              </div>
                              <div v-if="item.mfCode" class="mfCode">
                                {{ item.mfCode }}
                              </div>
                              <div>
                                {{ item.writeInContent }}
                              </div>
                            </template>
                            <div v-else>
                              <span
                                class="d-inline"
                                :class="{
                                  'mr-1': item.value && item.value.mfCode,
                                }"
                              >
                                {{ item.value }}
                              </span>
                              <span
                                v-if="item && item.mfCode"
                                class="mfCode d-inline-block"
                              >
                                {{ item.mfCode }}
                              </span>
                            </div>
                          </li>
                        </ul>
                      </div>

                      <div v-else>
                        <ul>
                          <li
                            v-for="(item, index1) in item.selectedItem"
                            :key="index1"
                          >
                            <template v-if="item.isWriteInContentField">
                              <div class="write-in-value">
                                {{ item.value }}
                              </div>
                              <div v-if="item.mfCode" class="mfCode">
                                {{ item.mfCode }}
                              </div>
                              <div>
                                {{ item.writeInContent }}
                              </div>
                            </template>
                            <div v-else>
                              <span
                                :class="{
                                  'mfCode-margin': item && item.mfCode,
                                }"
                              >
                                {{ item.value }}
                              </span>

                              <span v-if="item && item.mfCode" class="mfCode">
                                {{ item.mfCode }}
                              </span>
                            </div>
                          </li>
                        </ul>
                      </div>
                    </v-list-item-content>

                    <!-- allowance -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType === 'NUMERIC_ALLOWANCE'"
                      v-html="
                        $options.filters.allowance([
                          getNumericAllowanceConv(item.value, manufacturerData),
                          item.isDividedByTwo,
                        ])
                      "
                    ></v-list-item-content>

                    <!-- try-on adjustment -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType === 'TRY_ON_ADJUSTMENT'"
                      v-html="
                        $options.filters.tryon([
                          getTryonSizeConv(item.value, manufacturerData),
                          item.isDividedByTwo,
                        ])
                      "
                    ></v-list-item-content>

                    <!-- alteration type -->
                    <v-list-item-content
                      class="field-value d-inline"
                      v-else-if="item.inputType === 'ALTERATION_TYPE'"
                      v-html="
                        $options.filters.alteration(
                          getAlterationConv(item.value, manufacturerData)
                        )
                      "
                    ></v-list-item-content>

                    <!-- boolean adjustment -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType == 'BOOLEAN'"
                      v-html="$options.filters.boolean(item.value)"
                    ></v-list-item-content>

                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType == 'FIXED_VALUE'"
                    >
                      {{ item.hint || item.value }}
                      <span v-show="item.extraMfCode" class="mfCode">
                        {{ item.extraMfCode }}
                      </span>
                    </v-list-item-content>

                    <!-- numeric type -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType == 'NUMERIC'"
                    >
                      {{ getNumericConv(item.value, manufacturerData) }}
                      <template v-if="item.isDividedByTwo">
                        {{
                          getNumericConv(item.value, manufacturerData)
                            | dividedByTwo
                        }}
                      </template>
                    </v-list-item-content>

                    <!-- all other fields -->
                    <v-list-item-content
                      v-else
                      class="field-value"
                      v-html="item.value"
                    ></v-list-item-content>
                  </v-list-item>

                  <!-- Text Item -->

                  <v-list-item
                    v-else-if="item.inputType === 'TEXT'"
                    class="field flex-column text-area-item"
                  >
                    <v-list-item-content class="align-self-start">
                      <div>
                        <span
                          class="field-name"
                          :class="{
                            'mfCode-margin': item.value && item.mfCode,
                          }"
                        >
                          {{ item.name }}
                        </span>

                        <span v-if="item.mfCode" class="mfCode">
                          {{ item.mfCode }}
                        </span>
                      </div>
                    </v-list-item-content>

                    <v-list-item-content
                      class="field-value align-self-start pt-0 text-area-content"
                      v-html="item.value"
                      v-if="item.value"
                    ></v-list-item-content>
                  </v-list-item>

                  <v-list-item
                    v-else-if="item.inputType == 'SECTION'"
                    class="header"
                  >
                    <v-list-item-content
                      class="field-name align-self-start section-header"
                    >
                      <div class="d-flex flex-column">
                        <div>{{ item.name }}</div>
                        <div v-show="item.mfCode" class="mfCode black--text">
                          {{ item.mfCode }}
                        </div>
                      </div>
                    </v-list-item-content>
                  </v-list-item>
                </div>
              </v-list>
            </v-col>
          </v-row>
        </v-col>

        <!-- SINGLE Measurements -->

        <v-col class="col-12 col-sm-5 col-md-5">
          <v-row>
            <v-col class="col-12 col-sm-12 col-md-12">
              <v-card-title class="pa-0">
                {{ garmentName }} Measurements

                <v-divider class="ml-3 grey"></v-divider>
              </v-card-title>
            </v-col>

            <v-col
              v-if="isCustomProfile(garment.form.garmentType.id)"
              class="col-12 col-sm-12 col-md-12 my-1 bg-custom-profile"
            >
              <div>
                <v-icon left size="16">mdi-hazard-lights</v-icon>
                Highlighted measurements on this garment are different than the
                customer's default set of measurements
              </div>
            </v-col>
            <v-col
              v-if="showHeightWeightField"
              class="col-12 col-sm-12 col-md-12"
            >
              <v-row>
                <!-- Height and weight -->

                <v-col
                  class="col-12 col-sm-3 col-md-3 py-0"
                  v-for="(i, index) in bookend_measurement_top"
                  v-show="checkShowField(i)"
                  :key="index"
                >
                  <v-list class="py-0 measurements-list">
                    <v-list-item
                      :style="hasTopFields ? 'border-bottom: none' : ''"
                    >
                      <!--Field Name-->

                      <v-list-item-content
                        class="field-name align-content-center"
                      >
                        {{ i.name }}
                      </v-list-item-content>

                      <!--Field Value-->
                      <v-list-item-content
                        v-if="i.name === 'Height'"
                        class="field-value"
                      >
                        {{ i | heightField }}
                      </v-list-item-content>
                      <v-list-item-content
                        v-else-if="i.name === 'Weight'"
                        class="field-value"
                      >
                        {{ i | weightField }}
                      </v-list-item-content>
                      <v-list-item-content v-else class="field-value">
                        {{ i.value }}
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </v-col>
              </v-row>
            </v-col>

            <v-col
              class="col-12 col-sm-6 col-md-6 pt-0 pb-1"
              v-for="(cf, key) in measurementColumns"
              :key="key"
            >
              <v-list class="measurements-list py-0">
                <!-- Measurement List Single-Garment -->

                <div
                  :class="[
                    item.isTopField
                      ? item.topIndex === 'start'
                        ? 'start-top-field'
                        : item.topIndex === 'end'
                        ? 'end-top-field'
                        : item.topIndex === 'one'
                        ? 'one-top-field'
                        : item.topIndex === 'middle'
                        ? 'middle-top-field'
                        : ''
                      : '',
                    isDifferentFromDefault(item) ? 'bg-custom-profile' : '',
                  ]"
                  v-for="(item, index) in cf"
                  :key="index"
                >
                  <!-- Non-Text Item -->

                  <v-list-item
                    v-if="
                      item.inputType !== 'TEXT' &&
                      item.inputType !== 'SECTION' &&
                      item.inputType !== 'TRY_ON_SIZE'
                    "
                    class="field"
                  >
                    <!--Field Name-->

                    <v-list-item-content
                      class="align-content-center field-name"
                    >
                      <v-icon
                        style="flex: unset; margin-top: 2px"
                        class="mr-1"
                        v-if="isDifferentFromDefault(item)"
                        size="16"
                      >
                        mdi-hazard-lights
                      </v-icon>
                      <span
                        class="field-name"
                        :class="{
                          'mfCode-margin': item.value && item.mfCode,
                        }"
                      >
                        {{ item.name }}
                      </span>
                      <span
                        v-show="
                          showMeasurementType &&
                          item.inputType === 'NUMERIC' &&
                          item.measurementType &&
                          item.measurementType !== 'Other' &&
                          item.measurementType !== 'Posture'
                        "
                        class="mfCode text-capitalize"
                      >
                        {{ item.measurementType }}
                      </span>
                      <span
                        v-show="
                          showMeasurementType &&
                          item.inputType === 'NUMERIC_ALLOWANCE'
                        "
                        class="mfCode"
                      >
                        Skin + Allowance
                      </span>
                      <span class="mfCode" v-if="item.mfCode">
                        {{ item.mfCode }}
                      </span>
                    </v-list-item-content>

                    <!--Field Value-->

                    <!-- single select -->

                    <v-list-item-content
                      class="field-value"
                      v-if="item.inputType === 'SINGLE_SELECT'"
                    >
                      <template v-if="item.isWriteInContentField">
                        <div class="write-in-value">
                          {{ item.value.value }}:
                        </div>
                        <div
                          v-show="item.value && item.value.mfCode"
                          class="mfCode"
                        >
                          {{ item.value.mfCode }}
                        </div>
                        <div>
                          {{ item.writeInContent }}
                        </div>
                      </template>
                      <span v-else-if="hasLastLockedField(item)">
                        <div class="highlighted-field">
                          {{ item.value?.value }}
                        </div>
                        <div
                          v-if="item.value && item.value.mfCode"
                          class="mfCode highlighted-field"
                        >
                          {{ item.value.mfCode }}
                        </div>
                        <br />
                        <div class="locked-field">
                          {{ getLastLockedField(item) | selectValue }}
                        </div>
                        <div
                          v-if="item.value && item.value.mfCode"
                          class="mfCode locked-field"
                        >
                          {{ item.value.mfCode }}
                        </div>
                      </span>
                      <span v-else>
                        <span>{{ item.value?.value }}</span>
                        <span
                          v-if="item.value && item.value.mfCode"
                          class="mfCode"
                        >
                          {{ item.value.mfCode }}
                        </span>
                      </span>
                    </v-list-item-content>

                    <!-- Trimming Library -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType === 'TRIMMING_LIBRARY'"
                    >
                      <template v-if="item.isWriteInContentField">
                        <div class="write-in-value">
                          {{ getOptionValueFromItem(item) }}:
                        </div>
                        <div
                          v-show="item.value && item.value.mfCode"
                          class="mfCode"
                        >
                          {{ item.value.mfCode }}
                        </div>
                        <div>
                          {{ item.writeInContent }}
                        </div>
                      </template>
                      <span v-else-if="hasLastLockedField(item)">
                        <div class="highlighted-field">
                          {{ getOptionValueFromItem(item) }}
                        </div>
                        <div
                          v-if="item.value && item.value.mfCode"
                          class="mfCode highlighted-field"
                        >
                          {{ item.value.mfCode }}
                        </div>
                        <br />
                        <div class="locked-field">
                          {{ getLastLockedField(item) | selectValue }}
                        </div>
                        <div
                          v-if="item.value && item.value.mfCode"
                          class="mfCode locked-field"
                        >
                          {{ item.value.mfCode }}
                        </div>
                      </span>
                      <span v-else>
                        <span>{{ getOptionValueFromItem(item) }}</span>
                        <span
                          v-if="item.value && item.value.mfCode"
                          class="mfCode"
                        >
                          {{ item.value.mfCode }}
                        </span>
                      </span>
                    </v-list-item-content>

                    <!-- multi-select -->

                    <v-list-item-content
                      class="field-value multi-select-content"
                      v-else-if="item.inputType === 'MULTI_SELECT'"
                    >
                      <template v-if="hasLastLockedField(item)">
                        <ul class="highlighted-field">
                          <li
                            v-for="(item, index1) in item.value"
                            :key="index1"
                          >
                            <div>
                              <span
                                class="d-inline"
                                :class="{
                                  'mr-1': item.value && item.value.mfCode,
                                }"
                              >
                                {{ item | selectValue }}
                              </span>

                              <span class="mfCode d-inline-block">
                                {{ item | selectMfCode }}
                              </span>
                            </div>
                          </li>
                        </ul>
                        <ul class="locked-field">
                          <li
                            v-for="(item, index1) in getLastLockedField(item) ||
                            []"
                            :key="index1"
                          >
                            <div>
                              <span
                                class="d-inline"
                                :class="{
                                  'mr-1': item.value && item.value.mfCode,
                                }"
                              >
                                {{ item | selectValue }}
                              </span>

                              <span class="mfCode d-inline-block">
                                {{ item | selectMfCode }}
                              </span>
                            </div>
                          </li>
                        </ul>
                      </template>
                      <template v-else>
                        <div v-if="garment.garmentStatus === 'locked'">
                          <ul>
                            <li
                              v-for="(item, index1) in item.value"
                              :key="index1"
                            >
                              <template v-if="item.isWriteInContentField">
                                <div class="write-in-value">
                                  {{ item.value }}
                                </div>
                                <div v-if="item.mfCode" class="mfCode">
                                  {{ item.mfCode }}
                                </div>
                                <div>
                                  {{ item.writeInContent }}
                                </div>
                              </template>
                              <div v-else>
                                <span
                                  class="d-inline"
                                  :class="{
                                    'mr-1': item.value && item.value.mfCode,
                                  }"
                                >
                                  {{ item.value }}
                                </span>

                                <span
                                  v-if="item && item.mfCode"
                                  class="mfCode d-inline-block"
                                >
                                  {{ item.mfCode }}
                                </span>
                              </div>
                            </li>
                          </ul>
                        </div>

                        <div v-else>
                          <ul>
                            <li
                              v-for="(item, index1) in item.selectedItem"
                              :key="index1"
                            >
                              <template v-if="item.isWriteInContentField">
                                <div class="write-in-value">
                                  {{ item.value }}
                                </div>
                                <div v-if="item.mfCode" class="mfCode">
                                  {{ item.mfCode }}
                                </div>
                                <div>
                                  {{ item.writeInContent }}
                                </div>
                              </template>
                              <div v-else>
                                <span
                                  class="d-inline"
                                  :class="{
                                    'mr-1': item.value && item.value.mfCode,
                                  }"
                                >
                                  {{ item.value }}
                                </span>

                                <span
                                  v-if="item && item.mfCode"
                                  class="mfCode d-inline-block"
                                >
                                  {{ item.mfCode }}
                                </span>
                              </div>
                            </li>
                          </ul>
                        </div>
                      </template>
                    </v-list-item-content>

                    <!-- allowance -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType == 'NUMERIC_ALLOWANCE'"
                    >
                      <template v-if="hasLastLockedField(item)">
                        <span
                          class="highlighted-field"
                          v-html="
                            $options.filters.allowance([
                              getNumericAllowanceConv(
                                item.value,
                                manufacturerData
                              ),
                              item.isDividedByTwo,
                            ])
                          "
                        ></span>
                        <br />
                        <span
                          class="locked-field"
                          v-html="
                            $options.filters.allowance([
                              getLastLockedField(item),
                              item.isDividedByTwo,
                            ])
                          "
                        ></span>
                      </template>
                      <span
                        v-else
                        v-html="
                          $options.filters.allowance([
                            getNumericAllowanceConv(
                              item.value,
                              manufacturerData
                            ),
                            item.isDividedByTwo,
                          ])
                        "
                      ></span>
                    </v-list-item-content>

                    <!-- try-on adjustment -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType == 'TRY_ON_ADJUSTMENT'"
                    >
                      <template v-if="hasLastLockedField(item)">
                        <span
                          class="highlighted-field"
                          v-html="
                            $options.filters.tryon([
                              getTryonSizeConv(item.value, manufacturerData),
                              item.isDividedByTwo,
                            ])
                          "
                        ></span>
                        <br />
                        <span
                          class="locked-field"
                          v-html="
                            $options.filters.tryon([
                              getLastLockedField(item),
                              item.isDividedByTwo,
                            ])
                          "
                        ></span>
                      </template>
                      <span
                        v-else
                        v-html="
                          $options.filters.tryon([
                            getTryonSizeConv(item.value, manufacturerData),
                            item.isDividedByTwo,
                          ])
                        "
                      ></span>
                    </v-list-item-content>

                    <!-- alteration type -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType == 'ALTERATION_TYPE'"
                    >
                      <template v-if="hasLastLockedField(item)">
                        <span
                          class="highlighted-field"
                          v-html="
                            $options.filters.alteration(
                              getAlterationConv(item.value, manufacturerData)
                            )
                          "
                        ></span>
                        <br />
                        <span
                          class="locked-field"
                          v-html="
                            $options.filters.alteration(
                              getLastLockedField(item)
                            )
                          "
                        ></span>
                      </template>
                      <span
                        v-else
                        v-html="
                          $options.filters.alteration(
                            getAlterationConv(item.value, manufacturerData)
                          )
                        "
                      ></span>
                    </v-list-item-content>

                    <!-- boolean adjustment -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType == 'BOOLEAN'"
                    >
                      <template v-if="hasLastLockedField(item)">
                        <span class="highlighted-field">
                          {{ item.value | boolean }}
                        </span>
                        <br />
                        <span class="locked-field">
                          {{ getLastLockedField(item) }}
                        </span>
                      </template>
                      <template v-else>{{ item.value | boolean }}</template>
                    </v-list-item-content>

                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType == 'FIXED_VALUE'"
                    >
                      {{ item.hint || item.value }}
                      <span v-show="item.extraMfCode" class="mfCode">
                        {{ item.extraMfCode }}
                      </span>
                    </v-list-item-content>

                    <!-- numeric type -->
                    <v-list-item-content
                      class="field-value"
                      v-else-if="item.inputType == 'NUMERIC'"
                    >
                      <template v-if="hasLastLockedField(item)">
                        <span class="highlighted-field">
                          {{ getNumericConv(item.value, manufacturerData) }}
                          <template v-if="item.isDividedByTwo">
                            {{
                              getNumericConv(item.value, manufacturerData)
                                | dividedByTwo
                            }}
                          </template>
                        </span>
                        <br />
                        <span class="locked-field">
                          {{ getLastLockedField(item) }}
                        </span>
                      </template>
                      <template v-else>
                        {{ getNumericConv(item.value, manufacturerData) }}
                        <template v-if="item.isDividedByTwo">
                          {{
                            getNumericConv(item.value, manufacturerData)
                              | dividedByTwo
                          }}
                        </template>
                      </template>
                    </v-list-item-content>

                    <!-- all other field types -->
                    <v-list-item-content class="field-value" v-else>
                      <template v-if="hasLastLockedField(item)">
                        <span class="highlighted-field">{{ item.value }}</span>
                        <br />
                        <span class="locked-field">
                          {{ getLastLockedField(item) }}
                        </span>
                      </template>
                      <template v-else>{{ item.value }}</template>
                    </v-list-item-content>
                  </v-list-item>

                  <!-- Text Item -->
                  <v-list-item
                    v-else-if="item.inputType === 'TEXT'"
                    class="flex-column text-area-item field flex-nowrap"
                  >
                    <v-list-item-content class="align-self-start">
                      <v-icon
                        style="flex: unset; margin-top: 2px"
                        class="mr-1"
                        v-if="isDifferentFromDefault(item)"
                        size="16"
                      >
                        mdi-hazard-lights
                      </v-icon>
                      <span class="field-name">{{ item.name }}</span>
                      <span class="mfCode" v-if="item.mfCode">
                        {{ item.mfCode }}
                      </span>
                    </v-list-item-content>

                    <template v-if="hasLastLockedField(item)">
                      <v-list-item-content
                        class="field-value align-self-start pt-0 text-area-content highlighted-field"
                        v-html="item.value"
                      ></v-list-item-content>
                      <v-list-item-content
                        class="field-value align-self-start pt-0 text-area-content locked-field"
                        v-html="getLastLockedField(item)"
                      ></v-list-item-content>
                    </template>
                    <template v-else>
                      <v-list-item-content
                        class="field-value align-self-start pt-0 text-area-content"
                        v-html="item.value"
                      ></v-list-item-content>
                    </template>
                  </v-list-item>

                  <!-- Section Header Item -->
                  <v-list-item
                    v-else-if="item.inputType === 'SECTION'"
                    class="header"
                  >
                    <v-list-item-content
                      class="field-name align-self-start d-inline section-header"
                    >
                      <div class="d-flex flex-column">
                        <div>{{ item.name }}</div>
                        <div v-show="item.mfCode" class="mfCode black--text">
                          {{ item.mfCode }}
                        </div>
                      </div>
                    </v-list-item-content>
                  </v-list-item>
                  <!-- Section Header Item -->
                  <v-list-item
                    v-else-if="item.inputType === 'TRY_ON_SIZE'"
                    class="field"
                  >
                    <v-list-item-content
                      class="field-name align-self-start d-inline"
                    >
                      <v-icon
                        style="flex: unset; margin-top: 2px"
                        class="mr-1"
                        v-if="isDifferentFromDefault(item)"
                        size="16"
                      >
                        mdi-hazard-lights
                      </v-icon>
                      <v-icon size="17" left>mdi-hanger</v-icon>
                      <span>{{ item.name }}</span>
                    </v-list-item-content>
                    <v-list-item-content class="field-value">
                      {{ item.value }}
                    </v-list-item-content>
                  </v-list-item>
                </div>
              </v-list>
            </v-col>
          </v-row>
        </v-col>
      </v-row>

      <!-- PHOTOS -->

      <v-row>
        <!-- Design Photos -->

        <div
          class="w-100 print-container"
          v-if="!loading && backBookendDesign.length"
        >
          <v-col
            class="cols-12 col-12 col-md-6 col-sm-6 print-item"
            v-for="(n, index) in backBookendDesign"
            :key="index"
          >
            <div class="photo-container photo-container-full" v-if="n.value">
              <img :src="n.value" class="photo photo-full" />
            </div>
          </v-col>
        </div>

        <!-- Measurement Photos -->

        <div
          class="print-container w-100"
          v-if="
            !loading &&
            bookend_measurement_bottom.length &&
            !$route.query.isOrder
          "
        >
          <v-col
            class="col-12 col-md-6 col-sm-6 print-item"
            v-for="(n, index) in bookend_measurement_bottom"
            :key="index"
          >
            <div v-if="n.value" class="photo-container photo-container-full">
              <img :src="n.value" class="photo photo-full" />
            </div>
          </v-col>
        </div>
      </v-row>
    </template>

    <!-- COMPOSITE GARMENT -->
    <template
      v-if="
        !loading &&
        ((garment.form && garment.form.compositeGarmentType) ||
          garment.garmentType === 'composite')
      "
    >
      <!-- give this row v-for for each garment type in composite-->

      <v-row v-for="(parentArray, indx) in structureComposite" :key="indx">
        <!-- COMPOSITE Design -->
        <v-col class="col-12 col-sm-7 col-md-7">
          <div v-for="(garmentType, i) in parentArray.design" :key="i">
            <v-row>
              <v-col class="col-12 col-sm-12 col-md-12">
                <v-card-title class="pa-0">
                  {{ garmentType.gType }} Style

                  <v-divider class="ml-3 grey"></v-divider>
                </v-card-title>
              </v-col>
              <v-col
                class="col-12 col-sm-6 col-md-6 pt-0 pb-1"
                v-for="(cf, key) in garmentType.childField"
                :key="key"
              >
                <v-list class="py-0">
                  <div v-for="(item, index) in cf" :key="index">
                    <!-- Non-Text Area-Item -->
                    <v-list-item
                      v-if="
                        item.inputType !== 'TEXT' &&
                        item.inputType !== 'SECTION'
                      "
                      class="field"
                    >
                      <!--Field Name-->

                      <v-list-item-content
                        class="align-content-center field-name"
                      >
                        <span>
                          {{ item.name }}
                        </span>
                        <span class="mfCode" v-if="item.name && item.mfCode">
                          {{ item.mfCode }}
                        </span>
                      </v-list-item-content>

                      <!--Field Value-->

                      <!-- single select -->

                      <v-list-item-content
                        class="field-value"
                        v-if="item.inputType === 'SINGLE_SELECT'"
                      >
                        <template v-if="item.isWriteInContentField">
                          <div class="write-in-value">
                            {{ item.value?.value }}:
                          </div>
                          <div
                            v-show="item.value && item.value.mfCode"
                            class="mfCode"
                          >
                            {{ item.value.mfCode }}
                          </div>
                          <div>
                            {{ item.writeInContent }}
                          </div>
                        </template>
                        <template v-else>
                          <div>{{ item.value.value }}</div>
                          <div v-if="item.value.mfCode" class="mfCode">
                            {{ item.value.mfCode }}
                          </div>
                        </template>
                      </v-list-item-content>

                      <!-- Trimming Library -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType === 'TRIMMING_LIBRARY'"
                      >
                        <template v-if="item.isWriteInContentField">
                          <div class="write-in-value">
                            {{ getOptionValueFromItem(item) }}:
                          </div>
                          <div
                            v-show="item.value && item.value.mfCode"
                            class="mfCode"
                          >
                            {{ item.value.mfCode }}
                          </div>
                          <div>
                            {{ item.writeInContent }}
                          </div>
                        </template>
                        <template v-else>
                          <div>{{ getOptionValueFromItem(item) }}</div>
                          <div v-if="item.value.mfCode" class="mfCode">
                            {{ item.value.mfCode }}
                          </div>
                        </template>
                      </v-list-item-content>

                      <!-- multi-select -->

                      <v-list-item-content
                        v-else-if="item.inputType === 'MULTI_SELECT'"
                        class="field-value multi-select-content"
                      >
                        <div v-if="garment.garmentStatus === 'locked'">
                          <ul>
                            <li
                              v-for="(item, index1) in item.value"
                              :key="index1"
                            >
                              <template v-if="item.isWriteInContentField">
                                <div class="write-in-value">
                                  {{ item.value }}
                                </div>
                                <div v-show="item.mfCode" class="mfCode">
                                  {{ item.mfCode }}
                                </div>
                                <div>
                                  {{ item.writeInContent }}
                                </div>
                              </template>
                              <div v-else>
                                <span
                                  class="d-inline"
                                  :class="{
                                    'mr-1': item.value && item.value.mfCode,
                                  }"
                                >
                                  {{ item.value }}
                                </span>

                                <span
                                  v-if="item && item.mfCode"
                                  class="mfCode d-inline-block"
                                >
                                  {{ item.mfCode }}
                                </span>
                              </div>
                            </li>
                          </ul>
                        </div>

                        <div v-else>
                          <ul>
                            <li
                              v-for="(item, index1) in item.selectedItem"
                              :key="index1"
                            >
                              <template v-if="item.isWriteInContentField">
                                <div class="write-in-value">
                                  {{ item.value }}
                                </div>
                                <div v-show="item.mfCode" class="mfCode">
                                  {{ item.mfCode }}
                                </div>
                                <div>
                                  {{ item.writeInContent }}
                                </div>
                              </template>
                              <div v-else>
                                <span
                                  class="d-inline"
                                  :class="{
                                    'mfCode-margin': item && item.mfCode,
                                  }"
                                >
                                  {{ item.value }}
                                </span>

                                <span
                                  v-if="item && item.mfCode"
                                  class="mfCode d-inline-block"
                                >
                                  {{ item.mfCode }}
                                </span>
                              </div>
                            </li>
                          </ul>
                        </div>
                      </v-list-item-content>

                      <!-- allowance -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType === 'NUMERIC_ALLOWANCE'"
                        v-html="
                          $options.filters.allowance([
                            getNumericAllowanceConv(
                              item.value,
                              manufacturerData
                            ),
                            item.isDividedByTwo,
                          ])
                        "
                      ></v-list-item-content>

                      <!-- try-on adjustment -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType === 'TRY_ON_ADJUSTMENT'"
                        v-html="
                          $options.filters.tryon([
                            getTryonSizeConv(item.value, manufacturerData),
                            item.isDividedByTwo,
                          ])
                        "
                      ></v-list-item-content>

                      <!-- alteration type -->
                      <v-list-item-content
                        class="field-value d-inline"
                        v-else-if="item.inputType === 'ALTERATION_TYPE'"
                        v-html="
                          $options.filters.alteration(
                            getAlterationConv(item.value, manufacturerData)
                          )
                        "
                      ></v-list-item-content>

                      <!-- boolean adjustment -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType === 'BOOLEAN'"
                        v-html="$options.filters.boolean(item.value)"
                      ></v-list-item-content>

                      <!--Fixed Value-->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType === 'FIXED_VALUE'"
                      >
                        {{ item.hint || item.value }}
                        <span v-show="item.extraMfCode" class="mfCode">
                          {{ item.extraMfCode }}
                        </span>
                      </v-list-item-content>

                      <!-- numeric type -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType === 'NUMERIC'"
                      >
                        {{ getNumericConv(item.value, manufacturerData) }}
                        <template v-if="item.isDividedByTwo">
                          {{
                            getNumericConv(item.value, manufacturerData)
                              | dividedByTwo
                          }}
                        </template>
                      </v-list-item-content>

                      <!-- all other fields -->
                      <v-list-item-content
                        class="field-value"
                        v-else
                        v-html="item.value"
                      ></v-list-item-content>
                    </v-list-item>

                    <!-- Text Item -->
                    <v-list-item
                      v-else-if="item.inputType === 'TEXT'"
                      class="flex-column text-area-item field"
                    >
                      <v-list-item-content class="align-self-start">
                        <div>
                          <span
                            class="field-name d-inline"
                            :class="{
                              'mfCode-margin': item.value && item.mfCode,
                            }"
                          >
                            {{ item.name }}
                          </span>

                          <span
                            v-if="item.mfCode"
                            class="mfCode d-inline-block"
                          >
                            {{ item.mfCode }}
                          </span>
                        </div>
                      </v-list-item-content>

                      <v-list-item-content
                        class="field-value align-self-start pt-0 text-area-content"
                        v-html="item.value"
                        v-if="item.value"
                      ></v-list-item-content>
                    </v-list-item>

                    <!-- Section Header Item -->
                    <v-list-item
                      v-else-if="item.inputType === 'SECTION'"
                      class="header"
                    >
                      <v-list-item-content
                        class="field-name align-self-start section-header"
                      >
                        <div class="d-flex flex-column">
                          <div>{{ item.name }}</div>
                          <div v-show="item.mfCode" class="mfCode black--text">
                            {{ item.mfCode }}
                          </div>
                        </div>
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list>
              </v-col>
            </v-row>
          </div>
        </v-col>

        <!-- COMPOSITE Measurements -->

        <v-col class="col-12 col-sm-5 col-md-5">
          <div v-for="(garmentType, i) in parentArray.measurement" :key="i">
            <v-row>
              <v-col class="col-12 col-sm-12 col-md-12">
                <v-card-title class="pa-0">
                  {{ garmentType.gType }} Measurements

                  <v-divider class="ml-3 grey"></v-divider>
                </v-card-title>
              </v-col>
              <v-col
                v-if="isCustomProfile(garmentType.id)"
                class="col-12 col-sm-12 col-md-12 my-1 bg-custom-profile"
              >
                <div>
                  <v-icon left size="16" style="margin-top: 2px">
                    mdi-hazard-lights
                  </v-icon>
                  Highlighted measurements on this garment are different than
                  the customer's default set of measurements
                </div>
              </v-col>

              <!-- Height and Weight -->

              <template v-if="indx < 1 && showHeightWeightField">
                <v-col class="col-12 col-sm-12 col-md-12 pb-0">
                  <v-row>
                    <v-col
                      class="col-12 col-sm-3 col-md-3 py-0"
                      v-for="(i, index) in bookend_measurement_top"
                      v-show="checkShowField(i)"
                      :key="index"
                    >
                      <v-list class="py-0 measurements-list">
                        <v-list-item
                          :style="hasTopFields ? 'border-bottom: none' : ''"
                        >
                          <!--Field Name-->

                          <v-list-item-content class="field-name">
                            {{ i.name }}
                          </v-list-item-content>

                          <!--Field Value-->
                          <v-list-item-content
                            v-if="i.name === 'Height'"
                            class="field-value"
                          >
                            {{ i | heightField }}
                          </v-list-item-content>
                          <v-list-item-content
                            v-else-if="i.name === 'Weight'"
                            class="field-value"
                          >
                            {{ i | weightField }}
                          </v-list-item-content>
                          <v-list-item-content v-else class="field-value">
                            {{ i.value }}
                          </v-list-item-content>
                        </v-list-item>
                      </v-list>
                    </v-col>
                  </v-row>
                </v-col>
              </template>
              <!-- END Height and Weight -->

              <v-col
                class="col-12 col-sm-6 col-md-6"
                v-for="(cf, key) in garmentType.childField"
                :key="key"
              >
                <!-- Measurements List Composite-Garment -->

                <v-list class="py-0 measurements-list">
                  <div
                    :class="[
                      item.isTopField
                        ? item.topIndex === 'start'
                          ? 'start-top-field'
                          : item.topIndex === 'end'
                          ? 'end-top-field'
                          : item.topIndex === 'one'
                          ? 'one-top-field'
                          : item.topIndex === 'middle'
                          ? 'middle-top-field'
                          : ''
                        : '',
                      isDifferentFromDefault(item) ? 'bg-custom-profile' : '',
                    ]"
                    v-for="(item, index) in cf"
                    :key="index"
                  >
                    <!-- Non-Text Area-Item -->
                    <v-list-item
                      v-if="
                        item.inputType !== 'TEXT' &&
                        item.inputType !== 'SECTION' &&
                        item.inputType !== 'TRY_ON_SIZE'
                      "
                    >
                      <!--Field Name-->
                      <v-list-item-content
                        class="align-content-center field-name"
                      >
                        <v-icon
                          style="flex: unset; margin-top: 2px"
                          class="mr-1"
                          v-if="isDifferentFromDefault(item)"
                          size="16"
                        >
                          mdi-hazard-lights
                        </v-icon>
                        <div class="d-flex flex-column">
                          <span
                            class="d-inline"
                            :class="{
                              'mfCode-margin': item.value && item.value.mfCode,
                            }"
                          >
                            {{ item.name }}
                          </span>
                          <span
                            v-show="
                              showMeasurementType &&
                              item.inputType === 'NUMERIC' &&
                              item.measurementType &&
                              item.measurementType !== 'Other' &&
                              item.measurementType !== 'Posture'
                            "
                            class="mfCode text-capitalize"
                          >
                            {{ item.measurementType }}
                          </span>
                          <span
                            v-show="
                              showMeasurementType &&
                              item.inputType === 'NUMERIC_ALLOWANCE'
                            "
                            class="mfCode"
                          >
                            Skin + Allowance
                          </span>
                          <span
                            class="mfCode d-inline-block"
                            v-if="item.name && item.mfCode"
                          >
                            {{ item.mfCode }}
                          </span>
                        </div>
                      </v-list-item-content>

                      <!--Field Value-->
                      <!-- single select -->
                      <v-list-item-content
                        class="field-value"
                        v-if="item.inputType === 'SINGLE_SELECT'"
                      >
                        <template v-if="item.isWriteInContentField">
                          <div class="write-in-value">
                            {{ item.value | selectValue }}:
                          </div>
                          <div
                            v-show="item.value && item.value.mfCode"
                            class="mfCode"
                          >
                            {{ item.value.mfCode }}
                          </div>
                          <div>
                            {{ item.writeInContent }}
                          </div>
                        </template>
                        <div v-else-if="hasLastLockedField(item)">
                          <div
                            class="highlighted-field"
                            :class="{
                              'mfCode-margin': item.value && item.value.mfCode,
                            }"
                          >
                            {{ item.value?.value }}
                          </div>

                          <div
                            v-if="item.value && item.value.mfCode"
                            class="mfCode highlighted-field"
                          >
                            {{ item.value.mfCode }}
                          </div>
                          <br />
                          <div
                            class="locked-field"
                            :class="{
                              'mfCode-margin': item.value && item.value.mfCode,
                            }"
                          >
                            {{ getLastLockedField(item) }}
                          </div>

                          <div
                            v-if="item.value && item.value.mfCode"
                            class="mfCode locked-field"
                          >
                            {{ item.value.mfCode }}
                          </div>
                        </div>
                        <div v-else>
                          <div
                            :class="{
                              'mfCode-margin': item.value && item.value.mfCode,
                            }"
                          >
                            {{ item.value?.value }}
                          </div>
                          <div
                            v-if="item.value && item.value.mfCode"
                            class="mfCode"
                          >
                            {{ item.value.mfCode }}
                          </div>
                        </div>
                      </v-list-item-content>

                      <!-- Trimming Library -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType === 'TRIMMING_LIBRARY'"
                      >
                        <template v-if="item.isWriteInContentField">
                          <div class="write-in-value">
                            {{ item | selectTrimmingValue }}:
                          </div>
                          <div
                            v-show="item.value && item.value.mfCode"
                            class="mfCode"
                          >
                            {{ item.value.mfCode }}
                          </div>
                          <div>
                            {{ item.writeInContent }}
                          </div>
                        </template>
                        <div v-else-if="hasLastLockedField(item)">
                          <div
                            class="highlighted-field"
                            :class="{
                              'mfCode-margin': item.value && item.value.mfCode,
                            }"
                          >
                            {{ getOptionValueFromItem(item) }}
                          </div>

                          <div
                            v-if="item.value && item.value.mfCode"
                            class="mfCode highlighted-field"
                          >
                            {{ item.value.mfCode }}
                          </div>
                          <br />
                          <div
                            class="locked-field"
                            :class="{
                              'mfCode-margin': item.value && item.value.mfCode,
                            }"
                          >
                            {{ getLastLockedField(item) }}
                          </div>

                          <div
                            v-if="item.value && item.value.mfCode"
                            class="mfCode locked-field"
                          >
                            {{ item.value.mfCode }}
                          </div>
                        </div>
                        <div v-else>
                          <div
                            :class="{
                              'mfCode-margin': item.value && item.value.mfCode,
                            }"
                          >
                            {{ getOptionValueFromItem(item) }}
                          </div>
                          <div
                            v-if="item.value && item.value.mfCode"
                            class="mfCode"
                          >
                            {{ item.value.mfCode }}
                          </div>
                        </div>
                      </v-list-item-content>

                      <!-- multi-select -->
                      <v-list-item-content
                        v-else-if="item.inputType === 'MULTI_SELECT'"
                        class="field-value multi-select-content"
                      >
                        <template v-if="hasLastLockedField(item)">
                          <ul class="highlighted-field">
                            <li
                              v-for="(item, index1) in item.value"
                              :key="index1"
                            >
                              <div>
                                <span
                                  class="d-inline"
                                  :class="{
                                    'mr-1': item.value && item.value.mfCode,
                                  }"
                                >
                                  {{ item.value }}
                                </span>

                                <span
                                  v-if="item && item.mfCode"
                                  class="mfCode d-inline-block"
                                >
                                  {{ item.mfCode }}
                                </span>
                              </div>
                            </li>
                          </ul>
                          <ul class="locked-field">
                            <li
                              v-for="(item, index1) in getLastLockedField(
                                item
                              ) || []"
                              :key="index1"
                            >
                              <div>
                                <span
                                  class="d-inline"
                                  :class="{
                                    'mr-1': item.value && item.value.mfCode,
                                  }"
                                >
                                  {{ item | selectValue }}
                                </span>

                                <span class="mfCode d-inline-block">
                                  {{ item | selectMfCode }}
                                </span>
                              </div>
                            </li>
                          </ul>
                        </template>
                        <template v-else>
                          <div v-if="garment.garmentStatus === 'locked'">
                            <ul>
                              <li
                                v-for="(item, index1) in item.value"
                                :key="index1"
                              >
                                <template v-if="item.isWriteInContentField">
                                  <div class="write-in-value">
                                    {{ item.value }}
                                  </div>
                                  <div v-if="item.mfCode" class="mfCode">
                                    {{ item.mfCode }}
                                  </div>
                                  <div>
                                    <span>{{ item.writeInContent }}</span>
                                  </div>
                                </template>
                                <div v-else>
                                  <span
                                    class="d-inline"
                                    :class="{
                                      'mr-1': item.value && item.value.mfCode,
                                    }"
                                  >
                                    {{ item.value }}
                                  </span>

                                  <span
                                    v-if="item && item.mfCode"
                                    class="mfCode d-inline-block"
                                  >
                                    {{ item.mfCode }}
                                  </span>
                                </div>
                              </li>
                            </ul>
                          </div>

                          <div v-else>
                            <ul>
                              <li
                                v-for="(item, index1) in item.selectedItem"
                                :key="index1"
                              >
                                <template v-if="item.isWriteInContentField">
                                  <div class="write-in-value">
                                    {{ item.value }}
                                  </div>
                                  <div v-if="item.mfCode" class="mfCode">
                                    {{ item.mfCode }}
                                  </div>
                                  <div>
                                    {{ item.writeInContent }}
                                  </div>
                                </template>
                                <div v-else>
                                  <span
                                    class="d-inline"
                                    :class="{
                                      'mr-1': item.value && item.value.mfCode,
                                    }"
                                  >
                                    {{ item.value }}
                                  </span>

                                  <span
                                    v-if="item && item.mfCode"
                                    class="mfCode d-inline-block"
                                  >
                                    {{ item.mfCode }}
                                  </span>
                                </div>
                              </li>
                            </ul>
                          </div>
                        </template>
                      </v-list-item-content>

                      <!-- allowance -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType == 'NUMERIC_ALLOWANCE'"
                      >
                        <template v-if="hasLastLockedField(item)">
                          <span
                            class="highlighted-field"
                            v-html="
                              $options.filters.allowance([
                                getNumericAllowanceConv(
                                  item.value,
                                  manufacturerData
                                ),
                                item.isDividedByTwo,
                              ])
                            "
                          ></span>
                          <br />
                          <span
                            class="locked-field"
                            v-html="
                              $options.filters.allowance([
                                getLastLockedField(item),
                                item.isDividedByTwo,
                              ])
                            "
                          ></span>
                        </template>
                        <span
                          v-else
                          v-html="
                            $options.filters.allowance([
                              getNumericAllowanceConv(
                                item.value,
                                manufacturerData
                              ),
                              item.isDividedByTwo,
                            ])
                          "
                        ></span>
                      </v-list-item-content>

                      <!-- try-on adjustment -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType == 'TRY_ON_ADJUSTMENT'"
                      >
                        <template v-if="hasLastLockedField(item)">
                          <span
                            class="highlighted-field"
                            v-html="
                              $options.filters.tryon([
                                getTryonSizeConv(item.value, manufacturerData),
                                item.isDividedByTwo,
                              ])
                            "
                          ></span>
                          <br />
                          <span
                            class="locked-field"
                            v-html="
                              $options.filters.tryon([
                                getLastLockedField(item),
                                item.isDividedByTwo,
                              ])
                            "
                          ></span>
                        </template>
                        <span
                          v-else
                          v-html="
                            $options.filters.tryon([
                              getTryonSizeConv(item.value, manufacturerData),
                              item.isDividedByTwo,
                            ])
                          "
                        ></span>
                      </v-list-item-content>

                      <!-- try-on adjustment -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType == 'ALTERATION_TYPE'"
                      >
                        <template v-if="hasLastLockedField(item)">
                          <span
                            class="highlighted-field"
                            v-html="
                              $options.filters.alteration(
                                getAlterationConv(item.value, manufacturerData)
                              )
                            "
                          ></span>
                          <br />
                          <span
                            class="locked-field"
                            v-html="
                              $options.filters.alteration(
                                getLastLockedField(item)
                              )
                            "
                          ></span>
                        </template>
                        <span
                          v-else
                          v-html="
                            $options.filters.alteration(
                              getAlterationConv(item.value, manufacturerData)
                            )
                          "
                        ></span>
                      </v-list-item-content>

                      <!-- boolean adjustment -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType == 'BOOLEAN'"
                      >
                        <template v-if="hasLastLockedField(item)">
                          <span class="highlighted-field">
                            {{ item.value | boolean }}
                          </span>
                          <br />
                          <span class="locked-field">
                            {{ getLastLockedField(item) }}
                          </span>
                        </template>
                        <template v-else>{{ item.value | boolean }}</template>
                      </v-list-item-content>

                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType == 'FIXED_VALUE'"
                      >
                        {{ item.hint || item.value }}
                        <span v-show="item.extraMfCode" class="mfCode">
                          {{ item.extraMfCode }}
                        </span>
                      </v-list-item-content>

                      <!-- numeric type -->
                      <v-list-item-content
                        class="field-value"
                        v-else-if="item.inputType == 'NUMERIC'"
                      >
                        <template v-if="hasLastLockedField(item)">
                          <span class="highlighted-field">
                            {{ getNumericConv(item.value, manufacturerData) }}
                            <template v-if="item.isDividedByTwo">
                              {{
                                getNumericConv(item.value, manufacturerData)
                                  | dividedByTwo
                              }}
                            </template>
                          </span>
                          <br />
                          <span class="locked-field">
                            {{ getLastLockedField(item) }}
                          </span>
                        </template>
                        <template v-else>
                          {{ getNumericConv(item.value, manufacturerData) }}
                          <template v-if="item.isDividedByTwo">
                            {{
                              getNumericConv(item.value, manufacturerData)
                                | dividedByTwo
                            }}
                          </template>
                        </template>
                      </v-list-item-content>

                      <!-- all other fields -->
                      <v-list-item-content class="field-value" v-else>
                        <template v-if="hasLastLockedField(item)">
                          <span class="highlighted-field">
                            {{ item.value }}
                          </span>
                          <br />
                          <span class="locked-field">
                            {{ getLastLockedField(item) }}
                          </span>
                        </template>
                        <template v-else>{{ item.value }}</template>
                      </v-list-item-content>
                    </v-list-item>

                    <!-- Text Item -->
                    <v-list-item
                      v-else-if="item.inputType === 'TEXT'"
                      class="flex-column text-area-item"
                    >
                      <v-list-item-content class="align-self-start flex-nowrap">
                        <v-icon
                          style="flex: unset; margin-top: 2px"
                          class="mr-1"
                          v-if="isDifferentFromDefault(item)"
                          size="16"
                        >
                          mdi-hazard-lights
                        </v-icon>
                        <div>
                          <span
                            class="field-name d-inline"
                            :class="{
                              'mfCode-margin': item.value && item.mfCode,
                            }"
                          >
                            {{ item.name }}
                          </span>
                          <span
                            v-if="item.mfCode"
                            class="mfCode d-inline-block"
                          >
                            {{ item.mfCode }}
                          </span>
                        </div>
                      </v-list-item-content>
                      <template v-if="hasLastLockedField(item)">
                        <v-list-item-content
                          class="field-value align-self-start pt-0 text-area-content highlighted-field"
                          v-html="item.value"
                        ></v-list-item-content>
                        <v-list-item-content
                          class="field-value align-self-start pt-0 text-area-content locked-field"
                          v-html="getLastLockedField(item)"
                        ></v-list-item-content>
                      </template>
                      <template v-else>
                        <v-list-item-content
                          class="field-value align-self-start pt-0 text-area-content"
                          v-html="item.value"
                        ></v-list-item-content>
                      </template>
                    </v-list-item>
                    <!-- Section Header Item -->
                    <v-list-item
                      v-else-if="item.inputType === 'SECTION'"
                      class="header"
                    >
                      <v-list-item-content
                        class="field-name align-self-start section-header"
                      >
                        <div class="d-flex flex-column">
                          <div>{{ item.name }}</div>
                          <div v-show="item.mfCode" class="mfCode black--text">
                            {{ item.mfCode }}
                          </div>
                        </div>
                      </v-list-item-content>
                    </v-list-item>
                    <!-- Section Header Item -->
                    <v-list-item
                      v-else-if="item.inputType === 'TRY_ON_SIZE'"
                      class="field"
                    >
                      <v-list-item-content
                        class="field-name align-self-start d-inline"
                      >
                        <v-icon
                          style="flex: unset; margin-top: 2px"
                          class="mr-1"
                          v-if="isDifferentFromDefault(item)"
                          size="16"
                        >
                          mdi-hazard-lights
                        </v-icon>
                        <v-icon size="17">mdi-hanger</v-icon>
                        <span>{{ item.name }}</span>
                      </v-list-item-content>
                      <v-list-item-content class="field-value">
                        {{ item.value }}
                      </v-list-item-content>
                    </v-list-item>
                  </div>
                </v-list>
              </v-col>
            </v-row>
          </div>
        </v-col>
      </v-row>

      <!-- PHOTOS -->
      <v-row>
        <!-- Design Photos -->
        <div
          class="print-container w-100"
          v-if="!loading && backBookendDesign.length"
        >
          <v-col
            class="cols-12 col-12 col-md-6 col-sm-6 print-item"
            v-for="(n, index) in backBookendDesign"
            :key="index"
          >
            <div class="photo-container photo-container-full" v-if="n.value">
              <img :src="n.value" class="photo photo-full" />
            </div>
          </v-col>
        </div>
        <!-- Measurement Photos -->
        <div class="print-container w-100" v-if="!$route.query.isOrder">
          <!--  v-if="!loading && bookend_measurement_bottom.length" -->
          <v-col
            class="col-12 col-md-6 col-sm-6 print-item"
            v-for="(n, index) in bookend_measurement_bottom"
            :key="index"
          >
            <div v-if="n.value" class="photo-container photo-container-full">
              <img :src="n.value" class="photo photo-full" />
            </div>
          </v-col>
        </div>
      </v-row>
    </template>
  </v-container>
  <v-container
    style="
      width: 100% !important;
      max-width: none !important;
      padding: 0px !important;
    "
    class="pdfgen"
    v-else-if="$route.query.isMeasurement"
    :id="finishedRendering ? 'pdf-gen-container' : null"
  >
    <div
      class="print-container w-100"
      v-if="!loading && bookend_measurement_bottom.length"
    >
      <v-col
        class="col-12 col-md-6 col-sm-6 print-item"
        v-for="(n, index) in bookend_measurement_bottom"
        :key="index"
      >
        <div v-if="n.value" class="photo-container photo-container-full">
          <img :src="n.value" class="photo photo-full" />
        </div>
      </v-col>
    </div>
  </v-container>
</template>

<script>
  import {
    getParsedJson,
    isNonSelected,
    isNotNullish,
    isGarmentShowBasted,
    parseWriteInContentForMultiSelect,
  } from '@/utils/utils';
  import { filters, trimZero } from '@/utils/filters';
  import {
    checkEmpty,
    getTryonValues,
    getNumericConv,
    getNumericAllowanceConv,
    getTryonSizeConv,
    getAlterationConv,
  } from '@/utils/pdfUtils';
  import { isVisibleField, checkVisibleFields } from '@/utils/logicUtils';
  import { SECOND_FABRIC, THIRD_FABRIC } from '@/utils/utils';
  import mixin from '@/utils/mixin';
  import _ from 'lodash';

  export default {
    components: {},
    mixins: [mixin],
    data() {
      return {
        garment: {},
        customer: {},
        store: {},
        lockedData: [],
        loading: true,
        finishedRendering: false,
        cols: 2,
        mCols: 2,
        fabricRotate: null,
        fabricRotate2: null,
        fabricRotate3: null,
        fabricSourceName: '',
        secondFabricObj: _.cloneDeep(SECOND_FABRIC),
        thirdFabricObj: _.cloneDeep(THIRD_FABRIC),
        lockedFields: [],
        tryonSizeFields: [],
        hasTopFields: null,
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
        isPOEnabled: false,
        manufacturerData: null,
        fabricSources: [],
        customerProfiles: [],
        defaultProfileFields: [],
        forms: [],
        customerMeasurementSections: [],
        trimmingLibraries: [],
      };
    },
    created() {
      this.secondFabricObj.form.splice(4, 1);
      this.thirdFabricObj.form.splice(4, 1);
      this.fetchGarmentCards();
    },
    filters,
    computed: {
      storeLocationName() {
        return this.garment.order && this.garment.order.storeLocation
          ? this.garment.order.storeLocation.location
          : '';
      },
      garmentName() {
        if (
          this.garment &&
          Object.keys(this.garment).length &&
          this.garment.form
        ) {
          if (this.garment.form.compositeGarmentType) {
            return this.garment.form.compositeGarmentType.name;
          } else {
            return this.garment.form.garmentType.name;
          }
        } else if (this.garment.garmentTypeName) {
          return this.garment.garmentTypeName;
        } else {
          return 'EMPTY garmentName';
        }
      },
      manufacturerDisplayName() {
        if (
          this.garment &&
          Object.keys(this.garment).length &&
          this.garment.form
        ) {
          let showName = null;
          if (
            this.garment.form.manufacturer.displayName &&
            this.garment.form.manufacturer.displayName.length
          ) {
            this.garment.form.manufacturer.displayName.forEach((ele) => {
              if (ele.storeId === this.store.id) {
                showName = ele.displayName;
              }
            });
          } else {
            showName = this.garment.form.manufacturer.name;
          }
          if (!showName) {
            showName = this.garment.form.manufacturer.name;
          }
          return showName;
        } else {
          return 'EMPTY manufacturerName';
        }
      },
      bookend_design_top() {
        if (this.lockedData && this.lockedData.length) {
          const allowed = [
            'garment number',
            'priority',
            'expected by',
            'last order',
          ];
          const BDT = this.lockedData.filter((el) => allowed.includes(el.name));
          BDT.forEach((val) => {
            if (val.name === 'priority' && !val.value) {
              val.value = 'Standard';
            } else if (val.name === 'expected by' && val.value) {
              val.value = filters.filteredDate(val.value);
            }
          });
          // Remove duplicates by name, keeping only the one with a value
          const uniqueBDT = BDT.reduce((acc, item) => {
            const existingIndex = acc.findIndex((el) => el.name === item.name);
            if (existingIndex === -1) {
              acc.push(item);
            } else if (item.value && !acc[existingIndex].value) {
              acc[existingIndex] = item;
            }
            return acc;
          }, []);
          return uniqueBDT;
        } else {
          return [];
        }
      },
      fabricImage() {
        if (this.lockedData && this.lockedData.length) {
          const BDT = this.lockedData.filter(
            (el) => el.name === 'fabric image'
          );
          //update fabric image
          if (BDT[0] && BDT[0].value) {
            BDT[0].value = this.UpdateFabricURL(BDT[0].value);
          }
          return BDT[0] ? BDT[0].value : '';
        } else {
          return '';
        }
      },
      bookend_design_top_garment_details() {
        if (this.lockedData && this.lockedData.length) {
          const allowed = [
            'garment number',
            'priority',
            'expected by',
            'fabric image',
            'last order',
          ];
          const BDT = this.lockedData.filter(
            (el) =>
              !allowed.includes(el.name) && el.type === 'BOOKEND_DESIGN_TOP'
          );
          let newData = _.cloneDeep(BDT);
          if (this.isPOEnabled) {
            const item = newData.find((el) => el.name === 'fabric length');
            if (
              item &&
              !this.fabric.isStockFabric &&
              this.fabric.fabric_unit != this.fabric.fabric_target_unit
            ) {
              if (!this.fabric.fabric_unit) {
                item.value = item.value * 0.9144;
              } else {
                item.value = item.value * 1.09361;
              }
            }
            if (item) {
              item.value = +item.value;
              if (isNaN(item.value)) {
                item.value = 0;
              }
              if (this.fabric.isStockFabric) {
                if (this.fabric.fabric_unit) {
                  item.value = `${trimZero(item.value.toFixed(1))} m`;
                } else {
                  item.value = `${trimZero(item.value.toFixed(3))} y`;
                }
              } else {
                if (this.fabric.fabric_target_unit) {
                  item.value = `${trimZero(item.value.toFixed(1))} m`;
                } else {
                  item.value = `${trimZero(item.value.toFixed(3))} y`;
                }
              }
            }
          }
          // in case of manufacturer supplier only
          // if (this.garment.option == 1) {
          //   const sourceField = newData.find(
          //     (el) =>
          //       el.type === "BOOKEND_DESIGN_TOP" &&
          //       el.name == "source" &&
          //       el.header.includes("fabric")
          //   );
          //   if (sourceField) {
          //     sourceField.value = "Manufacturer";
          //   }
          // }
          if (
            !this.garment.hasCMTFabrics &&
            !this.garment.hasManufacturerOrderedFabrics &&
            !this.garment.hasManufacturerFabrics
          ) {
            newData = newData.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'source' &&
                el.header.includes('fabric')
              );
            });
          }
          // check if in-stock fabric
          const sourceField = newData.find(
            (el) =>
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'source' &&
              el.header.includes('fabric')
          );
          if (
            sourceField &&
            (sourceField.value === 'In-Stock' ||
              sourceField.selectedItem === 'In-Stock') &&
            ((this.garment.isStockFabric && this.garment.fabric_source_id) ||
              (this.garment.isStockFabric2 && this.garment.fabric_source_id2) ||
              (this.garment.isStockFabric3 && this.garment.fabric_source_id3))
          ) {
            sourceField.selectedItem = 'Manufacturer';
            sourceField.value = 'Manufacturer';
          }
          if (!this.hasCollectionField) {
            newData = newData.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'collection' &&
                el.header.includes('fabric')
              );
            });
          }
          if (!this.hasDescriptionField) {
            newData = newData.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'description' &&
                el.header.includes('fabric')
              );
            });
          }
          if (!this.hasCompositionField) {
            newData = newData.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'composition' &&
                el.header.includes('fabric')
              );
            });
          }
          if (!this.hasLengthField || !this.hasLengthField1) {
            newData = newData.filter((el) => {
              return !(
                el.type === 'BOOKEND_DESIGN_TOP' &&
                el.name === 'fabric length' &&
                el.header.includes('fabric')
              );
            });
          } else {
            const fabricLength = newData.filter(
              (el) => el.name === 'fabric length'
            );
            if (fabricLength?.length > 0) {
              fabricLength[0].value = fabricLength[0].value.replace(
                'm',
                ' meters'
              );
              fabricLength[0].value = fabricLength[0].value.replace(
                'y',
                ' yards'
              );
            }
          }
          return newData;
        } else {
          return [];
        }
      },
      designColumns() {
        if (
          this.lockedData &&
          this.lockedData.length &&
          ((this.garment.form && this.garment.form.garmentType) ||
            this.garment.garmentType === 'single')
        ) {
          const UDT = this.lockedData.filter(
            (el) =>
              el.type === 'DESIGN_OPTION' && el.inputType !== 'WRAP_SECTION'
          );
          UDT.forEach((el) => {
            if (el.inputType === 'MULTI_SELECT' && el.value) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              let gtfselArray;
              if (el.value.charAt(0) === '[') {
                gtfselArray = getParsedJson(el.value);
              } else {
                gtfselArray = el.value.split(',');
              }
              const selectedArray = [];
              gtfselArray.forEach((element) => {
                let selectedVal;
                if (typeof element !== 'string') {
                  element = element.value;
                }
                if (element.includes('>')) {
                  selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0] ? selectedVal[0] : '',
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                } else {
                  const option = el.options.find((op) => op.value === element);
                  selectedArray.push({
                    value: element ? element : '',
                    mfCode: '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                }
              });
              if (this.garment.garmentStatus !== 'locked') {
                el.selectedItem = selectedArray;
              } else {
                el.value = selectedArray;
              }
            }
            if (
              el.inputType === 'SINGLE_SELECT' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'SINGLE_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value ? el.value.split('->') : '';
              let obj = {
                value: selectedVal ? selectedVal[0] : '',
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
              el.value = obj;
            }
            if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value ? el.value.split('->') : '';
              let obj = {
                value: selectedVal ? selectedVal[0] : '',
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
              el.value = obj;
            }
          });
          let columns = [];
          let newUDT = [...UDT];
          if (this.store.isLogicField) {
            let fields = [...newUDT];
            for (const field of fields) {
              field.isVisible = true;
            }
            newUDT.forEach((field) => {
              field.isVisible = isVisibleField(
                this.store.isLogicField,
                field,
                newUDT
              );
            });
            checkVisibleFields(fields, true);
            newUDT = newUDT.filter((field) => field.isVisible);
            newUDT = newUDT.filter((field) => {
              if (field.isHideEmpty && checkEmpty(field)) {
                return false;
              }
              return true;
            });
          }
          let mid = Math.ceil(newUDT.length / this.cols);
          for (let col = 0; col < this.cols; col++) {
            columns.push(newUDT.slice(col * mid, col * mid + mid));
          }
          return columns;
        } else {
          return [];
        }
      },
      //computed property to construct new structure UI for composite garments merging 2 computed property
      structureComposite() {
        let compositeParentArray = [];
        if (this.measurementColumnsComposite && this.designColumnsComposite) {
          const measurement = this.measurementColumnsComposite;
          const design = this.designColumnsComposite;
          design.forEach((el, index) => {
            compositeParentArray.push({
              design: [el],
              measurement: [measurement[index]],
            });
          });
        }
        return compositeParentArray;
      },
      designColumnsComposite() {
        if (
          this.lockedData &&
          this.lockedData.length &&
          ((this.garment.form && this.garment.form.compositeGarmentType) ||
            this.garment.garmentType === 'composite')
        ) {
          const UDT = this.lockedData.filter(
            (el) =>
              el.type === 'DESIGN_OPTION' && el.inputType !== 'WRAP_SECTION'
          );
          UDT.forEach((el) => {
            if (
              el.inputType === 'MULTI_SELECT' &&
              el.value &&
              this.garment.garmentStatus !== 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              const arrayValue = el.value.split(',');
              const selectedArray = [];
              if (arrayValue && arrayValue.length) {
                for (const element of arrayValue) {
                  const selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0],
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                }
                el.selectedItem = selectedArray;
              }
              el.value = arrayValue;
              // el.selectedItem = arrayValue;
            } else if (
              el.inputType === 'MULTI_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              let gtfselArray;
              if (el.value.charAt(0) === '[') {
                gtfselArray = getParsedJson(el.value);
              } else {
                gtfselArray = el.value.split(',');
              }
              const selectedArray = [];
              gtfselArray.forEach((element) => {
                let selectedVal;
                if (typeof element !== 'string') {
                  element = element.value;
                }
                if (element.includes('>')) {
                  selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0] ? selectedVal[0] : '',
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                } else {
                  const option = el.options.find((op) => op.value === element);
                  selectedArray.push({
                    value: element ? element : '',
                    mfCode: '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                }
              });
              el.value = selectedArray;
            }
            if (
              el.inputType === 'SINGLE_SELECT' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'SINGLE_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value.split('->');
              let obj = {
                value: selectedVal ? selectedVal[0] : '',
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
              el.value = obj;
            }
            if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value.split('->');
              let obj = {
                value: selectedVal ? selectedVal[0] : '',
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
              el.value = obj;
            }
          });
          let garmentType = [];
          if (this.garment.form) {
            this.garment.form.compositeGarmentType.garmentTypeData.forEach(
              (el) => {
                garmentType.push({ gType: el.name });
              }
            );
          } else {
            UDT.forEach((el) => {
              const found = garmentType.filter(
                (f) => f.gType === el.parentGarmentType.name
              );
              if (found && !found.length) {
                garmentType.push({ gType: el.parentGarmentType.name });
              }
            });
          }
          garmentType.forEach((ele) => {
            ele['childField'] = [];
            UDT.forEach((el) => {
              if (el.parentGarmentType?.name === ele.gType) {
                ele.childField.push(el);
              }
            });
          });
          garmentType.forEach((el) => {
            let columns = [];
            if (this.store.isLogicField) {
              let fields = [...el.childField];
              for (const field of fields) {
                field.isVisible = true;
              }
              fields.forEach((field) => {
                field.isVisible = isVisibleField(
                  this.store.isLogicField,
                  field,
                  el.childField
                );
              });
              checkVisibleFields(fields, true);
              el.childField = el.childField.filter((field) => field.isVisible);
              el.childField = el.childField.filter((field) => {
                if (field.isHideEmpty && checkEmpty(field)) {
                  return false;
                }
                return true;
              });
            }
            // const fields = el.childField.filter((field) =>
            //   isVisibleField(this.store.isLogicField, field, el.childField)
            // );
            let mid = Math.ceil(el.childField.length / this.cols);
            for (let col = 0; col < this.cols; col++) {
              columns.push(el.childField.slice(col * mid, col * mid + mid));
            }
            el.childField = columns;
          });
          return garmentType;
        } else {
          return [];
        }
      },
      backBookendDesign() {
        if (this.lockedData && this.lockedData.length) {
          const BDB = this.lockedData.filter(
            (el) => el.type === 'BOOKEND_DESIGN_BOTTOM' && el.value
          );
          return BDB;
        } else {
          return [];
        }
      },
      bookend_measurement_top() {
        if (this.lockedData && this.lockedData.length) {
          const allowed = ['Height', 'Weight'];
          var BMT = this.lockedData.filter((el) => allowed.includes(el.name));
          BMT.forEach((item) => {
            item.manufacturerData = this.manufacturerData;
            item.isShowConversions = true;
          });
          return BMT;
        } else {
          return [];
        }
      },
      measurementColumns() {
        if (this.lockedData && this.lockedData.length) {
          const allowed = ['Height', 'Weight'];
          const UMT = this.lockedData.filter(
            (el) =>
              el.type === 'MEASUREMENT' &&
              !allowed.includes(el.name) &&
              el.inputType !== 'IMAGE'
          );
          if (
            this.tryonSizeFields.length &&
            this.garment.garmentStatus !== 'locked'
          ) {
            const tryonSizeField = this.tryonSizeFields[0];
            UMT.unshift({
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
              value: `${tryonSizeField.size} ${tryonSizeField.length}`,
              sortOrder: 0,
              store: null,
              tid: 0,
              toShow: true,
              type: 'MEASUREMENT',
            });
          }
          UMT.forEach((el) => {
            // in case of locked garment
            if (el.field) {
              el.sectionId = el.field.sectionId;
            }
            if (
              el.inputType === 'MULTI_SELECT' &&
              el.value &&
              this.garment.garmentStatus !== 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              const arrayValue = el.value.split(',');
              const selectedArray = [];
              if (arrayValue && arrayValue.length) {
                for (const element of arrayValue) {
                  const selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0],
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                }
                el.selectedItem = selectedArray;
              }
              el.value = arrayValue;
            } else if (
              el.inputType === 'MULTI_SELECT' &&
              typeof el.value == 'string' &&
              this.garment.garmentStatus === 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              el.value = getParsedJson(el.value) || [];
              const selectedArray = [];
              el.value.forEach((element) => {
                if (isNotNullish(element) && typeof element === 'object') {
                  selectedArray.push(element);
                  return;
                }
                const selectedVal = (element || '').split('->');
                const option = el.options.find(
                  (op) => op.value === selectedVal[0]
                );
                selectedArray.push({
                  value: selectedVal ? selectedVal[0] : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                  isWriteInContentField:
                    option && option.itemType === 'WRITE_IN',
                  writeInContent: option ? option.writeInContent : '',
                });
              });
              el.value = selectedArray;
            }
            const typeOF = typeof el.value;
            if (
              el.inputType === 'SINGLE_SELECT' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              const letterNumber = /^[0-9]+$/;
              const hasOptionValue = el.options.find(
                (el) => el.value === selectedVal[0]
              );
              if (
                !hasOptionValue &&
                (selectedVal[0] || '').match(letterNumber)
              ) {
                el.value = {
                  value: selectedVal[0]
                    ? el.options[selectedVal[0]]
                      ? el.options[selectedVal[0]].value
                      : ''
                    : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              } else {
                el.value = {
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              }
            } else if (
              el.inputType === 'SINGLE_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked' &&
              typeOF !== 'object'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value ? el.value.split('->') : '';
              const letterNumber = /^[0-9]+$/;
              const hasOptionValue =
                el.field &&
                el.field.options.find((el) => el.value === selectedVal[0]);
              if (
                !hasOptionValue &&
                (selectedVal[0] || '').match(letterNumber)
              ) {
                el.value = {
                  value: selectedVal[0]
                    ? el.field.options[selectedVal[0]]
                      ? el.field.options[selectedVal[0]].value
                      : ''
                    : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              } else {
                el.value = {
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              }
            }
            if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              el.value &&
              this.garment.garmentStatus === 'locked' &&
              typeOF !== 'object'
            ) {
              const selectedVal = el.value ? el.value.split('->') : '';
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            }
          });
          let columns = [];
          const newUMT = this.checkTopFields(UMT);
          let mid = Math.ceil(newUMT.length / this.mCols);
          for (let col = 0; col < this.mCols; col++) {
            columns.push(newUMT.slice(col * mid, col * mid + mid));
          }
          return columns;
        } else {
          return [];
        }
      },
      measurementColumnsComposite() {
        if (
          this.lockedData &&
          this.lockedData.length &&
          ((this.garment.form && this.garment.form.compositeGarmentType) ||
            this.garment.garmentType === 'composite')
        ) {
          const allowed = ['Height', 'Weight'];
          const UMT = this.lockedData.filter(
            (el) =>
              el.type === 'MEASUREMENT' &&
              !allowed.includes(el.name) &&
              el.inputType !== 'IMAGE'
          );
          UMT.forEach((el) => {
            // in case of locked garment
            if (el.field) {
              el.sectionId = el.field.sectionId;
            }
            if (
              el.inputType === 'MULTI_SELECT' &&
              el.value &&
              this.garment.garmentStatus !== 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              const arrayValue = el.value.split(',');
              const selectedArray = [];
              if (arrayValue && arrayValue.length) {
                for (const element of arrayValue) {
                  const selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0],
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                }
                el.selectedItem = selectedArray;
              }
              el.value = arrayValue;
            } else if (
              el.inputType === 'MULTI_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked'
            ) {
              el.options = el.options || (el.field && el.field.options);
              parseWriteInContentForMultiSelect(el, el);
              if (el.value.charAt(0) === '[') {
                el.value = getParsedJson(el.value);
                const selectedArray = [];
                el.value.forEach((element) => {
                  const selectedVal = element.split('->');
                  const option = el.options.find(
                    (op) => op.value === selectedVal[0]
                  );
                  selectedArray.push({
                    value: selectedVal[0],
                    mfCode: selectedVal[1] ? selectedVal[1] : '',
                    isWriteInContentField:
                      option && option.itemType === 'WRITE_IN',
                    writeInContent: option ? option.writeInContent : '',
                  });
                });
                el.value = selectedArray;
              } else {
                const arrayValue = el.value.split(',');
                const selectedArray = [];
                if (arrayValue && arrayValue.length) {
                  for (const element of arrayValue) {
                    const selectedVal = element.split('->');
                    const option = el.options.find(
                      (op) => op.value === selectedVal[0]
                    );
                    selectedArray.push({
                      value: selectedVal[0],
                      mfCode: selectedVal[1] ? selectedVal[1] : '',
                      isWriteInContentField:
                        option && option.itemType === 'WRITE_IN',
                      writeInContent: option ? option.writeInContent : '',
                    });
                  }
                  el.value = selectedArray;
                }
              }
            }
            const typeOF = typeof el.value;
            if (
              el.inputType === 'SINGLE_SELECT' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value.split('->');
              const letterNumber = /^[0-9]+$/;
              const hasOptionValue = el.options.find(
                (el) => el.value === selectedVal[0]
              );
              if (
                !hasOptionValue &&
                (selectedVal[0] || '').match(letterNumber)
              ) {
                el.value = {
                  value: selectedVal[0]
                    ? el.options[selectedVal[0]]
                      ? el.options[selectedVal[0]].value
                      : ''
                    : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              } else {
                el.value = {
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              }
            } else if (
              el.inputType === 'SINGLE_SELECT' &&
              el.value &&
              this.garment.garmentStatus === 'locked' &&
              typeOF !== 'object'
            ) {
              // el.value = getParsedJson(el.value);
              const selectedVal = el.value ? el.value.split('->') : '';
              const letterNumber = /^[0-9]+$/;
              const hasOptionValue =
                el.field &&
                el.field.options.find((el) => el.value === selectedVal[0]);
              if (
                !hasOptionValue &&
                (selectedVal[0] || '').match(letterNumber)
              ) {
                el.value = {
                  value: selectedVal[0]
                    ? el.field.options[selectedVal[0]]
                      ? el.field.options[selectedVal[0]].value
                      : ''
                    : '',
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              } else {
                el.value = {
                  value: selectedVal[0],
                  mfCode: selectedVal[1] ? selectedVal[1] : '',
                };
              }
            }
            if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              this.garment.garmentStatus !== 'locked'
            ) {
              const selectedVal = el.value ? el.value.split('->') : '';
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            } else if (
              el.inputType === 'TRIMMING_LIBRARY' &&
              el.value &&
              this.garment.garmentStatus === 'locked' &&
              typeOF !== 'object'
            ) {
              const selectedVal = el.value ? el.value.split('->') : '';
              el.value = {
                value: selectedVal[0],
                mfCode: selectedVal[1] ? selectedVal[1] : '',
              };
            }
          });
          let garmentType = [];
          if (this.garment.form) {
            this.garment.form.compositeGarmentType.garmentTypeData.forEach(
              (el) => {
                garmentType.push({
                  id: el.id,
                  gType: el.name,
                });
              }
            );
          } else {
            UMT.forEach((el) => {
              const found = garmentType.filter(
                (f) =>
                  el.parentGarmentType && f.gType === el.parentGarmentType?.name
              );
              if (found && !found.length && el.parentGarmentType) {
                garmentType.push({
                  id: el.parentGarmentType.id,
                  gType: el.parentGarmentType.name,
                });
              }
            });
          }
          garmentType.forEach((ele, index) => {
            ele['childField'] = [];

            if (this.tryonSizeFields.length) {
              const tryonSizeField = this.tryonSizeFields.find(
                (el) => el.garmentTypeId == ele.id
              );
              if (tryonSizeField && this.garment.garmentStatus !== 'locked') {
                UMT.unshift({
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
                  parentGarmentType: {
                    ...ele,
                    name: ele.gType,
                  },
                  parentManufacturer: {},
                  required: false,
                  selectStatus: true,
                  value: `${tryonSizeField.size} ${tryonSizeField.length}`,
                  sortOrder: 0,
                  store: null,
                  tid: 0,
                  toShow: true,
                  type: 'MEASUREMENT',
                });
              }
            }
            UMT.forEach((el) => {
              if (
                (el.parentGarmentType &&
                  el.parentGarmentType?.name === ele.gType) ||
                (!el.parentGarmentType && !index)
              ) {
                ele.childField.push(el);
              }
            });
          });
          garmentType.forEach((el) => {
            let columns = [];
            el.childField = this.checkTopFields(el.childField, true, el.id);
            let mid = Math.ceil(el.childField.length / this.cols);
            for (let col = 0; col < this.cols; col++) {
              columns.push(el.childField.slice(col * mid, col * mid + mid));
            }
            el.childField = columns;
          });
          return garmentType;
        } else {
          return [];
        }
      },
      bookend_measurement_bottom() {
        if (this.lockedData && this.lockedData.length) {
          const BMB = this.lockedData.filter(
            (el) =>
              el.type === 'MEASUREMENT' && el.inputType === 'IMAGE' && el.value
          );
          return BMB;
        } else {
          return [];
        }
      },
      hasSaleType() {
        return (
          this.garment.form.manufacturer.name ===
            'Rochester Tailored Clothing' ||
          this.garment.form.manufacturer.name ===
            'Rochester Tailored Clothing (Preloaded)'
        );
      },
      tryonFittingName() {
        const tryonFittingType = this.garment.tryonFittingType;
        let str = 'Try-On';
        if (tryonFittingType === 'rag') str = 'Rag';
        else if (tryonFittingType === 'basted') str = 'Basted';
        return `${str} Fitting`;
      },
      tryonFittingLabel() {
        if (this.garment.isTryonFitting) {
          const tryonFittingType = this.garment.tryonFittingType;
          let str = 'Try-On';
          switch (tryonFittingType) {
            case 'rag':
              str = 'Rag';
              break;
            case 'basted':
              str = 'Basted';
              break;
          }
          return `${str} Fitting Requested`;
        } else {
          return 'No';
        }
      },
      filteredDesignTopItems() {
        if (!this.garment) {
          return [];
        }
        let items = [...this.bookend_design_top];
        items = items.filter((el) => el.name !== 'expected by');
        if (isGarmentShowBasted(this.garment)) {
          items.push({
            name: this.tryonFittingName,
            value: this.tryonFittingLabel,
          });
        }
        if (!this.hasSaleType) {
          return items;
        }
        items.push({
          name: 'Sale Type',
          value: this.garment.order.saleType,
        });
        return items;
      },
      isDisplayPostureField() {
        if (!this.garment) {
          return true;
        }
        if (this.garment.form.compositeGarmentType) {
          return true;
        }
        if (this.garment.garmentStatus === 'locked') {
          return this.garment.isDisplayPostureField;
        } else {
          return this.garment.form.isDisplayPostureField;
        }
      },
      hasCollectionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabCollection;
      },
      hasDescriptionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabDesc;
      },
      hasCompositionField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return false;
        }
        return fabricFieldOption && fabricFieldOption.fabComposition;
      },
      hasLengthField() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) {
          return true;
        }
        return fabricFieldOption && fabricFieldOption.fabLength;
      },
      secondFabricFields() {
        let items = [...this.secondFabricObj.form];
        if (!this.hasCollectionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'collection' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasDescriptionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'description' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasCompositionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'composition' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasLengthField || !this.hasLengthField2) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'fabric length' &&
              el.header.includes('fabric')
            );
          });
        } else {
          const fabricLength = items.filter(
            (el) => el.name === 'fabric length'
          );
          if (fabricLength?.length > 0) {
            fabricLength[0].value = fabricLength[0].value.replace(
              'm',
              ' meters'
            );
            fabricLength[0].value = fabricLength[0].value.replace(
              'y',
              ' yards'
            );
          }
        }
        return items;
      },
      thirdFabricFields() {
        let items = [...this.thirdFabricObj.form];
        if (!this.hasCollectionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'collection' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasDescriptionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'description' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasCompositionField) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'composition' &&
              el.header.includes('fabric')
            );
          });
        }
        if (!this.hasLengthField || !this.hasLengthField3) {
          items = items.filter((el) => {
            return !(
              el.type === 'BOOKEND_DESIGN_TOP' &&
              el.name === 'fabric length' &&
              el.header.includes('fabric')
            );
          });
        } else {
          const fabricLength = items.filter(
            (el) => el.name === 'fabric length'
          );
          if (fabricLength?.length > 0) {
            fabricLength[0].value = fabricLength[0].value.replace(
              'm',
              ' meters'
            );
            fabricLength[0].value = fabricLength[0].value.replace(
              'y',
              ' yards'
            );
          }
        }
        return items;
      },
      hasLengthField1() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric.fabric_source) {
          return false;
        }
        const fs = this.fabricSources.find(
          (el) => el.id === this.fabric.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !this.fabric.isStockFabric;
        }
        return true;
      },
      hasLengthField2() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric2.fabric_source) {
          return false;
        }
        const fs = this.fabricSources.find(
          (el) => el.id === this.fabric2.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !this.fabric2.isStockFabric;
        }
        return true;
      },
      hasLengthField3() {
        const fabricFieldOption = this.garment.fabricFieldOption;
        if (!fabricFieldOption) return true;
        if (!this.hasLengthField || !this.fabric3.fabric_source) {
          return false;
        }
        const fs = this.fabricSources.find(
          (el) => el.id === this.fabric3.fabric_source
        );
        if (!fs) {
          return false;
        }
        if (fabricFieldOption.fabLengthDisplayType === 0) {
          return !this.fabric3.isStockFabric;
        }
        return true;
      },
      showHeight() {
        return this.garment.showHeight;
      },
      showWeight() {
        return this.garment.showWeight;
      },
      showMeasurementType() {
        return (
          this.garment.showMeasurementType || this.garment.showMeasurementType1
        );
      },
      showHeightWeightField() {
        return this.showHeight || this.showWeight;
      },
      // active section id for single garments
      activeSectionId() {
        if (
          !this.garment ||
          !this.garment.form ||
          !this.garment.form.garmentType
        ) {
          return null;
        }

        return this.getActiveSectionId(this.garment.form.garmentType.id);
      },
    },
    methods: {
      getNumericConv,
      getNumericAllowanceConv,
      getTryonSizeConv,
      getAlterationConv,
      checkShowField(item) {
        if (item.name === 'Height') {
          return this.showHeight;
        } else if (item.name === 'Weight') {
          return this.showWeight;
        } else {
          return true;
        }
      },
      isCustomProfile(garmentTypeId) {
        return (
          this.store.isMeasurementProfileEnabled &&
          this.garment.isUseFitProfiles &&
          this.customerProfiles.some(
            (el) => el.parentGarmentType.id === garmentTypeId
          )
        );
      },
      getOptionValueFromItem(item) {
        if (!item || !item.value || !item.value.value) {
          return '';
        }
        const id = parseInt(item.value.value, 10); // Convert string ID to number
        let matchedOption;
        if (item.field) {
          matchedOption = item.field.libraryOptions.find(
            (option) => option.id == id
          );
        } else {
          matchedOption = item.libraryOptions.find((option) => option.id == id);
        }
        return matchedOption ? matchedOption.value : '';
      },
      isDifferentFromDefault(item) {
        if (
          item.parentGarmentType &&
          !this.isCustomProfile(item.parentGarmentType.id)
        ) {
          return false;
        }
        if (this.garment.garmentStatus === 'locked') {
          if (item.isTopField) {
            return false;
          }
          const el = this.defaultProfileFields.find(
            (el) => el.field.id === item.fieldId
          );
          if (!el) {
            return false;
          }

          if (item.inputType === 'MULTI_SELECT') {
            if (el.selected.length === 0 && item.value.length === 0) {
              return false;
            } else if (item.value.length === 0 || el.selected.length === 0) {
              return true;
            } else if (item.value.length !== el.selected.length) {
              return true;
            }
            const arr = el.selected.slice();
            arr.sort();
            for (let i = 0; i < arr.length; i++) {
              const selectedValue = this.getLockedMultiValueFromItem(
                el,
                arr[i]
              );
              if (
                !item.value.some((itemVal) => itemVal.value == selectedValue)
              ) {
                return true;
              }
            }
            return false;
          } else if (item.inputType === 'SINGLE_SELECT') {
            if (isNonSelected(el.selected) && isNonSelected(item.value.value)) {
              return false;
            } else if (isNonSelected(el.selected)) {
              return true;
            }
            return this.getSingleValueFromItem(el) !== item.value.value;
          } else if (item.inputType === 'TRIMMING_LIBRARY') {
            if (isNonSelected(el.selected) && isNonSelected(item.value.value)) {
              return false;
            } else if (isNonSelected(el.selected)) {
              return true;
            }
            return this.getSingleValueFromItem(el) !== item.value.value;
          } else {
            return el.selected !== item.value;
          }
        } else {
          if (item.isTopField) {
            return false;
          }
          const el = this.defaultProfileFields.find(
            (el) => el.field.id === item.id
          );
          if (!el || item.gtfsId === el.gtfs.id) {
            return false;
          }
          if (item.inputType === 'MULTI_SELECT') {
            if (el.selected.length === 0 && !item.value) {
              return false;
            } else if (!item.value || el.selected.length === 0) {
              return true;
            }
            const arr = el.selected.slice();
            arr.sort();
            for (let i = 0; i < arr.length; i++) {
              const selectedValue = this.getLockedMultiValueFromItem(
                el,
                arr[i]
              );
              if (
                !item.value.some((itemVal) => itemVal.value == selectedValue)
              ) {
                return true;
              }
            }
            return false;
          } else if (item.inputType === 'SINGLE_SELECT') {
            const optionValue = this.getSingleValueFromItem(
              item.options,
              el.selected
            );
            if (!optionValue && isNonSelected(item.value.value)) {
              return false;
            }
            return !optionValue || optionValue !== item.value.value;
          } else if (item.inputType === 'TRIMMING_LIBRARY') {
            const optionValue = this.getSingleValueFromItem(
              item.libraryOptions,
              el.selected
            );
            if (!optionValue && isNonSelected(item.value.value)) {
              return false;
            }
            return !optionValue || optionValue !== item.value.value;
          } else {
            return el.selected !== item.value;
          }
        }
      },
      expandTrimmingLibraries(options, libraries) {
        const expanded = [];

        const sortedInputOptions = [...options].sort(
          (a, b) => a.displayOrder - b.displayOrder
        );

        for (const opt of sortedInputOptions) {
          if (opt.itemType === 'TRIMMING_LIBRARY') {
            const library = libraries.find((l) => l.id === opt.appendLibraryId);
            if (!library || !Array.isArray(library.options)) continue;

            const sortedLibOptions = [...library.options].sort(
              (a, b) => a.displayOrder - b.displayOrder
            );

            for (const libOpt of sortedLibOptions) {
              expanded.push({
                ...libOpt,
              });
            }
            continue;
          }
          expanded.push(opt);
        }

        return expanded.map((item, index) => ({
          ...item,
          displayOrder: index,
        }));
      },
      async getTrimmingLibraries() {
        const vm = this;
        let payload;
        payload = {
          manufacturerId: vm.manufacturerData?.manuId,
        };

        if (vm.store) {
          payload.storeId = vm.store?.id;
        }
        try {
          const resp = await vm.$http.post(`/trimming-library/all`, payload);
          vm.trimmingLibraries = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchGarmentCards() {
        this.fabricRotate = null;
        this.fabricRotate2 = null;
        this.fabricRotate3 = null;
        const vm = this;
        vm.loading = true;
        try {
          const resp = await vm.$http.get(
            `/garment/get-pdf-data?token=${vm.$route.query.token}`
          );
          vm.garment = resp.data.garment;
          vm.customer = resp.data.customer;
          vm.store = resp.data.store;
          vm.lockedData = resp.data.lockedData;
          vm.manufacturerData = resp.data.manufacturerData;
          vm.fabricSources = resp.data.fabricSources;
          vm.customerProfiles = resp.data.customerProfiles;
          await vm.getTrimmingLibraries();
          await vm.fitFabricImage(vm.fabricImage);
          await vm.fitFabricImage2(vm.garment.fabric_image2);
          await vm.fitFabricImage3(vm.garment.fabric_image3);
          vm.lockedData = vm.lockedData.map((field) => {
            if (Array.isArray(field.options)) {
              field.options = vm.expandTrimmingLibraries(
                field.options,
                vm.trimmingLibraries
              );
            }
            return field;
          });
          vm.defaultProfileFields = resp.data.defaultProfileFields.map(
            (item) => {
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
            }
          );
          vm.lockedData.forEach((el) => {
            if (el.field) {
              el['measurementType'] = el.field.measurementType;
              el['logic'] = el.field.logic;
              el['fieldId'] = el.field.id;
              el['locked'] = true;
              if (el.inputType === 'FIXED_VALUE') {
                el['hint'] = el.field.hint;
              }
            }
          });
          vm.fabricSourceName = vm.garment.fabric_source;
          vm.lockedFields = resp.data.lastLockedData;
          vm.tryonSizeFields = resp.data.tryonSizeFields;
          vm.isPOEnabled = vm.store.isPOEnabled;
          vm.forms = resp.data.forms;
          vm.customerMeasurementSections =
            resp.data.customerMeasurementSections;

          vm.secondFabricObj.form[0].value = vm.garment.fabric_source2;
          vm.secondFabricObj.form[1].value = vm.garment.fabric_collection2;
          vm.secondFabricObj.form[2].value = vm.garment.fabric_number2;
          vm.secondFabricObj.form[3].value = vm.garment.fabric_description2;
          vm.secondFabricObj.form[4].value = vm.garment.fabric_composition2;
          vm.secondFabricObj.form[5].value = vm.garment.fabric_length2;
          if (
            vm.garment.hasManufacturerFabrics &&
            !vm.garment.hasManufacturerOrderedFabrics &&
            vm.garment.fabric_source2 === 'In-Stock'
          ) {
            vm.secondFabricObj.form[0].value = 'Manufacturer';
          }

          vm.thirdFabricObj.form[0].value = vm.garment.fabric_source3;
          vm.thirdFabricObj.form[1].value = vm.garment.fabric_collection3;
          vm.thirdFabricObj.form[2].value = vm.garment.fabric_number3;
          vm.thirdFabricObj.form[3].value = vm.garment.fabric_description3;
          vm.thirdFabricObj.form[4].value = vm.garment.fabric_composition3;
          vm.thirdFabricObj.form[5].value = vm.garment.fabric_length3;
          if (
            vm.garment.hasManufacturerFabrics &&
            !vm.garment.hasManufacturerOrderedFabrics &&
            vm.garment.fabric_source3 === 'In-Stock'
          ) {
            vm.thirdFabricObj.form[0].value = 'Manufacturer';
          }

          const { first, second, third } = resp.data;
          if (first) {
            vm.fabric.fabric_source = first.id;
            vm.fabric.fabric_unit = first.fabric_unit;
            vm.fabric.fabric_target_unit = first.fabric_target_unit;
            vm.fabric.isStockFabric = first.isStockFabric;
          } else {
            vm.fabric.fabric_source = 0;
            vm.fabric.isStockFabric = false;
          }

          if (second) {
            vm.fabric2.fabric_source = second.id;
            vm.fabric2.fabric_unit = second.fabric_unit;
            vm.fabric2.fabric_image = second.fabric_image;
            vm.fabric2.fabric_collection = second.fabric_collection;
            vm.fabric2.fabric_number = second.fabric_number;
            vm.fabric2.fabric_composition = second.fabric_composition;
            vm.fabric2.fabric_description = second.fabric_description;
            vm.fabric2.fabric_length = second.fabric_length;
            vm.fabric2.fabric_target_unit = second.fabric_target_unit;
            vm.fabric2.isStockFabric = second.isStockFabric;
            vm.secondFabric = true;
          } else {
            vm.fabric2.fabric_source = 0;
            vm.fabric2.fabric_unit = 0;
            vm.fabric2.fabric_target_unit = 0;
            vm.fabric2.fabric_image = '';
            vm.fabric2.fabric_collection = '';
            vm.fabric2.fabric_number = '';
            vm.fabric2.fabric_description = '';
            vm.fabric2.fabric_composition = '';
            vm.fabric2.fabric_length = '';
            vm.fabric2.isStockFabric = false;
            vm.secondFabric = false;
          }

          if (third) {
            vm.fabric3.fabric_source = third.id;
            vm.fabric3.fabric_unit = third.fabric_unit;
            vm.fabric3.fabric_image = third.fabric_image;
            vm.fabric3.fabric_collection = third.fabric_collection;
            vm.fabric3.fabric_number = third.fabric_number;
            vm.fabric3.fabric_composition = third.fabric_composition;
            vm.fabric3.fabric_description = third.fabric_description;
            vm.fabric3.fabric_length = third.fabric_length;
            vm.fabric3.fabric_target_unit = third.fabric_target_unit;
            vm.fabric3.isStockFabric = third.isStockFabric;
            vm.thirdFabric = true;
          } else {
            vm.fabric3.fabric_source = 0;
            vm.fabric3.fabric_unit = 0;
            vm.fabric3.fabric_target_unit = 0;
            vm.fabric3.fabric_image = '';
            vm.fabric3.fabric_collection = '';
            vm.fabric3.fabric_number = '';
            vm.fabric3.fabric_description = '';
            vm.fabric3.fabric_composition = '';
            vm.fabric3.fabric_length = '';
            vm.fabric3.isStockFabric = false;
            vm.thirdFabric = false;
          }

          // for second fabric
          if (vm.isPOEnabled) {
            const item = vm.secondFabricObj.form.find(
              (el) => el.name === 'fabric length'
            );
            if (
              item &&
              !vm.fabric2.isStockFabric &&
              vm.fabric2.fabric_unit != vm.fabric2.fabric_target_unit
            ) {
              if (!vm.fabric2.fabric_unit) {
                item.value = item.value * 0.9144;
              } else {
                item.value = item.value * 1.09361;
              }
            }
            if (item) {
              item.value = +item.value;
              if (isNaN(item.value)) {
                item.value = 0;
              }
              if (this.fabric2.isStockFabric) {
                if (this.fabric2.fabric_unit) {
                  item.value = `${item.value.toFixed(1)} m`;
                } else {
                  item.value = `${item.value.toFixed(2)} y`;
                }
              } else {
                if (this.fabric2.fabric_target_unit) {
                  item.value = `${item.value.toFixed(1)} m`;
                } else {
                  item.value = `${item.value.toFixed(2)} y`;
                }
              }
            }
          }

          // for third fabric
          if (vm.isPOEnabled) {
            const item = vm.thirdFabricObj.form.find(
              (el) => el.name === 'fabric length'
            );
            if (
              item &&
              !vm.fabric3.isStockFabric &&
              vm.fabric3.fabric_unit != vm.fabric3.fabric_target_unit
            ) {
              if (!vm.fabric3.fabric_unit) {
                item.value = item.value * 0.9144;
              } else {
                item.value = item.value * 1.09361;
              }
            }
            if (item) {
              item.value = +item.value;
              if (isNaN(item.value)) {
                item.value = 0;
              }
              if (vm.fabric3.isStockFabric) {
                if (vm.fabric3.fabric_unit) {
                  item.value = `${item.value.toFixed(1)} m`;
                } else {
                  item.value = `${item.value.toFixed(2)} y`;
                }
              } else {
                if (vm.fabric3.fabric_target_unit) {
                  item.value = `${item.value.toFixed(1)} m`;
                } else {
                  item.value = `${item.value.toFixed(2)} y`;
                }
              }
            }
          }

          if (vm.lockedData && vm.lockedData.length) {
            vm.lockedData.some((data) => {
              if (data.name === 'source') {
                data.value = this.fabricSourceName;
                return true;
              }
              return false;
            });
            const BDB = vm.lockedData.filter(
              (el) => el.type === 'BOOKEND_DESIGN_BOTTOM' && el.value
            );
            if (BDB.length) {
              await Promise.all(
                BDB.map(async (el) => {
                  if (el.value) {
                    el.value = await vm.UpdateURL(el.value);
                    const isDRotate = await vm.fitDesignImage(el.value);
                    // el["isRotate"] = isDRotate;
                    vm.$forceUpdate();
                  }
                })
              );
            }
            const BMB = vm.lockedData.filter(
              (el) =>
                el.type === 'MEASUREMENT' &&
                el.inputType === 'IMAGE' &&
                el.value
            );
            if (BMB.length) {
              await Promise.all(
                BMB.map(async (el) => {
                  if (el.value) {
                    el.value = await vm.UpdateCustomerURL(el.value);
                    const isMRotate = await vm.fitMeasurementImage(el.value);
                    // el["isRotate"] = isMRotate;
                    vm.$forceUpdate();
                  }
                })
              );
            }
          }
        } catch (error) {
          const obj = {
            message: `${error.response?.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.$forceUpdate();
          vm.loading = false;
          vm.$nextTick(() => {
            vm.finishedRendering = true;
          });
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
          let img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject();
          img.src = url;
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
      UpdateURL(url) {
        const dynamicWidth = 'w_500,q_90,f_auto,e_auto_color,e_sharpen/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      UpdateCustomerURL(url) {
        if (!url) {
          return '';
        }

        if (url.indexOf('http://res.cloudinary.com/') == -1) {
          return '';
        }
        const dynamicWidth =
          'w_500,q_50,f_auto,e_auto_color,e_sharpen,e_blur_faces:500/';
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
        const dynamicWidth = 'w_400,f_auto,q_auto:eco/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      hasLastLockedField(field) {
        // if (this.garment.garmentStatus != "locked") {
        //   return false;
        // }
        if (field.type !== 'MEASUREMENT' || !this.garment.showHighlight) {
          return false;
        }
        let lockedFields = this.lockedFields;
        if (this.garment.garmentType === 'composite') {
          let garmentType = field.parentGarmentType
            ? field.parentGarmentType.name
            : '';
          lockedFields = lockedFields.filter(
            (item) =>
              item.parentGarmentType &&
              item.parentGarmentType?.name === garmentType
          );
        }
        if (field.inputType === 'SINGLE_SELECT') {
          if (!field.value) {
            return false;
          }
          return lockedFields.some(
            (lockedField) =>
              lockedField.name === field.name &&
              this.$options.filters.selectValue(lockedField.value) !=
                this.$options.filters.selectValue(field.value)
          );
        }
        if (field.inputType === 'TRIMMING_LIBRARY') {
          if (!field.value) {
            return false;
          }
          return lockedFields.some(
            (lockedField) =>
              lockedField.name === field.name &&
              this.$options.filters.selectTrimmingValue(lockedField) !=
                this.$options.filters.selectTrimmingValue(field)
          );
        }
        if (field.inputType === 'MULTI_SELECT') {
          return lockedFields.some((lockedField) => {
            if (lockedField.name !== field.name) {
              return false;
            }
            let values = getParsedJson(lockedField.value) || [];
            let fieldValues = field.value;
            if (values.length !== fieldValues.length) {
              return true;
            }
            return fieldValues.some(
              (item, index) =>
                this.$options.filters.selectValue(item) !=
                this.$options.filters.selectValue(values[index])
            );
          });
        }

        if (field.inputType === 'TRY_ON_ADJUSTMENT') {
          const newV = getTryonValues(field.value);
          return this.lockedFields.some((lockedField) => {
            if (
              lockedField.name !== field.name ||
              lockedField.inputType !== field.inputType
            ) {
              return false;
            }
            const oldV = getTryonValues(lockedField.value);
            return newV[0] != oldV[0] || newV[1] != oldV[1];
          });
        }
        return lockedFields.some(
          (lockedField) =>
            lockedField.name == field.name && lockedField.value != field.value
        );
      },
      getLastLockedField(field) {
        let curLockedField = this.lockedFields.find(
          (lockedField) => lockedField.name == field.name
        );

        if (!curLockedField) {
          return '';
        }
        if (field.inputType === 'MULTI_SELECT') {
          return getParsedJson(curLockedField.value);
        }
        return curLockedField.value;
      },
      checkTopFields(fields, isComposite = false, garmentTypeId) {
        const nonTopFields = fields.filter((field) => !field.isTopField);
        const topFields = fields.filter((field) => field.isTopField);
        if (this.isDisplayPostureField) {
          if (!this.hasTopFields) {
            if (topFields.length) {
              this.hasTopFields = true;
            } else {
              this.hasTopFields = false;
            }
          }
        } else {
          this.hasTopFields = false;
        }
        if (topFields.length === 1) {
          topFields[0].topIndex = 'one';
        } else {
          topFields.forEach((field, index) => {
            field.topIndex = null;
            if (index === 0) {
              field.topIndex = 'start';
            } else if (index === topFields.length - 1) {
              field.topIndex = 'end';
            } else {
              field.topIndex = 'middle';
            }
          });
        }

        const tryOnSizeFields = nonTopFields.filter(
          (field) => field.inputType === 'TRY_ON_SIZE'
        );
        const mainFields = nonTopFields.filter(
          (el) =>
            (!el.sectionId || this.garment.garmentStatus === 'locked') &&
            el.inputType !== 'TRY_ON_SIZE'
        );
        let sectionFields = [];
        if (!isComposite && this.activeSectionId !== null) {
          sectionFields = nonTopFields.filter(
            (el) => el.sectionId === this.activeSectionId
          );
        } else if (isComposite) {
          const activeSectionId = this.getActiveSectionId(garmentTypeId);

          if (activeSectionId !== null) {
            sectionFields = nonTopFields.filter(
              (el) => el.sectionId === activeSectionId
            );
          }
        }

        let childFields = [];
        if (this.isDisplayPostureField) {
          childFields = [
            ...tryOnSizeFields,
            ...topFields,
            ...sectionFields,
            ...mainFields,
          ];
        } else {
          childFields = [...tryOnSizeFields, ...sectionFields, ...mainFields];
        }
        if (this.store.isLogicField) {
          let fields = [...childFields];
          for (const field of fields) {
            field.isVisible = true;
          }
          fields.forEach((field) => {
            field.isVisible = isVisibleField(
              this.store.isLogicField,
              field,
              childFields
            );
          });
          checkVisibleFields(fields, true);
          childFields = childFields.filter((field) => field.isVisible);
          childFields = childFields.filter((field) => {
            if (field.isHideEmpty && checkEmpty(field)) {
              return false;
            }
            return true;
          });
        }
        return childFields;
        // return [...topFields, ...nonTopFields].filter((field, index, _self) =>
        //   isVisibleField(this.store.isLogicField, field, _self)
        // );
      },
      // active section id for composite garments
      getActiveSectionId(garmentTypeId) {
        if (this.garment.garmentStatus === 'locked') {
          // const measurementSection = this.customerMeasurementSections.find(
          //   (el) => el.gId === garmentTypeId
          // );
          // if (measurementSection) {
          //   return measurementSection.sId;
          // }
          return null;
        }
        const measurementSection = this.customerMeasurementSections.find(
          (el) => el.parentGarmentType.id === garmentTypeId
        );
        if (measurementSection) {
          return measurementSection.sectionId;
        }

        const form = this.forms.find(
          (el) =>
            el.parentGarmentType && el.parentGarmentType.id === garmentTypeId
        );
        if (!form || !form.toggleSection) {
          return null;
        }

        let sections = [];

        try {
          sections = JSON.parse(form.toggleSection);
        } catch (error) {}
        const activeSection = sections.find((el) => el.selected);
        if (activeSection) {
          return activeSection.id;
        }
        return null;
      },
      getLockedSingleValueFromItem(item) {
        if (
          item.selected != 0 &&
          (item.selected === null ||
            item.selected === undefined ||
            item.selected == '' ||
            item.selected == -1)
        ) {
          return null;
        }
        if (item.field.options.length > item.selected) {
          return item.field.options[item.selected].value;
        } else {
          return (
            item.field.options.find((el) => el.id === item.selected)?.value ||
            null
          );
        }
      },
      getSingleValueFromItem(options, selectedValue) {
        if (
          selectedValue != 0 &&
          (selectedValue === null ||
            selectedValue === undefined ||
            selectedValue == '' ||
            selectedValue == -1)
        ) {
          return null;
        }
        if (options.length > selectedValue) {
          return options[selectedValue].value;
        } else {
          return options.find((el) => el.id === selectedValue)?.value || null;
        }
      },
      getLockedMultiValueFromItem(item, selectedValue) {
        if (
          selectedValue === null ||
          selectedValue === undefined ||
          selectedValue == '' ||
          selectedValue == -1
        ) {
          return null;
        }
        if (item.field.options.length > selectedValue) {
          return item.field.options[selectedValue].value;
        } else {
          return (
            item.field.options.find((el) => el.id === selectedValue)?.value ||
            null
          );
        }
      },
    },
  };
</script>

<style lang="scss" scoped src="../scss/pdfgen.scss"></style>
<style scoped lang="scss">
  @import url('https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&display=swap');

  html {
    height: 100% !important;
  }

  body {
    height: auto !important;
    background: white !important;
    color-adjust: exact !important;
    -webkit-print-color-adjust: exact !important;
  }

  .pdfgen * {
    font-family: 'Lato', sans-serif, 'Noto Sans', 'Noto Sans JP', 'Noto Sans SC',
      'Noto Sans TC' !important;
  }

  .v-list::v-deep {
    background: transparent;
  }

  .container:not(.with-help-bar) {
    padding-top: 0 !important;
  }

  .print-container {
    display: table !important;
    background: white !important;
    color-adjust: exact !important;
    -webkit-print-color-adjust: exact !important;
  }

  .print-item {
    display: inline-block !important;
    vertical-align: top;
    page-break-inside: avoid;
    break-inside: avoid;
  }

  .v-list-item {
    break-inside: avoid;
  }
</style>
