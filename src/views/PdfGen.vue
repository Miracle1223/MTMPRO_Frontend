<template>
  <!--CONTAINER -->
  <v-container
    class="pdfgen"
    v-if="!loading"
    :id="finishedRendering ? 'pdf-gen-container' : null"
  >
    <!-- ORDER INFO CARD -->
    <v-card outlined class="mx-5 mb-5 mt-5 pa-3">
      <v-row no-gutters>
        <!-- GARMENT TITLE -->
        <v-col class="col-12 col-md-6 col-sm-6 py-0">
          <v-card-title class="form-heading">
            <span> {{ garmentName }} </span>
          </v-card-title>
          <v-card-subtitle class="mt-n2 text-h5 grey--text">
            <span v-if="!loading && garment && garment.form">
              {{ manufacturerDisplayName }}
            </span>
            <span v-if="!loading && garment && !garment.form">
              {{
                garment.manufacturerDisplayName
                  ? garment.manufacturerDisplayName
                  : garment.manufacturerName
              }}
            </span>
          </v-card-subtitle>
        </v-col>
        <!-- ORDER INFO -->
        <v-col class="col-12 col-md-6 col-sm-6 py-0">
          <v-card-text>
            <v-list class="py-0">
              <!-- Hardcode List Items -->
              <v-list-item class="d-block">
                <div class="d-flex">
                  <v-list-item-content>
                    <v-list-item-title class="field-name"
                      >Store</v-list-item-title
                    >
                  </v-list-item-content>
                  <v-list-item-content class="form-name">
                    <v-list-item-title class="field-value">
                      <span v-if="!loading"> {{ store.name }} </span>
                    </v-list-item-title>
                  </v-list-item-content>
                  <v-list-item-action></v-list-item-action>
                </div>
              </v-list-item>
              <v-list-item class="d-block">
                <div class="d-flex">
                  <v-list-item-content class="field-name">
                    <v-list-item-title>Sales Rep</v-list-item-title>
                  </v-list-item-content>
                  <v-list-item-content class="field-value">
                    <v-list-item-title>
                      <span v-if="!loading">
                        {{ garment.order.storeUserFirstName }}
                        {{ garment.order.storeUserLastName }}
                      </span>
                    </v-list-item-title>
                  </v-list-item-content>
                  <v-list-item-action></v-list-item-action>
                </div>
              </v-list-item>
              <v-list-item class="d-block">
                <div class="d-flex">
                  <v-list-item-content class="field-name">
                    <v-list-item-title>Customer</v-list-item-title>
                  </v-list-item-content>
                  <v-list-item-content class="form-value">
                    <v-list-item-title>
                      <span v-if="!loading">
                        {{ customer.firstName }} {{ customer.lastName }}
                      </span>
                    </v-list-item-title>
                  </v-list-item-content>
                  <v-list-item-action></v-list-item-action>
                </div>
              </v-list-item>

              <!-- Dynamic List Items -->
              <v-list-item
                class="d-block"
                v-for="(bdt, index) in bookend_design_top"
                :key="index"
              >
                <div class="d-flex">
                  <!--Field Name-->
                  <v-list-item-content class="field-name">
                    <v-list-item-title>
                      {{ bdt.name | updateName }}
                    </v-list-item-title>
                  </v-list-item-content>
                  <!--Field Value-->
                  <v-list-item-content class="field-value">
                    <v-list-item-title>
                      {{ bdt.value }}
                    </v-list-item-title>
                  </v-list-item-content>
                  <v-list-item-action> </v-list-item-action>
                </div>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-col>
      </v-row>
    </v-card>

    <!-- DESIGN DETAILS CARD -->
    <v-card flat class="mt-10">
      <v-row no-gutters>
        <v-col class="col-12 col-md-6 col-sm-6">
          <v-card-title class="form-heading">Design Details</v-card-title>

          <!-- FABRIC INFO -->
          <v-card-title class="form-subheading">
            Fabric
          </v-card-title>
          <v-card-text>
            <v-list class="w-100">
              <v-list-item
                class="d-block"
                v-for="(f, index) in bookend_design_top_garment_details"
                :key="index"
              >
                <div class="d-flex">
                  <!--Field Name-->
                  <v-list-item-content class="field-name">
                    <v-list-item-title>
                      {{ f.name }}
                    </v-list-item-title>
                  </v-list-item-content>

                  <!--Field Value-->
                  <v-list-item-content class="field-value">
                    <v-list-item-title>
                      {{ f.value }}
                    </v-list-item-title>
                  </v-list-item-content>

                  <!-- <v-list-item-action v-if="edit" @click="editItem(item)">
                    <v-icon class="edit">mdi-pencil</v-icon>
                  </v-list-item-action> -->
                  <!-- <v-list-item-action v-else></v-list-item-action> -->
                </div>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-col>

        <!-- FABRIC PHOTO -->
        <v-col class="col-12 col-md-6 col-sm-6">
          <v-card-text class="px-5">
            <div class="d-none" v-if="fabricImage">
              {{ fitFabricImage(fabricImage) }}
              {{ fabricRotate }}
            </div>
            <div v-if="fabricImage" class="photo-container elevation-3">
              <img
                :class="{ rotate: fabricRotate }"
                :src="fabricImage"
                class="photo"
              />
              <!-- :src="imgSrc(fabricImage)" -->
            </div>
          </v-card-text>
        </v-col>
      </v-row>

      <!-- GARMENT DETAILS FIELDS -->

      <!-- Single Garment -->
      <div
        v-if="
          !loading &&
            ((garment.form && garment.form.garmentType) ||
              garment.garmentType === 'single')
        "
      >
        <v-card-title class="form-subheading">
          {{ garmentName }}
        </v-card-title>
        <v-list>
          <v-row no-gutters>
            <v-col
              class="col-12 col-md-6 col-sm-6"
              v-for="(cf, key) in designColumns"
              :key="key"
            >
              <v-card-text class="pt-0">
                <div v-for="(item, index) in cf" :key="index">
                  <v-list-item class="d-block">
                    <!--Fields-->
                    <div class="d-flex">
                      <!--Field Name-->
                      <v-list-item-content class="field-name">
                        <v-list-item-title>{{ item.name }}</v-list-item-title>
                      </v-list-item-content>

                      <!--Field Value-->
                      <v-list-item-content
                        class="field-value"
                        v-if="item.inputType !== 'MULTI_SELECT'"
                      >
                        <v-list-item-title v-html="item.value">
                        </v-list-item-title>
                      </v-list-item-content>

                      <v-list-item-content class="field-value" v-else>
                        <v-list-item-title>
                          <li
                            v-for="(val, index1) in item.selectedItem"
                            :key="index1"
                          >
                            {{ val }}
                          </li>
                        </v-list-item-title>
                      </v-list-item-content>

                      <v-list-item-action> </v-list-item-action>
                    </div>
                  </v-list-item>
                </div>
              </v-card-text>
            </v-col>
          </v-row>
        </v-list>
      </div>

      <!-- Composite Garment -->
      <div
        v-if="
          !loading &&
            ((garment.form && garment.form.compositeGarmentType) ||
              garment.garmentType === 'composite')
        "
      >
        <div v-for="(garmentType, i) in designColumnsComposite" :key="i">
          <v-card-title class="form-subheading">
            {{ garmentType.gType }}
          </v-card-title>
          <v-list>
            <v-row no-gutters>
              <v-col
                class="col-12 col-md-6 col-sm-6"
                v-for="(cf, key) in garmentType.childField"
                :key="key"
              >
                <v-card-text class="pt-0">
                  <div v-for="(item, index) in cf" :key="index">
                    <v-list-item class="d-block">
                      <!--Fields-->
                      <div class="d-flex">
                        <!--Field Name-->
                        <v-list-item-content class="field-name">
                          <v-list-item-title>
                            {{ item.name }}
                          </v-list-item-title>
                        </v-list-item-content>

                        <!--Field Value-->
                        <v-list-item-content
                          class="field-value"
                          v-if="item.inputType !== 'MULTI_SELECT'"
                        >
                          <v-list-item-title v-html="item.value">
                          </v-list-item-title>
                        </v-list-item-content>

                        <v-list-item-content class="field-value" v-else>
                          <v-list-item-title>
                            <li
                              v-for="(val, index1) in item.selectedItem"
                              :key="index1"
                            >
                              {{ val }}
                            </li>
                          </v-list-item-title>
                        </v-list-item-content>

                        <v-list-item-action> </v-list-item-action>
                      </div>
                    </v-list-item>
                  </div>
                </v-card-text>
              </v-col>
            </v-row>
          </v-list>
        </div>
      </div>

      <!-- DESIGN PHOTOS -->
      <div v-if="!loading && backBookendDesign.length">
        <!-- PAGE BREAK -->
        <div style="break-before: page;"></div>

        <v-card-title class="form-subheading">
          Design Photos
        </v-card-title>
        <v-card-text class="pt-2">
          <v-row>
            <v-col
              class="col-12 col-md-6 col-sm-6"
              v-for="(n, index) in backBookendDesign"
              :key="index"
            >
              <div class="photo-container elevation-3" v-if="n.value">
                <img
                  :src="n.value"
                  :class="{ rotate: n.isRotate }"
                  class="photo"
                />
              </div>
            </v-col>
          </v-row>
        </v-card-text>
      </div>
    </v-card>

    <!-- PAGEBREAK -->
    <div style="page-break-after:always"></div>

    <!--MEASUREMENTS-->
    <v-card flat>
      <v-card-title class="form-heading">Measurements</v-card-title>
      <v-card-title class="form-subheading">Basic Info</v-card-title>
      <v-row no-gutters>
        <v-col cols="col-12 col-md-6 col-sm-6">
          <v-card-text class="pt-0">
            <v-list class="w-100">
              <v-list-item
                class="d-block"
                v-for="(i, index) in bookend_measurement_top"
                :key="index"
              >
                <div class="d-flex">
                  <!--Field Name-->
                  <v-list-item-content class="field-name">
                    <v-list-item-title>{{ i.name }}</v-list-item-title>
                  </v-list-item-content>

                  <!--Field Value-->
                  <v-list-item-content class="field-value">
                    <v-list-item-title>
                      {{ i.value }}
                    </v-list-item-title>
                  </v-list-item-content>

                  <v-list-item-action> </v-list-item-action>
                </div>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-col>
      </v-row>

      <!-- MEASUREMENT FIELDS -->

      <!-- Single Garment -->
      <div
        v-if="
          !loading &&
            ((garment.form && garment.form.garmentType) ||
              garment.garmentType === 'single')
        "
      >
        <v-card-title class="form-subheading">
          {{ garmentName }}
        </v-card-title>
        <v-list>
          <v-row no-gutters>
            <v-col
              class="col-12 col-md-6 col-sm-6"
              v-for="(cf, key) in measurementColumns"
              :key="key"
            >
              <v-card-text class="pt-0">
                <div v-for="(item, index) in cf" :key="index">
                  <v-list-item class="d-block">
                    <!--Fields-->
                    <div class="d-flex">
                      <!--Field Name-->
                      <v-list-item-content class="field-name">
                        <v-list-item-title>
                          {{ item.name }}
                        </v-list-item-title>
                      </v-list-item-content>

                      <!--Field Value-->
                      <v-list-item-content
                        class="field-value"
                        v-if="item.inputType !== 'MULTI_SELECT'"
                      >
                        <v-list-item-title>
                          {{ item | isSelectedBeforeLock }}
                        </v-list-item-title>
                      </v-list-item-content>

                      <v-list-item-content class="field-value" v-else>
                        <v-list-item-title>
                          <li
                            v-for="(val, index1) in item.selectedItem"
                            :key="index1"
                          >
                            {{ val }}
                          </li>
                        </v-list-item-title>
                      </v-list-item-content>
                      <v-list-item-action> </v-list-item-action>
                    </div>
                  </v-list-item>
                </div>
              </v-card-text>
            </v-col>
          </v-row>
        </v-list>
      </div>

      <!-- Composite Garment -->
      <div
        v-if="
          !loading &&
            ((garment.form && garment.form.compositeGarmentType) ||
              garment.garmentType === 'composite')
        "
      >
        <div
          class="d-block"
          v-for="(garmentType, i) in measurementColumnsComposite"
          :key="i"
        >
          <v-card-title class="form-subheading">
            {{ garmentType.gType }}
          </v-card-title>
          <v-list>
            <v-row no-gutters>
              <v-col
                class="col-12 col-md-6 col-sm-6"
                v-for="(cf, key) in garmentType.childField"
                :key="key"
              >
                <v-card-text class="pt-0">
                  <div v-for="(item, index) in cf" :key="index">
                    <v-list-item class="d-block">
                      <!--Fields-->
                      <div class="d-flex">
                        <!--Field Name-->
                        <v-list-item-content class="field-name">
                          <v-list-item-title>
                            {{ item.name }}
                          </v-list-item-title>
                        </v-list-item-content>

                        <!--Field Value-->
                        <v-list-item-content
                          class="field-value"
                          v-if="item.inputType !== 'MULTI_SELECT'"
                        >
                          <v-list-item-title>
                            {{ item | isSelectedBeforeLock }}
                            <!-- CHECK -->
                          </v-list-item-title>
                        </v-list-item-content>

                        <v-list-item-content class="field-value" v-else>
                          <v-list-item-title>
                            <li
                              v-for="(val, index1) in item.selectedItem"
                              :key="index1"
                            >
                              {{ val }}
                            </li>
                          </v-list-item-title>
                        </v-list-item-content>

                        <v-list-item-action> </v-list-item-action>
                      </div>
                    </v-list-item>
                  </div>
                </v-card-text>
              </v-col>
            </v-row>
          </v-list>
        </div>
      </div>

      <!-- MEASUREMENT PHOTOS -->
      <div v-if="!loading && bookend_measurement_bottom.length">
        <!-- PAGE BREAK -->
        <div style="page-break-before:always"></div>

        <v-card-title class="form-subheading">
          Measurement Photos
        </v-card-title>
        <v-card-text class="pt-2">
          <v-row>
            <v-col
              class="col-12 col-md-6 col-sm-6"
              v-for="(n, index) in bookend_measurement_bottom"
              :key="index"
            >
              <div v-if="n.value" class="photo-container elevation-3">
                <img
                  :src="n.value"
                  :class="{ rotate: n.isRotate }"
                  class="photo"
                />
              </div>
            </v-col>
          </v-row>
        </v-card-text>
      </div>
    </v-card>
  </v-container>
</template>

<script>
import { filters } from "@/utils/utils";

export default {
  components: {},
  data() {
    return {
      garment: {},
      customer: {},
      store: {},
      lockedData: [],
      loading: true,
      finishedRendering: false,
      cols: 2,
      fabricRotate: null
    };
  },
  created() {
    this.fetchGarmentCards();
  },
  filters,
  computed: {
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
        return "EMPTY garmentName";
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
          this.garment.form.manufacturer.displayName.forEach(ele => {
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
        return "EMPTY manufacturerName";
      }
    },
    bookend_design_top() {
      if (this.lockedData && this.lockedData.length) {
        const allowed = [
          "garment number",
          "priority",
          "expected by",
          "last order"
        ];
        const BDT = this.lockedData.filter(el => allowed.includes(el.name));
        BDT.forEach(val => {
          if (val.name === "priority" && !val.value) {
            val.value = "Standard";
          } else if (val.name === "expected by" && val.value) {
            val.value = filters.twoformatyear(val.value);
          }
        });
        return BDT;
      } else {
        return [];
      }
    },
    fabricImage() {
      if (this.lockedData && this.lockedData.length) {
        const BDT = this.lockedData.filter(el => el.name === "fabric image");
        if (BDT[0].value) {
          BDT[0].value = this.UpdateURL(BDT[0].value);
        }
        return BDT[0].value;
      } else {
        return "";
      }
    },
    bookend_design_top_garment_details() {
      if (this.lockedData && this.lockedData.length) {
        const allowed = [
          "garment number",
          "priority",
          "expected by",
          "fabric image",
          "last order"
        ];
        const BDT = this.lockedData.filter(
          el => !allowed.includes(el.name) && el.type === "BOOKEND_DESIGN_TOP"
        );
        return BDT;
      } else {
        return [];
      }
    },
    designColumns() {
      if (
        this.lockedData &&
        this.lockedData.length &&
        ((this.garment.form && this.garment.form.garmentType) ||
          this.garment.garmentType === "single")
      ) {
        const UDT = this.lockedData.filter(el => el.type === "DESIGN_OPTION");
        UDT.forEach(el => {
          if (el.inputType === "MULTI_SELECT" && el.value) {
            const arrayValue = el.value.split(",");
            el.value = arrayValue;
            el.selectedItem = arrayValue;
          }
        });
        let columns = [];
        let mid = Math.ceil(UDT.length / this.cols);
        for (let col = 0; col < this.cols; col++) {
          columns.push(UDT.slice(col * mid, col * mid + mid));
        }
        return columns;
      } else {
        return [];
      }
    },
    designColumnsComposite() {
      if (
        this.lockedData &&
        this.lockedData.length &&
        ((this.garment.form && this.garment.form.compositeGarmentType) ||
          this.garment.garmentType === "composite")
      ) {
        const UDT = this.lockedData.filter(el => el.type === "DESIGN_OPTION");
        UDT.forEach(el => {
          if (el.inputType === "MULTI_SELECT" && el.value) {
            const arrayValue = el.value.split(",");
            el.value = arrayValue;
            el.selectedItem = arrayValue;
          }
        });
        let garmentType = [];
        if (this.garment.form) {
          this.garment.form.compositeGarmentType.garmentTypeData.forEach(el => {
            garmentType.push({ gType: el.name });
          });
        } else {
          UDT.forEach(el => {
            const found = garmentType.filter(
              f => f.gType === el.parentGarmentType.name
            );
            if (found && !found.length) {
              garmentType.push({ gType: el.parentGarmentType.name });
            }
          });
        }
        garmentType.forEach(ele => {
          ele["childField"] = [];
          UDT.forEach(el => {
            if (el.parentGarmentType.name === ele.gType) {
              ele.childField.push(el);
            }
          });
        });
        garmentType.forEach(el => {
          let columns = [];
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
          el => el.type === "BOOKEND_DESIGN_BOTTOM" && el.value
        );
        return BDB;
      } else {
        return [];
      }
    },
    bookend_measurement_top() {
      if (this.lockedData && this.lockedData.length) {
        const allowed = ["Height", "Weight", "Shoe Size"];
        const BMT = this.lockedData.filter(el => allowed.includes(el.name));
        return BMT;
      } else {
        return [];
      }
    },
    measurementColumns() {
      if (this.lockedData && this.lockedData.length) {
        const allowed = ["Height", "Weight", "Shoe Size"];
        const UMT = this.lockedData.filter(
          el =>
            el.type === "MEASUREMENT" &&
            !allowed.includes(el.name) &&
            el.inputType !== "IMAGE"
        );
        UMT.forEach(el => {
          if (el.inputType === "MULTI_SELECT" && el.value) {
            if (el.garment && el.garment.garmentStatus === "locked") {
              const arrayValue = el.value.split(",");
              el.value = arrayValue;
              el.selectedItem = arrayValue;
            } else {
              const { options, value } = el;
              const result = options
                .filter((f, index) => value.includes(index))
                .map(ele => ele.value);
              el.value = result;
              el.selectedItem = result;
            }
          }
        });
        let columns = [];
        let mid = Math.ceil(UMT.length / this.cols);
        for (let col = 0; col < this.cols; col++) {
          columns.push(UMT.slice(col * mid, col * mid + mid));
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
          this.garment.garmentType === "composite")
      ) {
        const allowed = ["Height", "Weight", "Shoe Size"];
        const UMT = this.lockedData.filter(
          el =>
            el.type === "MEASUREMENT" &&
            !allowed.includes(el.name) &&
            el.inputType !== "IMAGE"
        );
        UMT.forEach(el => {
          if (el.inputType === "MULTI_SELECT" && el.value) {
            const arrayValue = el.value.split(",");
            el.value = arrayValue;
            el.selectedItem = arrayValue;
          }
        });
        let garmentType = [];
        if (this.garment.form) {
          this.garment.form.compositeGarmentType.garmentTypeData.forEach(el => {
            garmentType.push({ gType: el.name });
          });
        } else {
          UMT.forEach(el => {
            const found = garmentType.filter(
              f => f.gType === el.parentGarmentType.name
            );
            if (found && !found.length) {
              garmentType.push({ gType: el.parentGarmentType.name });
            }
          });
        }
        garmentType.forEach(ele => {
          ele["childField"] = [];
          UMT.forEach(el => {
            if (el.parentGarmentType.name === ele.gType) {
              ele.childField.push(el);
            }
          });
        });
        garmentType.forEach(el => {
          let columns = [];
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
          el =>
            el.type === "MEASUREMENT" && el.inputType === "IMAGE" && el.value
        );
        return BMB;
      } else {
        return [];
      }
    }
  },
  methods: {
    async fetchGarmentCards() {
      this.fabricRotate = null;
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.get(
          `/garment/get-pdf-data?token=${this.$route.query.token}`
        );
        this.garment = resp.data.garment;
        this.customer = resp.data.customer;
        this.store = resp.data.store;
        this.lockedData = resp.data.lockedData;
        if (this.lockedData && this.lockedData.length) {
          const BDB = this.lockedData.filter(
            el => el.type === "BOOKEND_DESIGN_BOTTOM" && el.value
          );
          if (BDB.length) {
            BDB.forEach(async el => {
              if (el.value) {
                el.value = await this.UpdateURL(el.value);
                const isDRotate = await this.fitDesignImage(el.value);
                el["isRotate"] = isDRotate;
                this.$forceUpdate();
              }
            });
          }
          const BMB = this.lockedData.filter(
            el =>
              el.type === "MEASUREMENT" && el.inputType === "IMAGE" && el.value
          );
          if (BMB.length) {
            BMB.forEach(async el => {
              if (el.value) {
                el.value = await this.UpdateURL(el.value);
                const isMRotate = await this.fitMeasurementImage(el.value);
                el["isRotate"] = isMRotate;
                this.$forceUpdate();
              }
            });
          }
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      } finally {
        this.$forceUpdate();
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
      const dynamicWidth = "w_400,f_auto/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position)
      ].join("");
      return output;
    }
  }
};
</script>

<style lang="scss" scoped src="../scss/formreview.scss"></style>
<style scoped lang="scss">
// @import url("https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700&display=swap");
// @import "~vuetify/src/styles/styles.sass";
.theme--light.v-sheet--outlined {
  border-color: rgba(0, 0, 0, 0.3);
}
.container:not(.with-help-bar) {
  padding-top: 0 !important;
}
.pdfgen * {
  font-family: "Lato", sans-serif !important;
}
</style>
