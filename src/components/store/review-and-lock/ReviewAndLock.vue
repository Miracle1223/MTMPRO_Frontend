<template>
  <v-dialog
    v-model="dialog"
    :activator="activator"
    fullscreen
    hide-overlay
    transition="dialog-bottom-transition"
    persistent
  >
    <v-card color="background" class="rounded-0">
      <!--<v-toolbar v-if="garment.garmentStatus === 'locked'" dark color="primary">-->
      <v-toolbar dark color="secondary" class="mb-4">
        <v-btn icon @click="close(), $emit('modalhide')">
          <!-- modalhide necessary? links to softreset() -->
          <v-icon>mdi-close</v-icon>
        </v-btn>
        <v-toolbar-title>
          {{ garment.form.manufacturer.name }}
          <span v-if="garment.form.garmentType">
            {{ garment.form.garmentType.name }}
          </span>
          <span v-if="garment.form.compositeGarmentType">
            {{ garment.form.compositeGarmentType.name }}
          </span>
          {{ garment.form.garmentNumber }}
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn large text @click="print" class="mr-3">
          <v-icon class="mr-3">mdi-download</v-icon>Download PDF
        </v-btn>
        <v-btn
          large
          text
          v-if="garment.garmentStatus !== 'locked'"
          @click="$refs.lockPromptModal.open()"
        >
          <v-icon class="mr-3">mdi-lock</v-icon>Lock Garment
        </v-btn>
      </v-toolbar>

      <v-container ref="capture" id="printMe">
        <v-card outlined class="px-3 mb-3">
          <v-row>
            <!--Garment Name-->
            <v-col>
              <v-card-title class="text-h4 pl-7">
                <span v-if="garment.form.garmentType">
                  {{ garment.form.garmentType.name }}
                </span>
                <span v-if="garment.form.compositeGarmentType">
                  {{ garment.form.compositeGarmentType.name }}
                </span>
              </v-card-title>
              <v-card-subtitle
                class="mt-n2 pl-7 text-h5 grey--text font-weight-regular"
                >{{ garment.form.manufacturer.name }}
              </v-card-subtitle>
            </v-col>

            <!--GARMENT INFO (UPRIGHT)-->
            <v-col>
              <v-list>
                <v-list-item class="mx-4 px-3 d-block">
                  <div class="d-flex">
                    <!--Field Name-->
                    <v-list-item-content
                      class="text-capitalize text-h6 grey--text text--darken-3"
                    >
                      <v-list-item-title>Store</v-list-item-title>
                    </v-list-item-content>

                    <!--Field Value-->
                    <v-list-item-content
                      @click="copy(this)"
                      style="cursor: pointer;"
                      class="form-value text-capitalize grey--text text--darken-3"
                    >
                      <v-list-item-title>
                        <span
                          v-if="garment.order.store && garment.order.store.name"
                        >
                          {{ garment.order.store.name }}
                        </span>
                      </v-list-item-title>
                    </v-list-item-content>
                    <v-list-item-action></v-list-item-action>
                  </div>
                </v-list-item>
                <v-list-item class="mx-4 px-3 d-block">
                  <div class="d-flex">
                    <!--Field Name-->
                    <v-list-item-content
                      class="text-capitalize text-h6 grey--text text--darken-3"
                    >
                      <v-list-item-title>Sales Rep</v-list-item-title>
                    </v-list-item-content>

                    <!--Field Value-->
                    <v-list-item-content
                      class="form-value text-capitalize grey--text text--darken-3"
                    >
                      <v-list-item-title>
                        <span>
                          {{ garment.order.storeUserFirstName }}
                          {{ garment.order.storeUserLastName }}
                        </span>
                      </v-list-item-title>
                    </v-list-item-content>

                    <v-list-item-action></v-list-item-action>
                  </div> </v-list-item
                ><v-list-item class="mx-4 px-3 d-block">
                  <div class="d-flex">
                    <!--Field Name-->
                    <v-list-item-content
                      class="text-capitalize text-h6 grey--text text--darken-3"
                    >
                      <v-list-item-title>Customer</v-list-item-title>
                    </v-list-item-content>

                    <!--Field Value-->
                    <v-list-item-content
                      class="form-value text-capitalize grey--text text--darken-3"
                    >
                      <v-list-item-title>
                        <span>
                          {{ ongoingCustomer.firstName }}
                          {{ ongoingCustomer.lastName }}
                        </span>
                      </v-list-item-title>
                    </v-list-item-content>

                    <v-list-item-action></v-list-item-action>
                  </div>
                </v-list-item>
                <!-- DesignBookendGarmentInfoAndGeneralInfo -->
                <custom-list-item
                  :items="designBookendGarmentInfoAndGeneralInfo"
                  v-if="showCLI"
                  @update="shakeCLI"
                  :edit="edit"
                />
              </v-list>
            </v-col>
          </v-row>
        </v-card>

        <!--GARMENT DETAILS-->
        <v-card outlined class="px-3 py-5 mb-3">
          <v-card-title class="text-h5 pl-7">Garment Details</v-card-title>

          <v-row>
            <v-col class="col-6">
              <div class="pl-7 form-subheading">Fabric Info</div>
              <v-list>
                <custom-list-item
                  :items="fabricAndButton.childField"
                  v-if="showCLI"
                  @update="shakeCLI"
                  :edit="edit"
                />
              </v-list>
            </v-col>

            <v-col class="pr-7 col-6">
              <!-- <img width="100%" class="mt-16" src="../../../assets/imgs/dummy.jpg" /> -->
              <div
                v-if="fabricAndButton.img"
                width="100%"
                :style="{ backgroundImage: `url(${fabricAndButton.img})` }"
                style="height: 290px; background-size: cover; background-position: center center;"
                class="photo elevation-3"
              ></div>
            </v-col>
          </v-row>
          <v-row class="px-3">
            <!-- user-generated-form-fields for DESIGN only -->
            <user-generated-form-fields
              :childField="userGeneratedFormFieldsDesign"
              :garmentType="garment.form.garmentType.name"
              v-if="showCLI && garment.form.garmentType"
              @update="shakeCLI"
              :edit="edit"
              id="testMe"
            />
            <!-- for composite garment -->
            <v-col class="pa-0" v-if="showCLI && !garment.form.garmentType">
              <user-generated-form-fields
                v-for="(n, i) in userGeneratedFormFieldsDesign"
                :key="i"
                :childField="n.form.filter(el => el.type === 'DESIGN_OPTION')"
                :garmentType="n.gType"
                @update="shakeCLI"
                :edit="edit"
              />
            </v-col>
          </v-row>

          <!-- Design Photos -->
          <v-row>
            <v-col class="px-5">
              <div style="page-break-after:always"></div>
              <div class="pl-4 pt-2 form-subheading">
                <!-- v-if="backBookendDesign && backBookendDesign.length" -->
                Photos
              </div>
              <v-list>
                <v-row no-gutters>
                  <v-col
                    cols="6"
                    class="px-2"
                    v-for="(n, index) in backBookendDesign"
                    :key="index"
                  >
                    <img
                      style="object-fit: contain"
                      width="100%"
                      height="350px"
                      :src="imgSrc(n.selectedItem)"
                      class="photo elevation-3"
                    />
                  </v-col>
                </v-row>
              </v-list>
            </v-col>
          </v-row>
        </v-card>

        <div style="page-break-before:always"></div>

        <!--MEASUREMENTS-->
        <v-card outlined class="px-3 py-5 mb-8">
          <v-card-title class="text-h5 pl-7">Measurements</v-card-title>
          <v-row>
            <v-col cols="6">
              <div class="pl-7 form-subheading">Customer Info</div>
              <v-list>
                <custom-list-item
                  :items="measurementsBookendBasicInfo"
                  v-if="showCLI"
                  @update="shakeCLI"
                  :edit="edit"
                />
              </v-list>
            </v-col>
          </v-row>
          <!-- Measurements - User Generated-->
          <user-generated-form-fields
            :childField="userGeneratedFormFieldsMeasurement"
            :garmentType="garment.form.garmentType.name"
            v-if="showCLI && garment.form.garmentType"
            @update="shakeCLI"
            :edit="edit"
          />
          <!-- for composite garment -->
          <div v-if="showCLI && !garment.form.garmentType">
            <user-generated-form-fields
              v-for="(n, i) in userGeneratedFormFieldsMeasurement"
              :key="i"
              :childField="n.form.filter(el => el.type === 'MEASUREMENT')"
              :garmentType="n.gType"
              @update="shakeCLI"
              :edit="edit"
            />
          </div>
          <!-- Measurement Photos -->
          <div style="page-break-before:always"></div>
          <v-row>
            <v-col class="px-5">
              <div
                class="pl-4 pt-2 form-subheading"
                v-if="backBookendMeasurements.length"
              >
                Photos
              </div>
              <v-list>
                <v-row no-gutters>
                  <v-col
                    cols="6"
                    class="px-2"
                    v-for="(n, index) in backBookendMeasurements"
                    :key="index"
                  >
                    <img
                      style="object-fit: contain"
                      width="100%"
                      height="350px"
                      :src="imgSrc(n.selectedItem)"
                      class="photo elevation-3"
                    />
                  </v-col>
                </v-row>
              </v-list>
            </v-col>
          </v-row>
        </v-card>
      </v-container>
      <!-- <v-overlay :value="!showCLI || loading" color="primary" opacity="1"> //REVISE
        <v-progress-circular indeterminate size="64"></v-progress-circular>
      </v-overlay> -->
      <!-- dialogue confirm lock -->
      <LockPromptModal ref="lockPromptModal" @lock-confirm="lockGarment()" />
    </v-card>
  </v-dialog>
</template>

<script>
import CustomListItem from "@/components/store/review-and-lock/CustomListItem";
import UserGeneratedFormFields from "@/components/store/review-and-lock/UserGeneratedFormFields";
import LockPromptModal from "@/components/store/review-and-lock/LockPromptModal";
import { mapGetters } from "vuex";
export default {
  name: "ReviewAndLock",
  props: {
    activator: String,
    garment: {
      type: Object,
      default: () => {}
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  components: {
    LockPromptModal,
    CustomListItem,
    UserGeneratedFormFields
  },
  data() {
    return {
      dialog: false,
      designBookendGarmentInfoAndGeneralInfo: [],
      measurementsBookendBasicInfo: [],
      userGeneratedFormFieldsMeasurement: [],
      userGeneratedFormFieldsDesign: [],
      backBookendMeasurements: [],
      backBookendDesign: [],
      fabricAndButton: {},
      showCLI: true,
      edit: true
    };
  },
  computed: {
    ...mapGetters(["ongoingCustomer"])
  },
  methods: {
    //copy to clipboard
    copy(that) {
      var inp = document.createElement("input");
      document.body.appendChild(inp);
      inp.value = that.textContent;
      inp.select();
      document.execCommand("copy", false);
      inp.remove();
    },

    open() {
      if (this.garment.garmentStatus === "locked") {
        this.edit = false;
      }
      this.dialog = true;
      this.setItemGI();
      this.setItemMeasurementBasicInfo();
      this.setUserGeneratedFormFields();
      this.setBackBookendMeasurements();
      this.setBackBookendDesign();
      this.setFabricAndButton();
    },
    close() {
      this.dialog = false;
      this.edit = true;
    },
    shakeCLI(val) {
      this.showCLI = false;
      setTimeout(() => {
        this.showCLI = true;
      }, 500);
    },
    setItemGI() {
      if (this.garment && Object.keys(this.garment).length) {
        this.designBookendGarmentInfoAndGeneralInfo = [];
        let childFields_BDT = [];
        if (this.garment.form.garmentType) {
          this.garment.form.garmentType.childFields.forEach(el => {
            if (
              el.type === "BOOKEND_DESIGN_TOP" &&
              el.header === "garment Info"
            ) {
              childFields_BDT.push(el);
            }
          });
        }
        // for composite garment
        if (this.garment.form.compositeGarmentType) {
          const { garmentTypeData } = this.garment.form.compositeGarmentType;
          garmentTypeData[0].childFields.forEach(el => {
            if (
              el.type === "BOOKEND_DESIGN_TOP" &&
              el.header === "garment Info"
            ) {
              childFields_BDT.push(el);
            }
          });
        }
        childFields_BDT.map(el => {
          const found = this.garment.gtfs.find(ele => ele.fieldId === el.id);
          if (el.inputType === "MULTI_SELECT" && found) {
            const gtfselArray = found.value.split(",");
            let selectedArray = [];
            el.options.forEach((optionsel, i) => {
              const valFound = gtfselArray.find(str => str === optionsel.value);
              if (valFound) {
                selectedArray.push(i);
              }
            });
            el["selected"] = selectedArray;
          } else if (el.inputType === "SINGLE_SELECT" && found) {
            const gtfselArray = found.value.split();
            let selectedArray = [];
            el.options.forEach((optionsel, i) => {
              const valFound = gtfselArray.find(str => str === optionsel.value);
              if (valFound) {
                selectedArray.push(i);
              }
            });
            el["selected"] =
              selectedArray && selectedArray.length ? selectedArray[0] : "";
          } else {
            el["selected"] = found && found.value ? found.value : "";
          }
          if (found) {
            return (el["selectedItem"] = found.value);
          } else {
            return el;
          }
        });
        this.designBookendGarmentInfoAndGeneralInfo = childFields_BDT;
      }
    },
    setItemMeasurementBasicInfo() {
      if (this.garment && Object.keys(this.garment).length) {
        this.measurementsBookendBasicInfo = [];
        let childFields_MBT = [];
        if (this.garment.availableMMBookend) {
          if (this.garment.garmentStatus === "locked") {
            this.garment.lockedMeasurmentGtFs.map(el => {
              if (el.field.type === "BOOKEND_MEASUREMENT_TOP") {
                el["field"]["selected"] = el.gtfs.value;
                el["field"]["selectedItem"] = el.gtfs.value;
                childFields_MBT.push(el.field);
              }
            });
          } else {
            this.garment.availableMMBookend.map(el => {
              if (el.field.type === "BOOKEND_MEASUREMENT_TOP") {
                el["field"]["selected"] = el.gtfs.value;
                el["field"]["selectedItem"] = el.gtfs.value;
                childFields_MBT.push(el.field);
              }
            });
          }
        }
        if (this.garment.form.compositeGarmentType) {
          let { garmentTypeData } = this.garment.form.compositeGarmentType;
          if (
            garmentTypeData[0].availableMMBookend &&
            garmentTypeData[0].availableMMBookend.length
          ) {
            if (this.garment.garmentStatus === "locked") {
              this.garment.lockedMeasurmentGtFs.map(el => {
                if (el.field.type === "BOOKEND_MEASUREMENT_TOP") {
                  el["field"]["selected"] = el.gtfs.value;
                  el["field"]["selectedItem"] = el.gtfs.value;
                  childFields_MBT.push(el.field);
                }
              });
            } else {
              garmentTypeData[0].availableMMBookend.map(el => {
                if (el.field.type === "BOOKEND_MEASUREMENT_TOP") {
                  el["field"]["selected"] = el.gtfs.value;
                  el["field"]["selectedItem"] = el.gtfs.value;
                  childFields_MBT.push(el.field);
                }
              });
            }
          }
        }
        this.measurementsBookendBasicInfo = childFields_MBT;
      }
    },
    setUserGeneratedFormFields() {
      this.userGeneratedFormFieldsMeasurement = [];
      this.userGeneratedFormFieldsDesign = [];
      let childFields_UGF = [];
      if (this.garment.form.garmentType) {
        this.garment.form.garmentType.childFields.forEach(el => {
          if (el.type === "MEASUREMENT" || el.type === "DESIGN_OPTION") {
            childFields_UGF.push(el);
          }
        });
        if (this.garment.garmentStatus === "locked") {
          const lockedMeasurements = this.garment.lockedMeasurmentFields.filter(
            el => el.type === "MEASUREMENT"
          );
          childFields_UGF = childFields_UGF.concat(lockedMeasurements);
        }
      }
      if (this.garment.form.compositeGarmentType) {
        let { garmentTypeData } = this.garment.form.compositeGarmentType;
        garmentTypeData.forEach(element => {
          element.childFields.forEach(el => {
            if (el.type === "MEASUREMENT" || el.type === "DESIGN_OPTION") {
              el["garmentName"] = element.value
                ? element.value[0]
                : element.name;
              el["gType"] = element.name;
              childFields_UGF.push(el);
            }
          });
          if (this.garment.garmentStatus === "locked") {
            const lockedMeasurements = this.garment.lockedMeasurmentFields
              .filter(
                el =>
                  el.type === "MEASUREMENT" &&
                  el.parentGarmentType.id === element.id
              )
              .map(el => {
                el["garmentName"] = element.value
                  ? element.value[0]
                  : element.name;
                el["gType"] = element.name;
                return el;
              });
            childFields_UGF = childFields_UGF.concat(lockedMeasurements);
          }
        });
      }
      childFields_UGF.map(el => {
        let found = {};
        if (
          this.garment.statusMeasurement === "MODIFIED" &&
          el.type === "MEASUREMENT"
        ) {
          found = this.garment.gtfs.find(ele => ele.fieldId === el.id);
        } else if (el.type === "MEASUREMENT") {
          let foundM = null;
          if (this.garment.garmentStatus === "locked") {
            foundM = this.garment.lockedMeasurmentGtFs.find(
              f2el => f2el.field.id === el.id
            );
            foundM = JSON.parse(JSON.stringify(foundM));
          } else {
            foundM = this.ongoingCustomer.mastermeasurement.find(
              f2el => f2el.field.id === el.id
            );
          }
          found.field = foundM ? foundM.field : null;
          found = foundM ? foundM.gtfs : {};
          if (foundM && foundM.field.inputType === "SINGLE_SELECT") {
            const isInteger = !isNaN(foundM.gtfs.value);
            const unmuted = foundM.gtfs.value;
            if (isInteger && foundM.gtfs.value !== "") {
              found["value"] =
                foundM.field.options[parseInt(foundM.gtfs.value)].value;
              el["selected"] = parseInt(unmuted);
            } else {
              el["selected"] = foundM.field.options.findIndex(
                el => el.value === foundM.gtfs.value
              );
              found["value"] = foundM.gtfs.value;
            }
          } else if (foundM && foundM.field.inputType === "MULTI_SELECT") {
            const selected = foundM.gtfs.value.split(",");
            const unmuted = foundM.gtfs.value;
            const result = foundM.field.options
              .filter((p, index) => selected.includes(index.toString()))
              .map(el => el.value);
            found["value"] = result.toString();
            el["selected"] = unmuted.split(",").map(el => parseInt(el));
          } else {
            el["selected"] = foundM ? foundM.gtfs.value : null;
            found["value"] = foundM ? foundM.gtfs.value : null;
          }
        } else {
          found = this.garment.gtfs.find(ele => ele.fieldId === el.id);
          if (found === undefined) {
            found = {};
            found["field"] = el;
          } else {
            found["field"]["options"] = el.options;
          }
          if (
            found &&
            found.field.inputType === "SINGLE_SELECT" &&
            found.value
          ) {
            el["selected"] = found.field.options.findIndex(
              el => el.value === found.value
            );
          } else if (
            found &&
            found.field.inputType === "MULTI_SELECT" &&
            found.value
          ) {
            const selected = found.value.split(",");
            const result = found.field.options
              .map((x, index) => {
                if (selected.includes(x.value)) return index;
              })
              .filter(el => el !== undefined);
            el["selected"] = result;
          } else {
            found["selected"] = found && found.value ? found.value : "";
          }
        }
        if (found && Object.keys(found).length) {
          return (el["selectedItem"] = found.value);
        } else {
          return el;
        }
      });
      this.userGeneratedFormFieldsMeasurement = childFields_UGF.filter(
        el => el.type === "MEASUREMENT"
      );
      this.userGeneratedFormFieldsDesign = childFields_UGF.filter(
        el => el.type === "DESIGN_OPTION"
      );
      // for composite garment
      if (this.garment.form.compositeGarmentType) {
        this.userGeneratedFormFieldsMeasurement = childFields_UGF.reduce(
          (a, c) => {
            let te = a.findIndex(
              el => el.garmentName === c.garmentName && el.gType === c.gType
            );
            if (te < 0) {
              c["form"] = [{ ...c }];
              a.push(c);
            } else {
              a[te].form.push({ ...c });
            }
            return a;
          },
          []
        );
        this.userGeneratedFormFieldsDesign = childFields_UGF.reduce((a, c) => {
          let te = a.findIndex(
            el => el.garmentName === c.garmentName && el.gType === c.gType
          );
          if (te < 0) {
            c["form"] = [{ ...c }];
            a.push(c);
          } else {
            a[te].form.push({ ...c });
          }
          return a;
        }, []);
      }
    },
    setBackBookendMeasurements() {
      if (this.garment && Object.keys(this.garment).length) {
        this.backBookendMeasurements = [];
        let childFields_MBB = [];
        if (
          this.garment.availableMMBookend &&
          this.garment.garmentStatus !== "locked"
        ) {
          this.garment.availableMMBookend.map(el => {
            if (el.field.type === "BOOKEND_MEASUREMENT_BOTTOM") {
              el["field"]["selectedItem"] = el.gtfs.value;
              childFields_MBB.push(el.field);
            }
          });
        }
        if (
          this.garment.form.compositeGarmentType &&
          this.garment.garmentStatus !== "locked"
        ) {
          let { garmentTypeData } = this.garment.form.compositeGarmentType;
          if (
            garmentTypeData[0].availableMMBookend &&
            garmentTypeData[0].availableMMBookend.length
          ) {
            garmentTypeData[0].availableMMBookend.map(el => {
              if (el.field.type === "BOOKEND_MEASUREMENT_BOTTOM") {
                el["field"]["selectedItem"] = el.gtfs.value;
                childFields_MBB.push(el.field);
              }
            });
          }
        }
        if (this.garment.garmentStatus == "locked") {
          //for locked reports
          this.garment.lockedMeasurmentGtFs.map(el => {
            if (el.field.type === "BOOKEND_MEASUREMENT_BOTTOM") {
              el["field"]["selectedItem"] = el.gtfs.value;
              childFields_MBB.push(el.field);
            }
          });
        }
        this.backBookendMeasurements = childFields_MBB;
      }
    },
    setBackBookendDesign() {
      if (this.garment && Object.keys(this.garment).length) {
        this.backBookendDesign = [];
        let childFields_MBB = [];
        if (!this.garment.form.compositeGarmentType) {
          const { childFields } = this.garment.form.garmentType;
          if (childFields.length) {
            childFields_MBB = childFields
              .filter(
                el =>
                  el.type === "BOOKEND_DESIGN_BOTTOM" &&
                  el.header === "design photos"
              )
              .map(el => {
                const foundVal = this.garment.gtfs.find(
                  gel => gel.field.id === el.id
                );
                el.selectedItem = foundVal ? foundVal.value : null;
                return el;
              });
          }
        }
        if (this.garment.form.compositeGarmentType) {
          let { garmentTypeData } = this.garment.form.compositeGarmentType;
          if (
            garmentTypeData[0].childFields &&
            garmentTypeData[0].childFields.length
          ) {
            childFields_MBB = garmentTypeData[0].childFields
              .filter(
                el =>
                  el.type === "BOOKEND_DESIGN_BOTTOM" &&
                  el.header === "design photos"
              )
              .map(el => {
                const foundVal = this.garment.gtfs.find(
                  gel => gel.field.id === el.id
                );
                el.selectedItem = foundVal ? foundVal.value : null;
                return el;
              });
          }
        }
        // this.backBookendDesign = childFields_MBB.filter(el => el.selectedItem);
        this.backBookendDesign = childFields_MBB;
      }
    },
    imgSrc(item) {
      let img = require("../../../assets/imgs/garment_card.png");
      img = item ? item : img;
      return img;
    },
    setFabricAndButton() {
      if (this.garment && Object.keys(this.garment).length) {
        this.fabricAndButton = {};
        let childFields_FAB = [];
        if (this.garment.form.garmentType) {
          this.garment.form.garmentType.childFields.forEach(el => {
            if (
              el.type === "BOOKEND_DESIGN_TOP" &&
              (el.header === "fabric" || el.header === "button")
            ) {
              childFields_FAB.push(el);
            }
          });
        }
        // for composite garment
        if (this.garment.form.compositeGarmentType) {
          let { garmentTypeData } = this.garment.form.compositeGarmentType;
          garmentTypeData[0].childFields.forEach(el => {
            if (
              el.type === "BOOKEND_DESIGN_TOP" &&
              (el.header === "fabric" || el.header === "button")
            ) {
              childFields_FAB.push(el);
            }
          });
        }
        childFields_FAB.map(el => {
          const found = this.garment.gtfs.find(ele => ele.fieldId === el.id);
          if (found) {
            el["selected"] = found.value;
            el["selectedItem"] = found.value;
            return el;
          } else {
            return el;
          }
        });
        this.fabricAndButton["childField"] = childFields_FAB.filter(
          el => el.inputType !== "IMAGE"
        );
        this.fabricAndButton["img"] = childFields_FAB.filter(
          el => el.inputType === "IMAGE"
        )[0].selected;
      }
    },
    async lockGarment() {
      const vm = this;
      vm.$refs.lockPromptModal.close();
      let data = [];
      // for custom garments & non master measurements
      if (this.garment.form.garmentType) {
        this.garment.form.garmentType.childFields.forEach(el => {
          let obj = {};
          let foundId = this.garment.gtfs.find(fel => fel.fieldId === el.id);
          let foundId2 = null;
          if (!foundId) {
            foundId2 = this.ongoingCustomer.mastermeasurement.find(
              f2el => f2el.field.id === el.id
            );
          }
          obj["id"] = foundId ? foundId.id : foundId2 ? foundId2.gtfs.id : "";
          obj["value"] = el.selectedItem ? el.selectedItem : "";
          obj["fieldId"] = foundId
            ? foundId.field.id
            : foundId2
            ? foundId2.field.id
            : el.type === "MEASUREMENT"
            ? el.id
            : null;
          obj["fieldtype"] = foundId
            ? foundId.field.type
            : foundId2
            ? foundId2.field.type
            : el.type === "MEASUREMENT"
            ? "MEASUREMENT"
            : null;
          obj["garmentTypeId"] = this.garment.form.garmentType.id;
          data.push(obj);
        });
        if (this.garment.availableMMBookend) {
          this.garment.availableMMBookend.forEach(el => {
            let obj = {};
            obj["id"] = el.gtfs.id;
            obj["value"] = el.field.selectedItem;
            obj["fieldId"] = el.field.id;
            obj["fieldtype"] = el.field.type;
            obj["garmentTypeId"] = null;
            data.push(obj);
          });
        }
      }
      // for composite garment
      if (this.garment.form.compositeGarmentType) {
        let { garmentTypeData } = this.garment.form.compositeGarmentType;
        garmentTypeData.forEach(element => {
          element.childFields.forEach(el => {
            let obj = {};
            let foundId = this.garment.gtfs.find(fel => fel.fieldId === el.id);
            let foundId2 = null;
            if (!foundId) {
              foundId2 = this.ongoingCustomer.mastermeasurement.find(
                f2el => f2el.field.id === el.id
              );
            }
            obj["id"] = foundId ? foundId.id : foundId2 ? foundId2.gtfs.id : "";
            obj["value"] = el.selectedItem ? el.selectedItem : "";
            obj["fieldId"] = foundId
              ? foundId.field.id
              : foundId2
              ? foundId2.field.id
              : el.type === "MEASUREMENT"
              ? el.id
              : null;
            obj["fieldtype"] = foundId
              ? foundId.field.type
              : foundId2
              ? foundId2.field.type
              : el.type === "MEASUREMENT"
              ? "MEASUREMENT"
              : null;
            obj["garmentTypeId"] = element.id;
            data.push(obj);
          });
        });
        garmentTypeData[0].availableMMBookend.forEach(el => {
          let obj = {};
          obj["id"] = el.gtfs.id;
          obj["value"] = el.field.selectedItem;
          obj["fieldId"] = el.field.id;
          obj["fieldtype"] = el.field.type;
          obj["garmentTypeId"] = null;
          data.push(obj);
        });
      }
      // data = data.filter(el => el.value);
      const payload = {
        data,
        garmentId: this.garment.id,
        customerId: this.ongoingCustomer.id
      };
      vm.$refs.lockPromptModal.close();
      this.$emit("done", payload);
    },
    print() {
      // document.getElementById("printable").innerHTML = "";
      // const printContent = this.$refs.capture.innerHTML;
      // document.getElementById("printable").innerHTML = printContent;
      // window.print("#printable");
      window.print("printMe");
    }
  }
};
</script>
<style lang="scss" scoped src="../../../scss/formreview.scss"></style>
<style lang="scss" scoped>
.v-toolbar {
  position: sticky;
  top: 0;
  z-index: 1;
}
.photo {
  border-radius: 5px;
  margin-bottom: 8px;
  -webkit-print-color-adjust: exact !important;
  color-adjust: exact !important;
}

@media print {
  .v-dialog__content::v-deep .v-dialog {
    overflow-y: visible !important;
  }
  .v-toolbar {
    display: none;
  }
  #printMe {
    background: #fff !important;
    zoom: 75%;
    width: 100%;
  }
}
</style>

<style lang="scss">
@media print {
  body {
  }
}
</style>
