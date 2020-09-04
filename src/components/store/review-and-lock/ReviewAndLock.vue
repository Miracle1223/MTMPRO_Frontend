<template>
  <v-dialog
    v-model="dialog"
    :activator="activator"
    fullscreen
    hide-overlay
    transition="dialog-bottom-transition"
    persistent
  >
    <v-card id="printMe" color="grey lighten-4">
      <!--<v-toolbar v-if="garment.garmentStatus === 'locked'" dark color="primary">-->
      <v-toolbar dark color="secondary" class="elevation-2 mb-3">
        <v-btn icon dark @click="close()">
          <v-icon>mdi-close</v-icon>
        </v-btn>
        <!-- <v-toolbar-title>Settings</v-toolbar-title> -->
        <v-spacer></v-spacer>

        <v-btn
          v-if="garment.garmentStatus !== 'locked'"
          class="primary"
          @click="lockGarment()"
        >
          <v-icon class="mr-2">mdi-lock</v-icon>lock garment
        </v-btn>
        <v-btn dark text @click="print">Print</v-btn>
      </v-toolbar>

      <v-container>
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
            </v-col>

            <!--Garment Info-->
            <v-col>
              <v-list>
                <v-list-item class="mx-4 px-3">
                  <div class="d-flex">
                    <!--Field Name-->
                    <v-list-item-content
                      class="text-capitalize text-h6 grey--text text--darken-3"
                    >
                      <v-list-item-title>Store</v-list-item-title>
                    </v-list-item-content>

                    <!--Field Value-->
                    <v-list-item-content
                      class="form-value text-capitalize grey--text text--darken-3"
                    >
                      <v-list-item-title>
                        <span>
                          {{ $auth.user.nickname }}
                        </span>
                      </v-list-item-title>
                    </v-list-item-content>

                    <v-list-item-action v-if="edit" @click="editItem(item)">
                      <v-icon class="edit">mdi-pencil</v-icon>
                    </v-list-item-action>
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

        <div style="page-break-before: always;"></div>

        <!--GARMENT DETAILS-->
        <v-card outlined class="px-3 py-5 mb-3">
          <v-card-title class="text-h5 pl-7">Garment Details</v-card-title>

          <v-row>
            <v-col col="6">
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

            <v-col cols="6" class="pr-7">
              <!-- <img width="100%" class="mt-16" src="../../../assets/imgs/dummy.jpg" /> -->
              <img width="100%" :src="fabricAndButton.img" class="photo" />
            </v-col>
          </v-row>
          <v-row class="px-3">
            <v-col>
              <v-list>
                <!-- user-generated-form-fields for DESIGN only -->
                <user-generated-form-fields
                  :childField="userGeneratedFormFieldsDesign"
                  :garmentType="garment.form.garmentType.name"
                  v-if="showCLI && garment.form.garmentType"
                  @update="shakeCLI"
                  :edit="edit"
                />
                <!-- for composite garment -->
                <div v-if="showCLI && !garment.form.garmentType">
                  <div
                    v-for="(gar, ind) in garment.form.compositeGarmentType
                      .garmentTypeData"
                    :key="ind"
                  >
                    <!-- v-for="(n, i) in userGeneratedFormFieldsDesign" -->
                    <user-generated-form-fields
                      :key="ind"
                      :childField="
                        userGeneratedFormFieldsDesign.filter(
                          el => el.garmentName === gar.name
                        )
                      "
                      :garmentType="gar.name"
                      @update="shakeCLI"
                      :edit="edit"
                    />
                  </div>
                </div>
              </v-list>
            </v-col>
          </v-row>
        </v-card>
        <!-- COAT / PANT -->
        <!-- user-generated-form-fields for Measurements only -->
        <user-generated-form-fields
          :childField="userGeneratedFormFieldsMeasurement"
          :garmentType="garment.form.garmentType.name"
          v-if="showCLI && garment.form.garmentType"
          @update="shakeCLI"
          :edit="edit"
        />
        <!-- for composite garment -->
        <div v-if="showCLI && !garment.form.garmentType">
          <div
            v-for="(garmeasur, indmeasur) in garment.form.compositeGarmentType
              .garmentTypeData"
            :key="indmeasur"
          >
            <user-generated-form-fields
              :key="indmeasur"
              :childField="
                userGeneratedFormFieldsMeasurement.filter(
                  el => el.garmentName === garmeasur.name
                )
              "
              :garmentType="garmeasur.name"
              @update="shakeCLI"
              :edit="edit"
            />
          </div>
        </div>
        <!-- IMAGES -->
        <v-row no-gutters class="px-5 d-block">
          <v-col>
            <v-list>
              <v-row no-gutters>
                <v-col
                  cols="6"
                  class="px-2"
                  v-for="(n, index) in backBookendMeasurements"
                  :key="index"
                >
                  <img width="100%" :src="imgSrc(n.selectedItem)" />
                </v-col>
              </v-row>
            </v-list>
          </v-col>
        </v-row>
        <!-- DESIGN DETAILS -->
        <v-row no-gutters class="px-5 pt-6">
          <v-list-item class="px-3">
            <v-list-item-content>
              <v-list-item-title class="text-h5 text-uppercase"
                >design details</v-list-item-title
              >
            </v-list-item-content>
          </v-list-item>
          <v-col cols="6">
            <v-list>
              <v-list-item class="px-3">
                <v-list-item-content>
                  <v-list-item-title class="text-h6 text-uppercase grey--text"
                    >fabric and button</v-list-item-title
                  >
                </v-list-item-content>
              </v-list-item>
              <custom-list-item
                :items="fabricAndButton.childField"
                v-if="showCLI"
                @update="shakeCLI"
                :edit="edit"
              />
            </v-list>
          </v-col>
          <v-col cols="6">
            <!-- <img width="100%" class="mt-16" src="../../../assets/imgs/dummy.jpg" /> -->
            <img width="100%" class="mt-16" :src="fabricAndButton.img" />
          </v-col>
        </v-row>
        <!-- user-generated-form-fields for DESIGN only -->
        <user-generated-form-fields
          :childField="userGeneratedFormFieldsDesign"
          :garmentType="garment.form.garmentType.name"
          v-if="showCLI && garment.form.garmentType"
          @update="shakeCLI"
          :edit="edit"
        />
        <!-- for composite garment -->
        <div v-if="showCLI && !garment.form.garmentType">
          <div
            v-for="(gar, ind) in garment.form.compositeGarmentType
              .garmentTypeData"
            :key="ind"
          >
            <user-generated-form-fields
              :key="ind"
              :childField="
                userGeneratedFormFieldsDesign.filter(
                  el => el.garmentName === gar.name
                )
              "
              :garmentType="gar.name"
              @update="shakeCLI"
              :edit="edit"
            />
          </div>
        </div>
      </v-container>
      <div class="px-5 pt-16 pb-5 d-flex justify-end">
        <v-btn
          v-if="garment.garmentStatus !== 'locked'"
          class="primary"
          @click="lockGarment()"
        >
          <v-icon class="mr-2">mdi-lock</v-icon>lock garment
        </v-btn>
        <v-btn
          v-if="garment.garmentStatus === 'locked'"
          class="primary"
          @click="close()"
          >close</v-btn
        >
      </div>
    </v-card>
    <v-overlay :value="!showCLI || loading" color="primary" opacity="1">
      <v-progress-circular indeterminate size="64"></v-progress-circular>
    </v-overlay>
    <!-- </v-card> -->
  </v-dialog>
</template>

<script>
import CustomListItem from "@/components/store/review-and-lock/CustomListItem";
import UserGeneratedFormFields from "@/components/store/review-and-lock/UserGeneratedFormFields";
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
      fabricAndButton: {},
      showCLI: true,
      edit: true
    };
  },
  computed: {
    ...mapGetters(["ongoingCustomer"])
  },
  methods: {
    open() {
      if (this.garment.garmentStatus === "locked") {
        this.edit = false;
      }
      this.dialog = true;
      this.setItemGI();
      this.setItemMeasurementBasicInfo();
      this.setUserGeneratedFormFields();
      this.setBackBookendMeasurements();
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
          if (el.inputType === "MULTI_SELECT") {
            const gtfselArray = found.value.split(",");
            let selectedArray = [];
            el.options.forEach((optionsel, i) => {
              const valFound = gtfselArray.find(str => str === optionsel.value);
              if (valFound) {
                selectedArray.push(i);
              }
            });
            el["selected"] = selectedArray;
          } else if (el.inputType === "SINGLE_SELECT") {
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
          this.garment.availableMMBookend.map(el => {
            if (el.field.type === "BOOKEND_MEASUREMENT_TOP") {
              el["field"]["selected"] = el.gtfs.value;
              el["field"]["selectedItem"] = el.gtfs.value;
              childFields_MBT.push(el.field);
            }
          });
        }
        if (this.garment.form.compositeGarmentType) {
          let { garmentTypeData } = this.garment.form.compositeGarmentType;
          garmentTypeData[0].availableMMBookend.map(el => {
            if (el.field.type === "BOOKEND_MEASUREMENT_TOP") {
              el["field"]["selected"] = el.gtfs.value;
              el["field"]["selectedItem"] = el.gtfs.value;
              childFields_MBT.push(el.field);
            }
          });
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
      }
      if (this.garment.form.compositeGarmentType) {
        let { garmentTypeData } = this.garment.form.compositeGarmentType;
        garmentTypeData.forEach(element => {
          element.childFields.forEach(el => {
            if (el.type === "MEASUREMENT" || el.type === "DESIGN_OPTION") {
              el["garmentName"] = element.value
                ? element.value[0]
                : element.name;
              childFields_UGF.push(el);
            }
          });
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
          const foundM = this.ongoingCustomer.mastermeasurement.find(
            f2el => f2el.field.id === el.id
          );
          found.field = foundM ? foundM.field : null;
          found = foundM ? foundM.gtfs : {};
          if (foundM && foundM.field.inputType === "SINGLE_SELECT") {
            const isInteger = !isNaN(foundM.gtfs.value);
            const unmuted = foundM.gtfs.value;
            if (isInteger) {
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
    },
    setBackBookendMeasurements() {
      if (this.garment && Object.keys(this.garment).length) {
        this.backBookendMeasurements = [];
        let childFields_MBB = [];
        if (this.garment.availableMMBookend) {
          this.garment.availableMMBookend.map(el => {
            if (el.field.type === "BOOKEND_MEASUREMENT_BOTTOM") {
              el["field"]["selectedItem"] = el.gtfs.value;
              childFields_MBB.push(el.field);
            }
          });
        }
        if (this.garment.form.compositeGarmentType) {
          let { garmentTypeData } = this.garment.form.compositeGarmentType;
          garmentTypeData[0].availableMMBookend.map(el => {
            if (el.field.type === "BOOKEND_MEASUREMENT_BOTTOM") {
              el["field"]["selectedItem"] = el.gtfs.value;
              childFields_MBB.push(el.field);
            }
          });
        }
        this.backBookendMeasurements = childFields_MBB;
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
          obj["value"] = el.selectedItem;
          data.push(obj);
        });
        this.garment.availableMMBookend.forEach(el => {
          let obj = {};
          obj["id"] = el.gtfs.id;
          obj["value"] = el.field.selectedItem;
          data.push(obj);
        });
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
            obj["value"] = el.selectedItem;
            data.push(obj);
          });
        });
        garmentTypeData[0].availableMMBookend.forEach(el => {
          let obj = {};
          obj["id"] = el.gtfs.id;
          obj["value"] = el.field.selectedItem;
          data.push(obj);
        });
      }
      data = data.filter(el => el.value);
      const payload = {
        data,
        garmentId: this.garment.id
      };
      this.$emit("done", payload);
    },
    print() {
      // Pass the element id here
      window.print("printMe");
      // this.$htmlToPaper('printMe');
    }
  }
};
</script>
<style lang="scss" scoped src="../../../scss/formreview.scss"></style>
<style lang="scss" scoped>
.modal-body {
  overflow-y: auto;
}
.photo {
  border-radius: 5px;
  margin-bottom: 8px;
}
@media print {
  .v-toolbar {
    display: none;
  }
  #printMe {
    background: #fff !important;
    zoom: 75%;
    height: auto;
    overflow: visible;
  }
}
</style>

<!--Print screen not scoped-->
<style lang="scss">
@media print {
  body * {
    visibility: hidden;
  }
  #printMe,
  #printMe * {
    visibility: visible;
  }
  #printMe {
    position: absolute;
    left: 0;
    top: 0;
  }
  .v-toolbar {
    display: none;
  }
}
</style>
