<template>
  <v-row justify="center">
    <v-dialog
      v-model="isOpen"
      persistent
      :activator="activator"
      content-class="modal-editMeasurement"
      fullscreen
      hide-overlay
    >
      <v-card class="rounded-0">
        <v-toolbar>
          <v-toolbar-title>Edit Measurements</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            class="white--text"
            :loading="loading"
            @click="handleDone()"
          >
            Save and Close
          </v-btn>
        </v-toolbar>
        <v-row no-gutters>
          <v-col class="container-left">
            <v-list
              class="py-0"
              flat
              v-for="(cf, index) in childFields"
              :key="index"
            >
              <!--Sticky Header-->
              <div class="stickyHeader text-h5">
                {{ cf.name }} <span>{{ cf.manufacturer.name }}</span>
              </div>
              <v-list-item-group color="primary">
                <v-list-item
                  :class="{ 'list-active': cfsubitem.tid === item }"
                  @click="selectedItem(cfsubitem)"
                  v-for="(cfsubitem, i) in cf.form"
                  :key="i"
                >
                  <v-list-item-content>
                    <v-list-item-title class="d-flex justify-space-between">
                      <span
                        class="d-block text-capitalize"
                        :class="{ 'list--item-white': cfsubitem.tid === item }"
                        >{{ cfsubitem.name }}</span
                      >
                      <span
                        class="d-block"
                        :class="{ 'list--item-white': cfsubitem.tid === item }"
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
              <!--Item Heading-->
              <div class="pl-5 pt-5 pb-0 text-capitalize text-h6">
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
              <v-btn large fab @click="previousItem()">
                <v-icon size="35">mdi-chevron-left</v-icon>
              </v-btn>
              <v-btn large class="ml-12" fab @click="nextItem()">
                <v-icon size="35">mdi-chevron-right</v-icon>
              </v-btn>
            </div>
          </v-col>
        </v-row>
      </v-card>
      <v-overlay :value="loading">
        <v-progress-circular indeterminate size="64"></v-progress-circular>
      </v-overlay>
    </v-dialog>
  </v-row>
</template>

<script>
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
  name: "EditMeasurementModal",
  mixins: [mixin],
  props: {
    activator: String,
    garment: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  components: {
    EditDesignSelectField,
    EditDesignMultipleSelectField,
    EditDesignSingleLineTextField,
    EditDesignUploadPhoto,
    EditDesignSelectBoolean,
    EditDesignSelectNumeric,
    EditDesignTextArea
  },
  data() {
    return {
      isOpen: false,
      item: 0,
      selectedChildElement: null,
      isComponent: null,
      tcounter: 0,
      showComponent: true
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
    garment() {
      this.setDefault();
    },
    isOpen(isOpened) {
      if (isOpened) {
        this.preventDocScroll();
      } else {
        this.resetDocScroll();
      }
    }
  },
  beforeDestroy() {
    this.resetDocScroll();
  },
  created() {
    window.addEventListener("keyup", event => {
      const vm = this;
      if (event.keyCode === 13) {
        vm.nextItem();
      }
    });
  },
  computed: {
    childFields() {
      const vm = this;
      if (this.garment && this.garment.length) {
        let tcounter = 0;
        this.garment.forEach(element => {
          return element.form.map(el => {
            el["tid"] = tcounter++;
          });
        });
        vm.tcounter = tcounter;
        return this.garment;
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
    handleDone() {
      this.$emit("done", this.garment);
    },
    updateItem(val) {
      this.$forceUpdate();
    }
  },
  filters
};
</script>

<style lang="scss" scoped>
.v-toolbar {
  position: relative;
  z-index: 2;
}
.container-left {
  height: calc(100vh - 64px);
  background: #fff;
  border-right: 1px solid #d0d0d0;
  overflow-y: scroll;
  display: flex;
  flex-direction: column;
}
.container-right {
  height: calc(100vh - 64px);
  /*background: #f3f3f3;*/
}
.floating-btn {
  bottom: 50px;
  right: 30px;
  position: absolute;
}
.list-active {
  background: var(--v-primary-base) !important;
}
.list--item-white {
  color: #fff;
}
.v-list-item {
  border-bottom: 1px #eaeaea solid;
}
.stickyHeader {
  position: -webkit-sticky;
  position: sticky;
  background: #f1f1f1;
  z-index: 1;
  top: 0;
  padding: 8px 0 6px 15px;
  text-transform: capitalize;
  -webkit-box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.4);
  -moz-box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.4);
  box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.4);
}
.stickyHeader span {
  font-size: 12px;
  font-weight: 300;
}
</style>
