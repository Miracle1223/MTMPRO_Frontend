<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="1185"
    class="mobile-expand"
  >
    <v-card>
      <v-toolbar
        class="elevation-2"
        :height="$vuetify.breakpoint.smAndUp ? 54 : ''"
        :dense="$vuetify.breakpoint.xs"
      >
        <v-toolbar-title :class="{ 'ml-3': $vuetify.breakpoint.smAndUp }"
          >Edit Measurements
        </v-toolbar-title>
        <v-spacer></v-spacer>

        <v-toolbar-items class="mr-3 d-none d-sm-flex">
          <div class="autosave d-flex align-center" v-if="!previewMode">
            <span class="mr-2">Autosave</span>
            <v-icon size="24" color="grey" v-if="linearLoading > 0">
              mdi-cloud-sync
            </v-icon>
            <v-icon size="24" v-else>
              mdi-cloud-check
            </v-icon>
          </div>
          <div class="autosave d-flex align-center" v-else>
            <span class="mr-2">Preview Mode</span>
          </div>
        </v-toolbar-items>
        <!-- <v-btn
          :outlined="isZoomed"
          :color="isZoomed ? 'primary' : ''"
          :depressed="!isZoomed"
          @click="clickZoom"
          class="mr-3 d-none d-sm-flex"
        >
          <v-icon v-if="!isZoomed" left>mdi-magnify-plus</v-icon>
          <v-icon v-else left>mdi-magnify-minus</v-icon>
          Zoom
        </v-btn> -->
        <v-btn
          v-if="!previewMode"
          color="primary"
          @click="handleDone({ loading: true })"
          :loading="loading"
          depressed
        >
          Done
        </v-btn>
        <v-btn v-else depressed color="primary" @click="closeModalPreview">
          Exit Preview
        </v-btn>
      </v-toolbar>
      <v-row no-gutters>
        <!--left container-->
        <v-col
          class="container-left col-md-5 measurements
        "
        >
          <!-- Search Bar -->
          <div class="search-wrapper d-flex align-center flex-row">
            <div class="d-flex" style="flex: auto">
              <form autocomplete="off" class="d-flex" style="flex: auto">
                <v-text-field
                  solo
                  flat
                  style="flex: auto"
                  clearable
                  ref="searchFields"
                  prepend-inner-icon="mdi-magnify"
                  @keydown.ctrl.70="focusSearch"
                  class="search"
                  hide-details
                  placeholder="Search"
                  v-model="searchFields"
                  v-on:keydown.enter.prevent
                ></v-text-field>
              </form>
              <!-- <v-chip
              v-if="
                displaySearchHint &&
                  !searchFields &&
                  $vuetify.breakpoint.mdAndUp
              "
              class="keyboard-hint grey--text"
              color="grey lighten-4"
              small
              label
              >Ctrl + F
            </v-chip> -->
            </div>
            <!-- Check Botton -->
            <v-btn
              depressed
              small
              v-model="checkForm"
              :text="checkForm ? false : true"
              :color="checkForm ? 'error' : ''"
              class="mr-6 ml-10"
              :class="checkForm ? '' : 'primary--text'"
              @click="checkForm = !checkForm"
            >
              <v-icon size="19" left>mdi-check-underline</v-icon>Blank
              Fields</v-btn
            >
          </div>
          <div class="scrollbox custom-scroll" ref="scrollbox">
            <div :class="{ zoomed: isZoomed }">
              <v-list
                class="py-0"
                flat
                v-for="(cf, index) in childFields"
                :key="index"
              >
                <!-- property added in childFields to determine if section contains any fields that match search condition -->
                <template v-if="cf.sectionContainsRequiredFields">
                  <!--sticky header-->
                  <v-card-title class="stickyHeader pl-7">
                    {{ cf.name }}
                    <v-card-text
                      class="pa-0 grey--text ml-5"
                      style="width: fit-content; margin-bottom: -3px"
                      v-if="cf.manufacturer"
                      >{{ cf.manufacturer.showName }}</v-card-text
                    >
                  </v-card-title>

                  <!-- list item -->
                  <template v-for="(cfsubitem, i) in cf.form">
                    <!-- property added in childFields to determine if field matches search condition -->
                    <template v-if="cfsubitem.toShow">
                      <v-list-item
                        class="px-7 d-block"
                        :class="[
                          cfsubitem.tid === item ? 'active-form-item' : ''
                        ]"
                        @click="selectedItem(cfsubitem)"
                        :key="i"
                        :ripple="{ class: `primary--text` }"
                        @keydown.enter="nextItem()"
                      >
                        <div
                          class="scroll-target"
                          :ref="'scroll-to-' + cfsubitem.tid"
                        ></div>

                        <!-- field content -->
                        <div class="d-flex">
                          <v-list-item-content class="align-self-start">
                            <div class="text-capitalize label">
                              {{ cfsubitem.name }}
                              <span
                                v-if="cfsubitem.required"
                                class="asterisk"
                                style="margin-left:-1px;"
                              >
                                *
                              </span>
                            </div>
                          </v-list-item-content>
                          <v-list-item-content>
                            <span
                              v-if="
                                cfsubitem.inputType === 'IMAGE' &&
                                  cfsubitem.selected
                              "
                              ><v-icon size="20"
                                >mdi-checkbox-marked-outline</v-icon
                              ></span
                            >
                            <span class="form-value" v-else>{{
                              cfsubitem | isSelected
                            }}</span>
                            <v-scale-transition origin="center">
                              <div
                                v-if="
                                  (!cfsubitem.selected ||
                                    (Array.isArray(cfsubitem.selected) &&
                                      !cfsubitem.selected.length)) &&
                                    cfsubitem.required &&
                                    cfsubitem.selected !== 0 &&
                                    checkForm == true
                                "
                                :class="{ 'required-shake': requiredShake }"
                                style="position:absolute; top: 15px;"
                                :style="
                                  $vuetify.breakpoint.xs ? 'right: 27px' : ''
                                "
                              >
                                <v-icon size="18" color="error"
                                  >mdi-alert-circle</v-icon
                                >
                              </div></v-scale-transition
                            >
                          </v-list-item-content>
                        </div>
                      </v-list-item>
                    </template>
                  </template>
                </template>
              </v-list>
            </div>
          </div>
        </v-col>

        <!-- right container -->
        <v-col
          class="container-right col-md-7 custom-scroll"
          :class="$vuetify.breakpoint.smAndUp ? 'background' : 'white'"
        >
          <div
            v-if="selectedChildElement"
            :class="{ zoomed: isZoomed }"
            class="scrollbox-right custom-scroll"
          >
            <!--field card-->
            <v-card
              :outlined="$vuetify.breakpoint.smAndUp"
              :flat="$vuetify.breakpoint.xs"
              class="px-2 pt-3 pb-4"
              :class="
                $vuetify.breakpoint.xs
                  ? 'ma-0 rounded-0'
                  : $vuetify.breakpoint.sm
                  ? 'mt-5 mx-5 pad-bottom'
                  : 'mt-12 mx-12 pad-bottom'
              "
            >
              <v-card-title class="text-capitalize headline pb-7">
                {{ selectedChildElement.name }}
              </v-card-title>
              <v-card-text>
                <component
                  v-if="showComponent"
                  :is="isComponent"
                  :item="selectedChildElement"
                  @update="updateItem"
                  @beforeExit="saveIndividual"
                  @focus="istaf = true"
                  @blur="istaf = false"
                />
              </v-card-text>
            </v-card>
          </div>
          <div v-else>Please select an item</div>
        </v-col>

        <!-- floating button -->
        <div class="floating-btn">
          <v-btn
            class="primary--text elevation-10"
            fab
            large
            color="white"
            @click="previousItem()"
            v-ripple="{ class: `primary--text`, center: true }"
          >
            <!-- <v-icon size="35">mdi-chevron-up</v-icon> -->
            Prev
          </v-btn>
          <v-btn
            class="ml-6 primary--text elevation-10"
            fab
            large
            color="white"
            @click="nextItem()"
            v-ripple="{ class: `primary--text`, center: true }"
          >
            <!-- <v-icon size="35">mdi-chevron-down</v-icon> -->
            Next
          </v-btn>
        </div>
      </v-row>
    </v-card>

    <!-- <v-overlay :value="loading">
			<v-progress-circular indeterminate size="64"></v-progress-circular>
		</v-overlay> -->
  </v-dialog>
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
    },
    linearLoading: {
      type: Number,
      default: 0
    },
    previewMode: {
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
      checkForm: false,
      requiredShake: false,
      isOpen: false,
      item: 0,
      selectedChildElement: null,
      isComponent: null,
      tcounter: 0,
      showComponent: true,
      istaf: false,
      isZoomed: false,
      searchFields: "",
      displaySearchHint: true,
      clickedSelected: false
    };
  },
  watch: {
    item(index) {
      const vm = this;
      let dataArray = JSON.parse(JSON.stringify(this.garment));
      if (this.searchFields) {
        const lowerSearch = this.searchFields.toLowerCase();
        dataArray.forEach(el => {
          el.form = el.form.filter(field =>
            field.name.toLowerCase().includes(lowerSearch)
          );
        });
      }
      if (vm.checkForm) {
        dataArray.forEach(el => {
          el.form = el.form.filter(
            field => !field.selected && field.selected !== 0
          );
        });
      }
      if (!this.clickedSelected) {
        dataArray.forEach(element => {
          let founditem = element.form.find(el => el.tid === index);
          if (founditem) {
            if (
              founditem.inputType === ("MULTI_SELECT" || "SINGLE_SELECT") &&
              founditem.selected
            ) {
              founditem.selected = founditem.selected.filter(
                value => !Number.isNaN(value)
              );
            }
            this.selectedChildElement = founditem;
          }
        });
        this.setComponent();
        if (index < this.tcounter - 1) {
          this.$vuetify.goTo(this.$refs[`scroll-to-${index}`][0], {
            // container: ".scrollbox",
            container: vm.$refs.scrollbox,
            easing: "easeOutQuad"
          });
          // this.$refs.scrollbox.scrollTop = 57.5 * index;
        }
      } else {
        if (index < this.tcounter - 1) {
          this.$vuetify.goTo(this.$refs[`scroll-to-${index}`][0], {
            container: ".scrollbox",
            easing: "easeOutQuad"
          });
          //     this.$refs.scrollbox.scrollTop = 57.5 * index;
        }
        this.clickedSelected = false;
      }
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
  mounted() {
    this.setDefault();
    window.addEventListener("keydown", this.focusSearch);
  },
  beforeDestroy() {
    this.resetDocScroll();
    window.removeEventListener("keyup", null);
    window.removeEventListener("keydown", this.focusSearch);
  },
  created() {
    window.addEventListener("keydown", event => {
      const vm = this;
      if (event.keyCode == 40 && !vm.istaf) {
        vm.nextItem();
      } else if (event.keyCode == 38 && !vm.istaf) {
        vm.previousItem();
      } else if (event.key == "Enter" && !vm.istaf) {
        vm.nextItem();
      } else if (event.key == "Tab" && !vm.istaf) {
        if (this.isOpen == true) {
          //this causes all other events to stop
          event.preventDefault();
        } else if (event.key == "Tab") {
          return true;
        }
        if (event.shiftKey) {
          vm.previousItem();
        } else {
          vm.nextItem();
        }
      }
    });
  },
  computed: {
    childFields() {
      const vm = this;
      if (this.garment && this.garment.length) {
        // this detaches objects.. with the way the rest of the component is written, this cant happen
        // let measurementData = JSON.parse(JSON.stringify(vm.garment));
        let measurementData = vm.garment;
        const lowerSearch = vm.searchFields
          ? vm.searchFields.toLowerCase()
          : null;
        let tcounter = 0;
        measurementData.forEach(el => {
          let sectionContainsRequiredFields = false;
          if (vm.searchFields) {
            el.form.forEach(field => {
              field.toShow = field.name.toLowerCase().includes(lowerSearch);
              if (vm.checkForm && (field.selected || field.selected === 0)) {
                field.toShow = false;
              }
              if (field.toShow) {
                sectionContainsRequiredFields = true;
                field.tid = tcounter;
                tcounter += 1;
              }
            });
          } else {
            el.form.forEach(field => {
              field.toShow = true;
              if (vm.checkForm && (field.selected || field.selected === 0)) {
                field.toShow = false;
              }
              if (field.toShow) {
                sectionContainsRequiredFields = true;
                field.tid = tcounter;
                tcounter += 1;
              }
            });
          }
          el.sectionContainsRequiredFields = sectionContainsRequiredFields;
        });

        // old code -- need to delete at some point

        // if (el.form && el.form.length) {
        //   filteredData.push(el);
        // }
        // el.form = el.form.filter(field =>
        //   field.name.toLowerCase().includes(lowerSearch)
        // );
        // if (el.form && el.form.length) {
        //   filteredData.push(el);
        // }

        // old code -- need to delete at some point
        // let tcounter = 0;
        // measurementData.forEach(element => {
        //   return element.form.map(el => {
        //     el["tid"] = tcounter++;
        //   });
        // });
        vm.tcounter = tcounter;
        return measurementData;
      } else {
        return [];
      }
    }
  },
  methods: {
    requiredShakeIcon(item) {
      //cfsubitem
      item.requiredShake = true;
      setTimeout(() => {
        item.requiredShake = false;
      }, 1000);
    },
    focusSearch(e) {
      if (!this.$refs.searchFields) return;
      const inputText = this.$refs.searchFields.$el.querySelector("input");
      if (!(e.keyCode === 70 && e.ctrlKey)) return;
      e.preventDefault();
      this.$refs.searchFields.focus();
      if (this.$refs.searchFields) inputText.select();
    },
    open() {
      this.isOpen = true;
      this.setDefault();
    },
    close() {
      this.isOpen = false;
      setTimeout(() => {
        this.item = 0;
        this.searchFields = "";
        this.checkForm = false;
        this.isZoomed = false;
        if (this.$refs.scrollbox) {
          this.$refs.scrollbox.scrollTop = 0;
        }
      }, 100);
      this.$emit("close");
      this.isComponent = null;
    },
    selectedItem(val) {
      this.item = val.tid;
      this.selectedChildElement = val;
      this.setComponent();
      this.clickedSelected = true;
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
      if (val && val.bookendType === "BOOKEND_MEASUREMENT_BOTTOM") {
        if (val.name === "Photo 1 (Front)") {
          val.url = val.selected ? val.url : "";
        }
      }
      this.garment.forEach(ele => {
        if (
          ele.bookendType &&
          val.bookendType &&
          ele.bookendType === val.bookendType
        ) {
          ele.form.forEach(el => {
            if (el.name === val.name) {
              el.selected = val.selected;
            }
          });
        } else {
          ele.form.forEach(el => {
            if (el.name === val.name && el.id === val.id) {
              el.selected = val.selected;
            }
          });
        }
      });
      this.$forceUpdate();
    },
    saveIndividual(val) {
      if (!this.previewMode) {
        if (!this.isOpen) return;
        const res = this.garment.find(el => {
          if (el.form && el.form.length) {
            return el.form.find(el => {
              if (el.id === val.id && el.name === val.name) return el;
            });
          }
        });
        setTimeout(() => {
          this.$emit("beforeExit", { val, res });
        }, 0);
      }
    },
    clickZoom() {
      this.isZoomed = !this.isZoomed;
    },
    closeModalPreview() {
      this.isOpen = false;
      setTimeout(() => {
        this.item = 0;
      }, 100);
      this.isComponent = null;
      this.isZoomed = false;
      this.$emit("closePreviewMode");
    }
  },
  filters
};
</script>
<style lang="scss" scoped src="../../../scss/formmodal.scss"></style>
<style lang="scss" scoped>
.zoomed {
  zoom: 140%;
  * {
    -webkit-text-size-adjust: none;
  }
}
</style>
