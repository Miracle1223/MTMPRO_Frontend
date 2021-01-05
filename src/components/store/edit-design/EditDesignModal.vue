<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="1185"
    class="mobile-expand"
    transition="dialog-bottom-transition"
  >
    <v-card class="rounded-0">
      <v-toolbar dark color="secondary">
        <v-btn icon @click="handleDone({ loading: true })">
          <v-icon>mdi-close</v-icon>
        </v-btn>

        <v-toolbar-title class="mobile-hide"
          ><span v-if="garment.form.garmentType">
            {{ garment.form.garmentType.name }}
          </span>
          <span v-if="garment.form.compositeGarmentType">
            {{ garment.form.compositeGarmentType.name }}
          </span>
          Details</v-toolbar-title
        >
        <!-- {{garment.form.garmentType.name || garment.form.compositeGarmentType.name}}  -->
        <v-toolbar-items class="ml-auto">
          <div class="autosave d-flex align-center">
            <!-- <v-progress-circular
            :indeterminate="linearLoading > 0"
            color="white"
            size="20"
            width="2"
            class="mr-3 mt-n1 autosave-spinner"
          ></v-progress-circular> -->
            <v-icon size="24" v-if="linearLoading > 0">
              mdi-cloud-sync
            </v-icon>
            <v-icon size="24" v-else>
              mdi-cloud-check
            </v-icon>
            <span :class="linearLoading > 0 ? 'save-opacity' : ''" class="ml-3">
              Saved
            </span>
          </div>
        </v-toolbar-items>
        <!-- <v-btn
          large
          text
          :loading="handleDoneLoading"
          @click="handleDone({ loading: true })"
          >Close</v-btn
        > -->
      </v-toolbar>
      <v-row no-gutters>
        <!--Left Container-->
        <v-col class="container-left">
          <v-list
            class="py-0"
            flat
            v-for="(cf, index) in childFields"
            :key="index"
          >
            <!--Sticky Headings-->
            <div class="stickyHeader pl-7">
              {{ cf.header }}
            </div>

            <!--List Item-->
            <v-list-item
              class="px-7"
              :class="[cfsubitem.tid === item ? 'active-form-item' : '']"
              @click="selectedItem(cfsubitem)"
              v-for="(cfsubitem, i) in cf.form"
              :key="i"
              ><div
                class="scroll-target"
                :ref="'scroll-to-' + cfsubitem.tid"
              ></div>
              <v-list-item-content>
                <v-list-item-title class="d-flex justify-space-between">
                  <span class="d-block text-capitalize">{{
                    cfsubitem.name
                  }}</span>
                  <span
                    class="d-block"
                    v-if="cfsubitem.inputType === 'IMAGE' && cfsubitem.selected"
                    ><v-icon class="image-check">mdi-check</v-icon></span
                  >
                  <span class="d-block form-value" v-else>{{
                    cfsubitem | isSelected
                  }}</span>
                </v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-col>
        <!--Container Right-->
        <v-col class="container-right background">
          <div v-if="selectedChildElement">
            <!--Field Headings-->
            <div
              class="ml-7 mt-7 mb-n2 text-capitalize text-h5 grey--text text--darken-3"
            >
              {{ selectedChildElement.name }}
            </div>
            <component
              v-if="showComponent"
              :is="isComponent"
              :item="selectedChildElement"
              @update="updateItem"
              @beforeExit="saveIndividual"
              @focus="istaf = true"
              @blur="istaf = false"
            />
          </div>
          <div v-else>Please select an item</div>
        </v-col>
        <div class="floating-btn">
          <v-btn fab large color="white" @click="previousItem()">
            <v-icon size="35">mdi-chevron-left</v-icon>
          </v-btn>
          <v-btn class="ml-8" fab large color="white" @click="nextItem()">
            <v-icon size="35">mdi-chevron-right</v-icon>
          </v-btn>
        </div>
      </v-row>
    </v-card>

    <!-- <v-overlay :value="handleDoneLoading">
			<v-progress-circular indeterminate size="64"></v-progress-circular>
		</v-overlay> -->
  </v-dialog>
</template>

<script lang="ts">
import EditDesignSelectField from "@/components/store/edit-design/EditDesignSelectField.vue";
import EditDesignMultipleSelectField from "@/components/store/edit-design/EditDesignMultipleSelectField.vue";
import EditDesignSingleLineTextField from "@/components/store/edit-design/EditDesignSingleLineTextField.vue";
import EditDesignTextArea from "@/components/store/edit-design/EditDesignTextArea.vue";
import EditDesignUploadPhoto from "@/components/store/edit-design/EditDesignUploadPhoto.vue";
import EditDesignSelectBoolean from "@/components/store/edit-design/EditDesignSelectBoolean.vue";
import EditDesignSelectNumeric from "@/components/store/edit-design/EditDesignSelectNumeric.vue";
import EditDesignSelectDate from "@/components/store/edit-design/EditDesignSelectDate.vue";
import mixin from "@/utils/mixin";
import { filters } from "@/utils/utils";

export default {
  name: "EditDesignModal",
  mixins: [mixin],
  props: {
    activator: String,
    garment: {
      type: Object,
      default: () => {}
    },
    fields: {
      type: Object,
      default: () => {}
    },
    gtfsData: {
      type: Array,
      default: () => []
    }
  },
  components: {
    EditDesignSelectField,
    EditDesignMultipleSelectField,
    EditDesignSingleLineTextField,
    EditDesignTextArea,
    EditDesignUploadPhoto,
    EditDesignSelectBoolean,
    EditDesignSelectNumeric,
    EditDesignSelectDate
  },
  data() {
    return {
      isOpen: false,
      item: 0,
      selectedChildElement: null,
      isComponent: null,
      handleDoneLoading: false,
      showComponent: true,
      tcounter: 0,
      linearLoading: 0,
      istaf: false
    };
  },
  watch: {
    item(index) {
      this.childFields.forEach(element => {
        let founditem = element.form.find(el => el.tid === index);
        if (founditem) {
          this.selectedChildElement = founditem;
        }
      });
      this.setComponent();

      if (index < this.tcounter - 1 && Object.keys(this.$refs).length) {
        this.$vuetify.goTo(this.$refs[`scroll-to-${index}`][0], {
          container: ".container-left",
          easing: "easeInOutCubic"
        });
      }
    },
    isOpen(isOpened) {
      if (isOpened) {
        this.preventDocScroll();
      } else {
        this.resetDocScroll();
      }
    }
  },
  created() {
    window.addEventListener("keyup", event => {
      const vm = this;
      if (event.keyCode === 40 && !vm.istaf) {
        vm.nextItem();
      } else if (event.keyCode === 13 && !vm.istaf) {
        vm.nextItem();
      } else if (event.keyCode === 38 && !vm.istaf) {
        vm.previousItem();
      }
    });
  },
  mounted() {
    this.setDefault();
  },
  beforeDestroy() {
    this.resetDocScroll();
    window.removeEventListener("keyup", null);
  },
  computed: {
    childFields() {
      const vm = this;
      if (
        vm.garment &&
        Object.keys(vm.garment).length &&
        vm.fields.garmentType &&
        vm.fields.garmentType.childFields.length
      ) {
        let tcounter = 0;
        const filteredBT = vm.fields.garmentType.childFields.filter(
          el => el.type === "BOOKEND_DESIGN_TOP"
        );
        const actualBT = filteredBT.reduce((acc, curr) => {
          let te = acc.findIndex(t => t.header == curr.header);
          if (te < 0) {
            acc.push({
              header: curr.header,
              form: [curr]
            });
          } else {
            acc[te].form.push(curr);
          }
          return acc;
        }, []);
        const filteredCf = vm.fields.garmentType.childFields.filter(
          el => el.type === "DESIGN_OPTION"
        );
        const filteredBB = vm.fields.garmentType.childFields.filter(
          el => el.type === "BOOKEND_DESIGN_BOTTOM"
        );
        const actualBB = filteredBB.reduce((acc, curr) => {
          let te = acc.findIndex(t => t.header == curr.header);
          if (te < 0) {
            acc.push({
              header: curr.header,
              form: [curr]
            });
          } else {
            acc[te].form.push(curr);
          }
          return acc;
        }, []);
        const actualCf = [
          { header: vm.fields.garmentType.name, form: filteredCf }
        ];
        let aoutput = actualBT.concat(actualCf, actualBB);
        aoutput.forEach(el => {
          return el.form.map(el => {
            el["tid"] = tcounter++;
          });
        });
        vm.tcounter = tcounter;
        return aoutput;
      } else if (
        vm.garment &&
        Object.keys(vm.garment).length &&
        vm.fields.compositeGarmentType &&
        vm.fields.compositeGarmentType.garmentTypeData.length
      ) {
        const { garmentTypeData } = vm.fields.compositeGarmentType;
        let tcounter = 0;
        const filteredBT = garmentTypeData[0].childFields.filter(
          el => el.type === "BOOKEND_DESIGN_TOP"
        );
        const actualBT = filteredBT.reduce((acc, curr) => {
          let te = acc.findIndex(t => t.header == curr.header);
          if (te < 0) {
            acc.push({
              header: curr.header,
              form: [curr]
            });
          } else {
            acc[te].form.push(curr);
          }
          return acc;
        }, []);
        let filteredCf = [];
        garmentTypeData.forEach(el => {
          let val = null;
          val = el.childFields.filter(fel => fel.type === "DESIGN_OPTION");
          filteredCf.push({ header: el.name, form: val });
        });
        const filteredBB = garmentTypeData[0].childFields.filter(
          el => el.type === "BOOKEND_DESIGN_BOTTOM"
        );
        const actualBB = filteredBB.reduce((acc, curr) => {
          let te = acc.findIndex(t => t.header == curr.header);
          if (te < 0) {
            acc.push({
              header: curr.header,
              form: [curr]
            });
          } else {
            acc[te].form.push(curr);
          }
          return acc;
        }, []);
        const actualCf = filteredCf;
        let aoutput = actualBT.concat(actualCf, actualBB);
        aoutput.forEach(el => {
          return el.form.map(el => {
            el["tid"] = tcounter++;
          });
        });
        vm.tcounter = tcounter;
        return aoutput;
      } else {
        return [];
      }
    }
  },

  methods: {
    open() {
      this.isOpen = true;
      this.setDefault();
    },
    close() {
      this.isOpen = false;
      setTimeout(() => {
        this.item = 0;
      }, 100);
      this.$emit("close");
      this.isComponent = null;
    },
    selectedItem(val) {
      this.item = val.tid;
      this.selectedChildElement = val;
      this.setComponent();
    },
    nextItem() {
      if (this.item < this.tcounter - 1) {
        this.item++;
      }
    },
    previousItem() {
      if (this.item > 0) {
        this.item--;
      }
    },
    setDefault() {
      if (this.childFields && this.childFields.length) {
        this.selectedChildElement = this.childFields[0].form[0];
        this.setComponent();
      }
    },
    async getGTFS() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/garment/gtfs/${vm.garment.id}`);
        return resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        return false;
      }
    },
    setComponent() {
      this.showComponent = false;
      switch (this.selectedChildElement.inputType) {
        case "BOOLEAN":
          this.isComponent = "EditDesignSelectBoolean";
          break;
        case "MULTI_SELECT":
          this.isComponent = "EditDesignMultipleSelectField";
          break;
        case "SINGLE_SELECT":
          this.isComponent = "EditDesignSelectField";
          break;
        case "TEXT":
          this.isComponent = "EditDesignTextArea";
          break;
        case "DATE":
          this.isComponent = "EditDesignSelectDate";
          break;
        case "ALPHA_NUM":
          this.isComponent = "EditDesignSingleLineTextField";
          break;
        case "IMAGE":
          this.isComponent = "EditDesignUploadPhoto";
          break;
        case "NUMERIC":
          this.isComponent = "EditDesignSelectNumeric";
          break;

        default:
          this.isComponent = null;
          break;
      }
      setTimeout(() => {
        this.showComponent = true;
      }, 0);
    },
    updateItem(val) {
      this.$forceUpdate();
    },
    async handleImgUpload(imagetobeuploaded) {
      const vm = this;
      const options = {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      };
      try {
        const formData = new FormData();
        formData.append("image", imagetobeuploaded);
        const resp = await vm.$http.post(
          "/garment/upload-image",
          formData,
          options
        );
        if (resp.status >= 200 && resp.status < 400 && resp.data.imgUrl) {
          const obj = {
            message: "Image has been uploaded",
            color: "info"
          };
          vm.$root.openSnackbar(obj);
          return resp.data;
        } else {
          const obj = {
            message: "Error uploading image",
            color: "error"
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async saveIndividual(val) {
      const vm = this;
      if (!vm.isOpen) return;
      vm.linearLoading++;
      let obj = {};
      obj["fieldId"] = val.id;
      if (val.inputType === "SINGLE_SELECT") {
        if (val.selected >= 0) {
          obj["value"] = val.options[val.selected].value.toString();
        }
      } else if (val.inputType === "MULTI_SELECT") {
        let selectedItem = [];
        if (val.selected) {
          for (let i of val.selected) {
            selectedItem.push(val.options[i].value);
          }
          obj["value"] = selectedItem.toString();
        }
      } else {
        obj["value"] = val.selected.toString();
      }
      if (obj) {
        if (val.gtfsId) {
          obj["gtfsId"] = val.gtfsId;
          var payload = {
            status: "NONE",
            gstatus: "DRAFT",
            garmentId: vm.garment.id,
            create: [],
            update: []
          };
          payload.update.push(obj);
        } else {
          payload = {
            status: "NONE",
            gstatus: "DRAFT",
            garmentId: vm.garment.id,
            create: [],
            update: []
          };
          payload.create.push(obj);
        }
      }
      if (payload) {
        try {
          const resp = await vm.$http.put("/garment/solo/editValue", payload);
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
      }
      if (vm.linearLoading > 0) {
        vm.linearLoading--;
      }
    },
    //     removeDuplicateData(data){
    //     if (data.length === 2) {
    //       let final = []
    //      final = final.concat(data[0].childFields)
    //       for (let val of data[1].childFields){
    //        let exist = final.filter((el) => {
    //       return el.name === data.name
    //     })
    //       if (!exist.length) {
    //           final.push(data)
    //         }
    //        }
    //        return final
    //     } else {
    //             let final = []
    //      final = final.concat(data[0].childFields)
    //       for (let val of data[1].childFields){
    //        let exist = final.filter((el) => {
    //       return el.name === data.name
    //     })
    //       if (!exist.length) {
    //           final.push(data)
    //         }
    //        }

    //        for (let val of data[2].childFields){
    //         let exist = final.filter((el) => {
    //        return el.name === data.name
    //         })
    //         if (!exist.length) {
    //           final.push(data)
    //           }
    //        }
    //        return final
    //     }
    // },
    async handleDone(status) {
      const { loading } = status;
      const vm = this;
      if (loading) {
        vm.handleDoneLoading = true;
      }
      let payload = [];
      const garmentId = vm.garment.id;
      if (vm.fields.garmentType && vm.fields.garmentType.childFields) {
        for (const element of vm.fields.garmentType.childFields) {
          const typeOF = typeof element.selected;
          if (
            typeOF !== "number" &&
            // element.selected &&
            vm.garment.status !== "DRAFT" &&
            (element.type === "DESIGN_OPTION" ||
              element.type === "BOOKEND_DESIGN_TOP" ||
              element.type === "BOOKEND_DESIGN_BOTTOM")
          ) {
            let obj = {};
            obj["fieldId"] = element.id;
            if (element.inputType === "IMAGE") {
              if (typeof element.selected === "object") {
                let uploadedImage = await vm.handleImgUpload(element.selected);
                if (uploadedImage && uploadedImage.imgUrl) {
                  obj["value"] = uploadedImage.imgUrl;
                } else {
                  obj["value"] = "";
                }
              } else if (typeof element.selected === "string") {
                obj["value"] = element.selected;
              } else {
                obj["value"] = "";
              }
            } else if (element.inputType === "MULTI_SELECT") {
              let selectedItem = [];
              if (element.selected) {
                for (let i of element.selected) {
                  selectedItem.push(element.options[i].value);
                }
                obj["value"] = selectedItem.toString();
              } else {
                obj["value"] = "";
              }
            } else if (element.inputType === "SINGLE_SELECT") {
              if (element.selected) {
                obj["value"] = element.options[
                  element.selected
                ].value.toString();
              } else {
                obj["value"] = "";
              }
            } else {
              obj["value"] = element.selected
                ? element.selected.toString()
                : "";
            }
            payload.push(obj);
          }
          // for NUMBERS with index 0
          if (
            typeOF == "number" &&
            // element.selected >= 0 &&
            vm.garment.status !== "DRAFT" &&
            (element.type === "DESIGN_OPTION" ||
              element.type === "BOOKEND_DESIGN_TOP" ||
              element.type === "BOOKEND_DESIGN_BOTTOM")
          ) {
            let obj = {};
            obj["fieldId"] = element.id;
            if (element.inputType === "IMAGE") {
              if (typeof element.selected === "object") {
                let uploadedImage = await vm.handleImgUpload(element.selected);
                if (uploadedImage && uploadedImage.imgUrl) {
                  obj["value"] = uploadedImage.imgUrl;
                } else {
                  obj["value"] = "";
                }
              } else if (typeof element.selected === "string") {
                obj["value"] = element.selected;
              } else {
                obj["value"] = "";
              }
            } else if (element.inputType === "MULTI_SELECT") {
              let selectedItem = [];
              if (element.selected >= 0) {
                for (let i of element.selected) {
                  selectedItem.push(element.options[i].value);
                }
                obj["value"] = selectedItem.toString();
              } else {
                obj["value"] = "";
              }
            } else if (element.inputType === "SINGLE_SELECT") {
              if (element.selected >= 0) {
                obj["value"] = element.options[
                  element.selected
                ].value.toString();
              } else {
                obj["value"] = "";
              }
            } else {
              obj["value"] = element.selected
                ? element.selected.toString()
                : "";
            }
            payload.push(obj);
          }
          // for status --DRAFT
          if (
            vm.garment.status == "DRAFT" &&
            (element.type === "DESIGN_OPTION" ||
              element.type === "BOOKEND_DESIGN_TOP" ||
              element.type === "BOOKEND_DESIGN_BOTTOM")
          ) {
            let obj = {};
            obj["fieldId"] = element.id;
            if (element.inputType === "IMAGE") {
              if (typeof element.selected === "object") {
                let uploadedImage = await vm.handleImgUpload(element.selected);
                if (uploadedImage && uploadedImage.imgUrl) {
                  obj["value"] = uploadedImage.imgUrl;
                } else {
                  obj["value"] = "";
                }
              } else if (typeof element.selected === "string") {
                obj["value"] = element.selected;
              } else {
                obj["value"] = "";
              }
            } else if (
              element.inputType === "MULTI_SELECT"
              // element.selected &&
              // element.selected.length
            ) {
              let selectedItem = [];
              if (element.selected && element.selected.length) {
                for (let i of element.selected) {
                  selectedItem.push(element.options[i].value);
                }
                obj["value"] = selectedItem.toString();
              } else {
                obj["value"] = "";
              }
            } else if (
              element.inputType === "SINGLE_SELECT" &&
              element.selected >= 0
            ) {
              obj["value"] =
                element.options[element.selected] &&
                element.options[element.selected].value
                  ? element.options[element.selected].value.toString()
                  : "";
            } else {
              obj["value"] = element.selected
                ? element.selected.toString()
                : "";
            }
            payload.push(obj);
          }
        }
      }
      //composite garment
      if (
        vm.fields.compositeGarmentType &&
        vm.fields.compositeGarmentType.garmentTypeData
      ) {
        for (const iterator of vm.fields.compositeGarmentType.garmentTypeData) {
          for (const element of iterator.childFields) {
            const typeOF = typeof element.selected;
            if (
              typeOF !== "number" &&
              // element.selected &&
              vm.garment.status !== "DRAFT" &&
              (element.type === "DESIGN_OPTION" ||
                element.type === "BOOKEND_DESIGN_TOP" ||
                element.type === "BOOKEND_DESIGN_BOTTOM")
            ) {
              let obj = {};
              obj["name"] = element.name;
              obj["fieldId"] = element.id;
              if (element.inputType === "IMAGE") {
                if (typeof element.selected === "object") {
                  let uploadedImage = await vm.handleImgUpload(
                    element.selected
                  );
                  if (uploadedImage && uploadedImage.imgUrl) {
                    obj["value"] = uploadedImage.imgUrl;
                  } else {
                    obj["value"] = "";
                  }
                } else if (typeof element.selected === "string") {
                  obj["value"] = element.selected;
                } else {
                  obj["value"] = "";
                }
              } else if (element.inputType === "MULTI_SELECT") {
                let selectedItem = [];
                if (element.selected) {
                  for (let i of element.selected) {
                    selectedItem.push(element.options[i].value);
                  }
                  obj["value"] = selectedItem.toString();
                } else {
                  obj["value"] = "";
                }
              } else if (element.inputType === "SINGLE_SELECT") {
                if (element.selected) {
                  obj["value"] = element.options[
                    element.selected
                  ].value.toString();
                } else {
                  obj["value"] = "";
                }
              } else {
                obj["value"] = element.selected
                  ? element.selected.toString()
                  : "";
              }
              payload.push(obj);
            }
            // for NUMBERS with index 0
            if (
              typeOF == "number" &&
              // element.selected >= 0 &&
              vm.garment.status !== "DRAFT" &&
              (element.type === "DESIGN_OPTION" ||
                element.type === "BOOKEND_DESIGN_TOP" ||
                element.type === "BOOKEND_DESIGN_BOTTOM")
            ) {
              let obj = {};
              obj["name"] = element.name;
              obj["fieldId"] = element.id;
              if (element.inputType === "IMAGE") {
                if (typeof element.selected === "object") {
                  let uploadedImage = await vm.handleImgUpload(
                    element.selected
                  );
                  if (uploadedImage && uploadedImage.imgUrl) {
                    obj["value"] = uploadedImage.imgUrl;
                  } else {
                    obj["value"] = "";
                  }
                } else if (typeof element.selected === "string") {
                  obj["value"] = element.selected;
                } else {
                  obj["value"] = "";
                }
              } else if (element.inputType === "MULTI_SELECT") {
                let selectedItem = [];
                if (element.selected >= 0) {
                  for (let i of element.selected) {
                    selectedItem.push(element.options[i].value);
                  }
                  obj["value"] = selectedItem.toString();
                } else {
                  obj["value"] = "";
                }
              } else if (element.inputType === "SINGLE_SELECT") {
                if (element.selected >= 0) {
                  obj["value"] = element.options[
                    element.selected
                  ].value.toString();
                } else {
                  obj["value"] = "";
                }
              } else {
                obj["value"] = element.selected
                  ? element.selected.toString()
                  : "";
              }
              payload.push(obj);
            }
            // for status --DRAFT
            if (
              vm.garment.status == "DRAFT" &&
              (element.type === "DESIGN_OPTION" ||
                element.type === "BOOKEND_DESIGN_TOP" ||
                element.type === "BOOKEND_DESIGN_BOTTOM")
            ) {
              let obj = {};
              obj["name"] = element.name;
              obj["fieldId"] = element.id;
              if (element.inputType === "IMAGE") {
                if (typeof element.selected === "object") {
                  let uploadedImage = await vm.handleImgUpload(
                    element.selected
                  );
                  if (uploadedImage && uploadedImage.imgUrl) {
                    obj["value"] = uploadedImage.imgUrl;
                  } else {
                    obj["value"] = "";
                  }
                } else if (typeof element.selected === "string") {
                  obj["value"] = element.selected;
                } else {
                  obj["value"] = "";
                }
              } else if (
                element.inputType === "MULTI_SELECT"
                // element.selected &&
                // element.selected.length
              ) {
                let selectedItem = [];
                if (element.selected && element.selected.length) {
                  for (let i of element.selected) {
                    selectedItem.push(element.options[i].value);
                  }
                  obj["value"] = selectedItem.toString();
                } else {
                  obj["value"] = "";
                }
              } else if (
                element.inputType === "SINGLE_SELECT" &&
                element.selected >= 0
              ) {
                obj["value"] =
                  element.options[element.selected] &&
                  element.options[element.selected].value
                    ? element.options[element.selected].value.toString()
                    : "";
              } else {
                obj["value"] = element.selected
                  ? element.selected.toString()
                  : "";
              }
              payload.push(obj);
            }
          }
        }
      }
      // if (vm.garment.status !== "DRAFT") {
      //   payload = payload.filter(el => el.value);
      // }
      if (payload && payload.length) {
        if (payload[0].name) {
          let arrayData = [];
          let duplicateData = [];
          for (let i = 0; i < payload.length; i++) {
            let flag = false;
            for (let j = 0; j < payload.length; j++) {
              if (payload[i].name === payload[j].name && i !== j) {
                flag = true;
                break;
              }
            }
            if (!flag) {
              arrayData.push(payload[i]);
            } else {
              duplicateData.push(payload[i]);
              flag = false;
            }
          }
          let denominator = 0;
          for (let k = 0; k < duplicateData.length; k++) {
            if (duplicateData[k].name === "garment number") {
              denominator++;
            }
          }
          payload = arrayData;
          for (let i = 0; i < duplicateData.length / denominator; i++) {
            payload.push(duplicateData[i]);
          }
        }
        payload.map(mapel => {
          vm.gtfsData.forEach(gtfsel => {
            if (gtfsel.fieldId === mapel.fieldId) {
              mapel["gtfsId"] = gtfsel.id;
            }
            return mapel;
          });
        });
        const isValAvailable = payload.filter(el => el.value);
        const data = {
          status: "NONE",
          gstatus: isValAvailable.length ? "DRAFT" : "NONE",
          garmentId: vm.garment.id,
          create: [],
          update: []
        };
        const resp = await vm.getGTFS();
        if (resp && resp.length) {
          let filterData = payload.filter(el => !el.gtfsId);
          data.update = payload.filter(el => el.gtfsId);
          for (let i = 0; i < filterData.length; i++) {
            let flag = false;
            for (let j = 0; j < resp.length; j++) {
              if (filterData[i].fieldId == resp[j].fieldId) {
                flag = true;
                break;
              }
            }
            if (!flag) {
              data.create.push(filterData[i]);
              flag = false;
            }
          }
        } else {
          data.create = payload.filter(el => !el.gtfsId);
          data.update = payload.filter(el => el.gtfsId);
        }
        try {
          const resp = await vm.$http.put("/garment/assignValue", data);
          // Form is empty
          const obj = {
            message: isValAvailable.length
              ? "Garment details updated"
              : "Form is empty",
            color: "info"
          };
          if (loading) {
            vm.$root.openSnackbar(obj);
            vm.close();
          }
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
      } else {
        if (loading) {
          const obj = {
            message: "Form is empty",
            color: "info"
          };
          vm.$root.openSnackbar(obj);
          vm.close();
        }
      }
      vm.handleDoneLoading = false;
    }
  },
  filters
};
</script>
<style lang="scss" scoped src="../../../scss/formmodal.scss"></style>
