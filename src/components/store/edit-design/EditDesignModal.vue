<template>
  <v-row justify="center">
    <v-dialog
      v-model="isOpen"
      persistent
      :activator="activator"
      content-class="modal-editDesign"
      max-width="1185"
    >
      <v-card class="rounded-0">
        <v-toolbar color="secondary" class="elevation-2">
          <v-toolbar-title class="white--text">Edit Design</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn
            color="white"
            :loading="handleDoneLoading"
            @click="handleDone()"
            >Save and Close</v-btn
          >
        </v-toolbar>
        <v-row no-gutters>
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
              <v-list-item-group color="primary">
                <v-list-item
                  class="px-7"
                  :class="{ 'list-active': cfsubitem.tid === item }"
                  @click="selectedItem(cfsubitem)"
                  v-for="(cfsubitem, i) in cf.form"
                  :key="i"
                >
                  <v-list-item-content>
                    <v-list-item-title class="d-flex justify-space-between">
                      <span
                        class="d-block text-capitalize"
                        :class="[
                          cfsubitem.tid === item
                            ? 'list--text-selected'
                            : 'list--text-default'
                        ]"
                        >{{ cfsubitem.name }}</span
                      >
                      <span
                        class="d-block"
                        :class="[
                          cfsubitem.tid === item
                            ? 'list--text-selected'
                            : 'list--text-default'
                        ]"
                        >{{ cfsubitem | isSelected }}</span
                      >
                    </v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </v-list-item-group>
            </v-list>
          </v-col>
          <v-col class="container-right grey lighten-4">
            <div v-if="selectedChildElement">
              <!--Field Headings-->
              <div
                class="pl-6 pt-7 pb-2 text-capitalize text-h5 grey--text text--darken-4"
              >
                {{ selectedChildElement.name }}
              </div>
              <component
                v-if="showComponent"
                :is="isComponent"
                :item="selectedChildElement"
                @update="updateItem"
              />
            </div>
            <div v-else>Please select an item</div>
            <div class="floating-btn">
              <v-btn fab large color="white" @click="previousItem()">
                <v-icon size="35">mdi-chevron-left</v-icon>
              </v-btn>
              <v-btn class="ml-8" fab large color="white" @click="nextItem()">
                <v-icon size="35">mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </v-col>
        </v-row>
      </v-card>
      <v-overlay :value="handleDoneLoading">
        <v-progress-circular indeterminate size="64"></v-progress-circular>
      </v-overlay>
    </v-dialog>
  </v-row>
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
      tcounter: 0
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
      if (event.keyCode === 13) {
        vm.nextItem();
      }
    });
  },
  mounted() {
    this.setDefault();
  },
  beforeDestroy() {
    this.resetDocScroll();
  },
  computed: {
    childFields() {
      const vm = this;
      if (
        vm.garment &&
        Object.keys(vm.garment).length &&
        vm.garment.form.garmentType.childFields.length
      ) {
        let tcounter = 0;
        const filteredBT = vm.garment.form.garmentType.childFields.filter(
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
        const filteredCf = vm.garment.form.garmentType.childFields.filter(
          el => el.type === "DESIGN_OPTION"
        );
        const filteredBB = vm.garment.form.garmentType.childFields.filter(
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
        const actualCf = [{ header: "Custom Form", form: filteredCf }];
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
            color: "success"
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
    async handleDone() {
      const vm = this;
      vm.handleDoneLoading = true;
      let payload = [];
      const garmentId = vm.garment.id;
      for (const element of vm.garment.form.garmentType.childFields) {
        const typeOF = typeof element.selected;
        if (
          typeOF !== "number" &&
          element.selected &&
          vm.garment.status !== "DRAFT" &&
          (element.type === "DESIGN_OPTION" ||
            element.type === "BOOKEND_DESIGN_TOP" ||
            element.type === "BOOKEND_DESIGN_BOTTOM")
        ) {
          let obj = {};
          obj["garmentId"] = garmentId;
          obj["fieldId"] = element.id;
          if (element.inputType === "IMAGE") {
            if (typeof element.selected === "object") {
              let uploadedImage = await vm.handleImgUpload(element.selected);
              if (uploadedImage && uploadedImage.imgUrl) {
                obj["value"] = uploadedImage.imgUrl;
              } else {
                obj["value"] = null;
              }
            } else if (typeof element.selected === "string") {
              obj["value"] = element.selected;
            } else {
              obj["value"] = null;
            }
          } else if (element.inputType === "MULTI_SELECT") {
            let selectedItem = [];
            for (let i of element.selected) {
              selectedItem.push(element.options[i].value);
            }
            obj["value"] = selectedItem.toString();
          } else if (element.inputType === "SINGLE_SELECT") {
            obj["value"] = element.options[element.selected].value.toString();
          } else {
            obj["value"] = element.selected ? element.selected.toString() : "";
          }
          payload.push(obj);
        }
        // for NUMBERS with index 0
        if (
          typeOF == "number" &&
          element.selected >= 0 &&
          vm.garment.status !== "DRAFT" &&
          (element.type === "DESIGN_OPTION" ||
            element.type === "BOOKEND_DESIGN_TOP" ||
            element.type === "BOOKEND_DESIGN_BOTTOM")
        ) {
          let obj = {};
          obj["garmentId"] = garmentId;
          obj["fieldId"] = element.id;
          if (element.inputType === "IMAGE") {
            if (typeof element.selected === "object") {
              let uploadedImage = await vm.handleImgUpload(element.selected);
              if (uploadedImage && uploadedImage.imgUrl) {
                obj["value"] = uploadedImage.imgUrl;
              } else {
                obj["value"] = null;
              }
            } else if (typeof element.selected === "string") {
              obj["value"] = element.selected;
            } else {
              obj["value"] = null;
            }
          } else if (element.inputType === "MULTI_SELECT") {
            let selectedItem = [];
            for (let i of element.selected) {
              selectedItem.push(element.options[i].value);
            }
            obj["value"] = selectedItem.toString();
          } else if (element.inputType === "SINGLE_SELECT") {
            obj["value"] = element.options[element.selected].value.toString();
          } else {
            obj["value"] = element.selected ? element.selected.toString() : "";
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
          obj["garmentId"] = garmentId;
          obj["fieldId"] = element.id;
          if (element.inputType === "IMAGE") {
            if (typeof element.selected === "object") {
              let uploadedImage = await vm.handleImgUpload(element.selected);
              if (uploadedImage && uploadedImage.imgUrl) {
                obj["value"] = uploadedImage.imgUrl;
              } else {
                obj["value"] = null;
              }
            } else if (typeof element.selected === "string") {
              obj["value"] = element.selected;
            } else {
              obj["value"] = null;
            }
          } else if (
            element.inputType === "MULTI_SELECT" &&
            element.selected &&
            element.selected.length
          ) {
            let selectedItem = [];
            for (let i of element.selected) {
              selectedItem.push(element.options[i].value);
            }
            obj["value"] = selectedItem.toString();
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
            obj["value"] = element.selected ? element.selected.toString() : "";
          }
          payload.push(obj);
        }
      }
      if (vm.garment.status !== "DRAFT") {
        payload = payload.filter(el => el.value);
      }
      if (payload && payload.length) {
        try {
          const resp = await vm.$http.put("/garment/assignValue", {
            data: payload,
            status: "DRAFT"
          });
          const obj = {
            message: "Update success",
            color: "success"
          };
          vm.$root.openSnackbar(obj);
          vm.close();
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
      } else {
        const obj = {
          message: "Nothing was saved, Form fields were empty!",
          color: "blue"
        };
        vm.$root.openSnackbar(obj);
        vm.close();
      }
      vm.handleDoneLoading = false;
    }
  },
  filters
};
</script>
<style lang="scss">
.v-toolbar {
  position: relative;
  z-index: 2;
}
.container-left {
  height: calc(100vh - 150px);
  background: #fff;
  border-right: 1px solid #d0d0d0;
  overflow-y: scroll;
  display: flex;
  flex-direction: column;
}
.container-right {
  height: auto;
  /*background: #f3f3f3;*/
}
.floating-btn {
  bottom: 40px;
  left: calc(50% + 30px);
  position: absolute;
}
.list-active {
  background: #d9e6f1; /*var(--v-primary-base) !important;*/
}
.list--text-selected {
  color: (--v-primary-base) !important;
}
.list--text-default {
  color: inherit !important;
}
.v-list-item {
  border-bottom: 1px #eaeaea solid;
}
.v-list-item:nth-last-of-type(1) {
  border-bottom: none;
}
.stickyHeader {
  border-top: #e8e8e8 solid 1px;
  border-bottom: #e8e8e8 solid 1px;
  position: -webkit-sticky;
  position: sticky;
  background: #f8f8f8;
  z-index: 1;
  top: 0;
  padding: 30px 0 15px;
  text-transform: uppercase;
  letter-spacing: 0.07rem;
  color: #333;
  font-weight: 400;
  font-size: 0.9rem;
  color: #636363;
}
.v-list-item__title > span {
  font-size: 0.9rem;
}
.v-list-item__title {
  overflow: visible !important;
}
</style>
