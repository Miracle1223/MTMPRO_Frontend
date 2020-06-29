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
            <v-btn text color="primary" :loading="handleDoneLoading" @click="handleDone()">Done</v-btn>
          </v-toolbar-items>
        </v-toolbar>
        <v-row no-gutters>
          <v-col class="container-left">
            <div v-for="(cf, index) in childFields" :key="index">
              <v-list-item
                :class="{'list-active': index === item }"
                @click="selectedItem(cf, index)"
              >
                <v-list-item-content>
                  <v-list-item-title class="d-flex justify-space-between">
                    <span
                      class="d-block"
                      :class="{'list--item-white': index === item }"
                    >{{ cf.name }}</span>
                    <span
                      class="d-block"
                      :class="{'list--item-white': index === item }"
                    >{{ cf | setSelected }}</span>
                  </v-list-item-title>
                </v-list-item-content>
              </v-list-item>
              <v-divider></v-divider>
            </div>
          </v-col>
          <v-col class="container-right">
            <div v-if="selectedChildElement">
              <h4
                class="pl-10 py-6"
              >{{selectedChildElement.name}} - {{selectedChildElement.inputType}}</h4>
              <component :is="isComponent" :item="selectedChildElement" @update="updateItem" />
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
export default {
  name: "EditDesignModal",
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
      handleDoneLoading: false
    };
  },
  watch: {
    item(index) {
      this.selectedChildElement = this.childFields[index];
      this.setComponent();
    }
  },
  mounted() {
    this.setDefault();
  },
  computed: {
    childFields() {
      if (
        this.garment &&
        Object.keys(this.garment).length &&
        this.garment.form.garmentType.childFields.length
      ) {
        console.log(this.garment.form.garmentType.childFields);
        return this.garment.form.garmentType.childFields;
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
        this.selectedChildElement = this.garment.form.garmentType.childFields[0];
        this.setComponent();
      }
    },
    setComponent() {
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
        const obj = {
          message: "Image has been uploaded",
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        return resp.data;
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
      const uploadedImage = await vm.handleImgUpload(
        imagetobeuploaded.selected
      );
      if (uploadedImage && uploadedImage.imgUrl) {
        let payload = [];
        const garmentId = vm.garment.id;
        vm.garment.form.garmentType.childFields.forEach(element => {
          if (element.selected) {
            let obj = {};
            obj["garmentId"] = garmentId;
            obj["fieldId"] = element.id;
            obj["usesMaster"] = false;
            if (element.inputType === "IMAGE") {
              obj["value"] = uploadedImage.imgUrl;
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
        });
        try {
          const resp = await vm.$http.put("/garment/assignValue", { data: payload });
          const obj = {
            message: "Update success",
            color: "success"
          };
          vm.$root.openSnackbar(obj);
          console.log(resp.data);
          vm.close()
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
      }
      vm.handleDoneLoading = false;
    }
  },
  filters: {
    setSelected(value) {
      const valType = typeof value.selected;
      if (value && value.selected) {
        if (
          valType === "object" &&
          Object.keys(value.selected).length &&
          value.inputType !== "IMAGE"
        ) {
          return "Selected";
        }
        if (
          valType === "object" &&
          value.inputType === "IMAGE" &&
          value.selected.size
        ) {
          return "Selected";
        }
        if (valType === "boolean" && value.selected) {
          return "Selected";
        }
        if (valType === "number" && value.selected > 0) {
          return "Selected";
        }
        if (valType === "string" && value.selected) {
          return "Selected";
        }
        return "--";
      } else if (value && value.inputType === "SINGLE_SELECT" && value.selected === 0) {
        return 'Selected'
      } else {
        return "--";
      }
    }
  }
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
