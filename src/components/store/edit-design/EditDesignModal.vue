<template>
  <v-row justify="center">
    <v-dialog
      v-model="isOpen"
      persistent
      :activator="activator"
      content-class="modal-editDesign"
      fullscreen
      hide-overlay
    >
      <v-card>
        <v-toolbar>
          <v-toolbar-title>Edit Design</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-toolbar-items>
            <v-btn
              text
              color="primary"
              :loading="handleDoneLoading"
              @click="handleDone()"
              >Done</v-btn
            >
          </v-toolbar-items>
        </v-toolbar>
        <v-row no-gutters>
          <v-col class="container-left">
            <div v-for="(cf, index) in childFields" :key="index">
              <v-list-item
                :class="{ 'list-active': index === item }"
                @click="selectedItem(cf, index)"
              >
                <v-list-item-content>
                  <v-list-item-title class="d-flex justify-space-between">
                    <span
                      class="d-block text-capitalize"
                      :class="{ 'list--item-white': index === item }"
                      >{{ cf.name }}</span
                    >
                    <span
                      class="d-block"
                      :class="{ 'list--item-white': index === item }"
                      >{{ cf | isSelected }}</span
                    >
                  </v-list-item-title>
                </v-list-item-content>
              </v-list-item>
              <v-divider></v-divider>
            </div>
          </v-col>
          <v-col class="container-right">
            <div v-if="selectedChildElement">
              <h4 class="pl-10 py-6 text-capitalize">
                {{ selectedChildElement.name }}
              </h4>
              <component
                v-if="showComponent"
                :is="isComponent"
                :item="selectedChildElement"
                @update="updateItem"
              />
            </div>
            <div v-else>Please select an item</div>
            <div class="floating-btn">
              <v-btn fab @click="previousItem()">
                <v-icon dark>mdi-chevron-left</v-icon>
              </v-btn>
              <v-btn class="ml-12" fab @click="nextItem()">
                <v-icon dark>mdi-chevron-right</v-icon>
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
    EditDesignSelectNumeric
  },
  data() {
    return {
      isOpen: false,
      item: 0,
      selectedChildElement: null,
      isComponent: null,
      handleDoneLoading: false,
      showComponent: true
    };
  },
  watch: {
    item(index) {
      this.selectedChildElement = this.childFields[index];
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
  mounted() {
    this.setDefault();
  },
  beforeDestroy() {
    this.resetDocScroll();
  },
  computed: {
    childFields() {
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.form.garmentType.childFields.length
      ) {
        return this.garment.form.garmentType.childFields.filter(
          el => el.type === "DESIGN_OPTION"
        );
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
    selectedItem(val, index) {
      this.item = index;
    },
    nextItem() {
      if (this.item < this.childFields.length - 1) {
        this.item++;
      }
    },
    previousItem() {
      if (this.item > 0) {
        this.item--;
      }
    },
    setDefault() {
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.form.garmentType.childFields.length
      ) {
        this.selectedChildElement = this.childFields[0];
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
      const imagetobeuploaded = vm.garment.form.garmentType.childFields.find(
        element => {
          return element.inputType === "IMAGE";
        }
      );
      if (imagetobeuploaded && imagetobeuploaded.selected) {
        var uploadedImage = await vm.handleImgUpload(
          imagetobeuploaded.selected
        );
      }
      let payload = [];
      const garmentId = vm.garment.id;
      vm.garment.form.garmentType.childFields.forEach(element => {
        const typeOF = typeof element.selected;
        if (
          typeOF !== "number" &&
          element.selected &&
          vm.garment.status !== "DRAFT" &&
          element.type === "DESIGN_OPTION"
        ) {
          let obj = {};
          obj["garmentId"] = garmentId;
          obj["fieldId"] = element.id;
          if (element.inputType === "IMAGE") {
            if (uploadedImage && uploadedImage.imgUrl) {
              obj["value"] = uploadedImage.imgUrl;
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
            obj["value"] = element.selected.toString();
          }
          payload.push(obj);
        }
        // for NUMBERS with index 0
        if (
          typeOF == "number" &&
          element.selected >= 0 &&
          vm.garment.status !== "DRAFT" &&
          element.type === "DESIGN_OPTION"
        ) {
          let obj = {};
          obj["garmentId"] = garmentId;
          obj["fieldId"] = element.id;
          if (element.inputType === "IMAGE") {
            if (uploadedImage && uploadedImage.imgUrl) {
              obj["value"] = uploadedImage.imgUrl;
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
            obj["value"] = element.selected.toString();
          }
          payload.push(obj);
        }
        // for status --DRAFT
        if (vm.garment.status == "DRAFT" && element.type === "DESIGN_OPTION") {
          let obj = {};
          obj["garmentId"] = garmentId;
          obj["fieldId"] = element.id;
          if (element.inputType === "IMAGE") {
            if (uploadedImage && uploadedImage.imgUrl) {
              obj["value"] = uploadedImage.imgUrl;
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
      });
      if (vm.garment.status !== "DRAFT") {
        payload = payload.filter(el => el.value);
      }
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
      vm.handleDoneLoading = false;
    }
  },
  filters
};
</script>
<style lang="scss">
.modal-addOrder {
  width: 25% !important;
  @media screen and (max-width: 1200px) {
    width: 45% !important;
  }
  @media screen and (max-width: 600px) {
    width: 90% !important;
  }
}
.container-left {
  height: 90vh;
  background: #f3f3f3;
  border-right: 1px solid #7a7a7a;
  overflow-y: scroll;
}
.container-right {
  height: 90vh;
  background: #f3f3f3;
}
.floating-btn {
  bottom: 50px;
  right: 30px;
  position: absolute;
}
.list-active {
  background: #193655;
}
.list--item-white {
  color: #fff;
}
</style>

<style scoped lang="scss"></style>
