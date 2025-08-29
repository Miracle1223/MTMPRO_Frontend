<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Try-On Sizes</v-card-title>
      <v-card-text>
        Create try-on sizes to apply preselected finished measurements a garment
        that can be easily dialed up or down. When a try-on size is applied, the
        name of the size will be added to the final order. For finished
        measurements that use skin plus an allowance, consider using
        <router-link to="?tab=measurementTemplate" class="underline">
          Measurement Templates
        </router-link>
        <!-- <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon> -->
      </v-card-text>
      <v-card-text
        class="pt-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          id="new-form"
          @click="$refs.addTemplateModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-6' : 'mb-3'"
          color="primary"
        >
          <v-icon left size="16">mdi-plus</v-icon>
          Add Try-On Size
        </v-btn>
        <v-text-field
          placeholder="Search Try-on Sizes"
          v-model="search"
          outlined
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:220px' : ''"
        ></v-text-field>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="dataforTable"
          :loading="false"
          no-data-text="There are currently no templates. Click 'Add Template' to get started."
          :search="search"
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          :sort-by="['garmentName', 'name']"
          :sort-desc="[false, false]"
          hide-default-header
          class="mt-n4"
        >
          <template v-slot:[`group.header`]="{ group, items }">
            <td>
              <v-card-title class="pt-7 pl-0 pr-0 pb-2">
                {{ group }}
              </v-card-title>
              <v-tooltip
                bottom
                max-width="250"
                v-if="items.some((item) => item.store === null)"
              >
                <template v-slot:activator="{ on }">
                  <v-chip
                    v-on="on"
                    label
                    class="notice-info notice-info-text mb-2"
                  >
                    <v-icon size="15" class="mr-2" style="margin-top: -1px">
                      mdi-factory
                    </v-icon>
                    Manufacturer Controlled
                  </v-chip>
                </template>
                <span>
                  {{ group }} has control of this setting. Controlled settings
                  are disabled.
                </span>
              </v-tooltip>
            </td>
            <td></td>
            <td></td>
            <td></td>
          </template>

          <template v-slot:[`item.garmentName`]="{ item }">
            <span>
              {{ item.garmentType ? item.garmentType.name : item.garmentName }}
            </span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              v-if="item.store !== null"
              small
              elevation="1"
              class="mr-2"
              @click="item?.isMMF ? EditMMTemplate(item) : EditTemplate(item)"
              :loading="btnloader === item.id"
            >
              <v-icon size="14" left>mdi-pencil</v-icon>
              Edit
            </v-btn>
            <v-btn
              v-if="item.store !== null"
              small
              elevation="1"
              class="mr-2"
              id="manage-Template-Name"
              @click="RenameTemplate(item)"
            >
              <v-icon size="14" left style="margin-right: 2px">
                mdi-cursor-text
              </v-icon>
              Rename
            </v-btn>
            <v-btn
              v-if="item.store !== null"
              small
              elevation="1"
              class="mr-2"
              @click="copyTemplate(item)"
            >
              <!-- <v-icon size="15" class="mr-2" color="primary"
                >mdi-content-copy</v-icon
              > -->
              Clone
            </v-btn>
            <v-btn
              small
              v-if="(item.garmentType && item.store !== null) || item.isMMF"
              @click="deleteTemplate(item)"
              color="error"
              icon
            >
              <v-icon size="15">mdi-trash-can-outline</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            </v-btn>
          </template>
        </v-data-table>
        <!-- dialogue / modal for selecting garment-type -->
        <tryon-size-add-template-modal
          @continue="AddTemplate"
          :forms="forms"
          :manufacturers="manufacturers"
          :templates="items"
          :mmfTemplates="mmfitems"
          ref="addTemplateModal"
        />
        <tryon-size-copy-template-modal
          @copied="fetchAndEditTemplate"
          :templates="items"
          :mmfTemplates="mmfitems"
          ref="copyTemplateModal"
        />
      </v-card-text>
      <tryon-size-rename-template-modal
        activator="#manage-Template-Name"
        :forms="forms"
        :manufacturers="manufacturers"
        :templates="items"
        :mmfTemplates="mmfitems"
        @updateData="updateData"
        ref="editTemplateNameModal"
      ></tryon-size-rename-template-modal>
      <dialog-edit-measurement
        :garment="garment"
        :templateDetail="templateDetail"
        :templateMode="templateMode"
        @close="close"
        tryonTemplate
        ref="editManageTemplates"
      />
      <dialog-delete-item
        :item="'template'"
        :isLoading="loadingRemove"
        @remove="removeTemplate()"
        ref="removeModal"
      />
    </v-card>
    <v-overlay :value="loadingModal">
      <v-progress-circular
        indeterminate
        color="white"
        size="50"
        width="3"
      ></v-progress-circular>
    </v-overlay>
  </div>
</template>

<script>
  import TryonSizeAddTemplateModal from '@/components/store/admin-settings/tryon-sizes/TryonSizeAddTemplateModal.vue';
  import TryonSizeCopyTemplateModal from '@/components/store/admin-settings/tryon-sizes/TryonSizeCopyTemplateModal.vue';
  import TryonSizeRenameTemplateModal from '@/components/store/admin-settings/tryon-sizes/TryonSizeRenameTemplateModal.vue';
  import DialogEditMeasurement from '@/components/store/edit-form/DialogEditMeasurements';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';
  import { mapGetters, mapMutations } from 'vuex';
  import mixin from '@/utils/mixin';

  export default {
    name: 'manageMeasurementTemplates',
    mixins: [mixin],
    components: {
      TryonSizeAddTemplateModal,
      TryonSizeCopyTemplateModal,
      TryonSizeRenameTemplateModal,
      DialogEditMeasurement,
      DialogDeleteItem,
    },
    data() {
      return {
        stores: null,
        headers: [
          { text: 'Garment', value: 'garmentName', width: '33%' },
          { text: 'Size', value: 'size', width: '50px' },
          { text: 'Length', value: 'length', width: '100px' },
          { value: 'action', sortable: false, align: 'right', width: '300px' },
        ],
        loadingModal: false,
        forms: [],
        mmForm: [],
        manufacturers: [],
        items: [],
        mmfitems: [],
        ismmfItem: false,
        search: '',
        garment: null,
        templateDetail: {},
        templateMode: false,
        btnloader: false,
        deletingTemplate: {},
        loadingRemove: false,
      };
    },
    async created() {
      this.fetchForms();
      await this.getManufacturers();
      await this.fetchTemplates();
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isMasterMeasurementFormEnabled',
        'isMasterMeasurementFormEnabledForStore',
        'scrollPosition',
      ]),
      dataforTable() {
        this.items.forEach((el) => {
          el.garmentName = el.garmentType.name;
        });
        return [...this.mmfitems, ...this.items];
      },
    },
    methods: {
      ...mapMutations(['setScrollPosition']),
      async AddTemplate(val) {
        let newTemplate;
        if (!val.response[0].manufacturer) {
          val.response.forEach((el) => {
            if (
              el.size == val.size &&
              (el.length == val.length || (!el.length && !val.length))
            ) {
              newTemplate = JSON.parse(JSON.stringify(el));
            }
          });
          await this.fetchTemplates();
          this.EditMMTemplate(newTemplate);
        } else {
          val.response.forEach((el) => {
            if (
              el.manufacturer.displayName &&
              el.manufacturer.displayName.length
            ) {
              el.manufacturer.displayName.forEach((ele) => {
                if (ele.storeId === this.storeId) {
                  el.manufacturer['showName'] = ele.displayName;
                }
              });
            } else {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            if (!el.manufacturer.showName) {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            if (
              el.size == val.size &&
              (el.length == val.length || (!el.length && !val.length))
            ) {
              newTemplate = JSON.parse(JSON.stringify(el));
            }

            const showObj = el.manufacturer.shows.find(
              (show) => show.storeId == this.storeId
            );
            if (showObj) {
              el.manufacturer['active'] = showObj.isShow;
            } else {
              el.manufacturer['active'] = true;
            }
          });
          this.items = val.response.filter((el) => el.manufacturer.active);
          this.EditTemplate(newTemplate);
        }
      },
      async fetchAndEditTemplate(val) {
        const vm = this;
        await vm.fetchTemplates();

        let newTemplate;
        const collection = vm.ismmfItem ? vm.mmfitems : vm.items;
        for (const item of collection) {
          if (
            item.size === val.size &&
            (item.length === val.length || (!item.length && !val.length))
          ) {
            newTemplate = JSON.parse(JSON.stringify(item));
          }
        }

        if (newTemplate) {
          vm.ismmfItem
            ? vm.EditMMTemplate(newTemplate)
            : vm.EditTemplate(newTemplate);
        }
      },
      async EditMMTemplate(val) {
        this.setScrollPosition({
          x: 0,
          y: window.scrollY,
        });
        const vm = this;
        const mmfId =
          val?.mmfId || (typeof val.id === 'number' ? val.id : undefined);
        vm.btnloader = mmfId;
        vm.templateMode = true;
        val.garmentName = 'Master Measurement';

        const obj = {
          emFor: 'master-set',
          name: val.garmentName,
          form: [],
          sections: [],
          formObj: vm.mmForm[0],
          measurementSection: null,
          activeSectionId: val.activeSectionId,
        };
        vm.templateDetail = val;
        try {
          const resp = await vm.$http.get(`/tryon-size-template/mmf/${mmfId}`);

          let childFields = [];
          if (resp && resp.data && resp.data.length) {
            resp.data.forEach((el) => {
              el.field['selected'] = el.value;
              el.field['isReadonlyField'] = el.isReadonlyField;
              el.field.mid = el.id;
              // el.field.id = el.id;
              el.field['templateDetail'] = el.templateDetail;
              childFields.push(el.field);
            });
            childFields.map((mapel) => {
              if (mapel.inputType === 'MULTI_SELECT') {
                const selArray = mapel.selected.split(',');
                let selectedArray = [];
                mapel.options.forEach((optionsel, i) => {
                  const valFound = selArray.find(
                    (str) => str == optionsel.value || str == optionsel.id
                  );
                  if (valFound) {
                    selectedArray.push(optionsel.id);
                  }
                });
                mapel['selected'] = selectedArray;
              } else if (mapel.inputType === 'SINGLE_SELECT') {
                const selArray = mapel.selected.split();
                let selectedArray = [];
                mapel.options.forEach((optionsel, i) => {
                  const valFound = selArray.find(
                    (str) => str == optionsel.value || str == optionsel.id
                  );
                  if (valFound) {
                    selectedArray.push(optionsel.id);
                  }
                });
                mapel['selected'] = selectedArray[0];
              }
              return mapel;
            });
          } else {
            vm.btnloader = false;
            return;
          }
          obj.form = childFields;
          vm.garment = [obj];
          vm.checkMeasurementSections();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.btnloader = false;
        setTimeout(() => {
          vm.$refs.editManageTemplates.open(true, []);
        }, 0);
      },
      async EditTemplate(val) {
        this.setScrollPosition({
          x: 0,
          y: window.scrollY,
        });
        const vm = this;
        vm.btnloader = val.id;
        vm.templateMode = true;

        const formObj = vm.forms.find(
          (el) =>
            el.garmentType &&
            el.manufacturer &&
            el.garmentType.id === val.garmentType.id &&
            el.manufacturer.id === val.manufacturer.id
        );
        const obj = {
          emFor: 'master-set',
          name: val.garmentName,
          form: [],
          sections: [],
          measurementSection: null,
          formObj,
          garmentType: formObj.garmentType,
          manufacturer: formObj.manufacturer,
          activeSectionId: val.activeSectionId,
        };
        vm.templateDetail = val;
        try {
          const resp = await vm.$http.get(
            `/tryon-size-template/single/${val.id}`
          );
          let childFields = [];
          if (resp && resp.data && resp.data.length) {
            resp.data.forEach((el) => {
              el.field['selected'] = el.value;
              el.field['isReadonlyField'] = el.isReadonlyField;
              el.field.mid = el.id;
              // el.field.id = el.id;
              el.field['templateDetail'] = el.templateDetail;
              childFields.push(el.field);
            });
            childFields.map((mapel) => {
              if (mapel.inputType === 'MULTI_SELECT') {
                const selArray = mapel.selected.split(',');
                let selectedArray = [];
                mapel.options.forEach((optionsel, i) => {
                  const valFound = selArray.find(
                    (str) => str == optionsel.value || str == optionsel.id
                  );
                  if (valFound) {
                    selectedArray.push(optionsel.id);
                  }
                });
                mapel['selected'] = selectedArray;
              } else if (mapel.inputType === 'SINGLE_SELECT') {
                const selArray = mapel.selected.split();
                let selectedArray = [];
                mapel.options.forEach((optionsel, i) => {
                  const valFound = selArray.find(
                    (str) => str == optionsel.value || str == optionsel.id
                  );
                  if (valFound) {
                    selectedArray.push(optionsel.id);
                  }
                });
                mapel['selected'] = selectedArray[0];
              }
              return mapel;
            });
          } else {
            vm.btnloader = false;
            return;
          }
          obj.form = childFields;
          vm.garment = [obj];
          vm.checkMeasurementSections();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.btnloader = false;
        setTimeout(() => {
          vm.$refs.editManageTemplates.open(
            true,
            val.manufacturer && val.manufacturer.id
          );
        }, 0);
      },
      checkMeasurementSections() {
        for (const item of this.garment) {
          const form = item.formObj;

          if (!form || !form.toggleSection) {
            continue;
          }

          let sections = [];
          try {
            sections = JSON.parse(form.toggleSection);
          } catch (error) {
            console.error('checkMeasurementSections =>', form.toggleSection);
          }
          item.sections = sections;
          if (item.sections.length) {
            if (!item.activeSectionId && item.sections.length) {
              const activeSection = item.sections.find((el) => el.selected);
              if (activeSection) {
                item.activeSectionId = activeSection.id;
              } else {
                item.activeSectionId = item.sections[0]?.id;
              }
            }
          }
        }
      },
      updateData() {
        this.items = [];
        this.mmfitems = [];
        this.fetchTemplates();
      },
      async removeTemplate() {
        const vm = this;
        vm.loadingRemove = true;
        try {
          let resp;
          if (vm.ismmfItem) {
            resp = await vm.$http.delete(
              `/tryon-size-template/mmf/delete/${vm.deletingTemplate.mmfId}`
            );
          } else {
            resp = await vm.$http.delete(
              `/tryon-size-template/delete/${vm.deletingTemplate.id}`
            );
          }
          const obj = {
            message: `${resp.data}`,
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.loadingRemove = false;
        vm.$refs.removeModal.cancel();
        await vm.fetchTemplates();
      },
      deleteTemplate(param) {
        this.deletingTemplate = {};
        this.deletingTemplate = param;
        if (param.isMMF) {
          this.ismmfItem = true;
        } else {
          this.ismmfItem = false;
        }
        this.$refs.removeModal.open();
      },
      RenameTemplate(param) {
        this.$refs.editTemplateNameModal.open(param);
      },
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers?storeId=${vm.storeId}`
          );
          const respShows = await vm.$http.get(
            `/manufacturers/show/${vm.storeId}`
          );
          resp.data.forEach((manu) => {
            const manuShow = respShows.data.find(
              (show) => show.manu.id === manu.id
            );
            if (manuShow) {
              manu.active = manuShow.isShow;
            } else {
              manu.active = true;
            }
            manu.isUseFitProfiles = true;
          });
          resp.data.forEach((el) => {
            if (el.displayName && el.displayName.length) {
              el.displayName.forEach((ele) => {
                if (ele.storeId === vm.storeId) {
                  el['showName'] = ele.displayName ? ele.displayName : null;
                }
              });
            } else {
              el['showName'] = el.name;
            }
            if (!el.showName) {
              el.showName = el.name;
            }
          });
          vm.manufacturers = resp.data.filter((item) => item.active);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchTemplates() {
        const vm = this;
        const manuIds = vm.manufacturers.map((el) => el.id);
        try {
          if (
            this.isMasterMeasurementFormEnabled &&
            this.isMasterMeasurementFormEnabledForStore
          ) {
            const mmfresp = await this.$http.get(
              `/tryon-size-template/mmf/details/${vm.storeId}`
            );
            const mmFormResp = await this.$http.post(
              '/measurement/master/sections',
              {
                storeId: vm.storeId,
              }
            );
            vm.mmForm = mmFormResp.data;

            this.mmfitems = (mmfresp.data || []).map((el) => ({
              ...el,
              id: `mmf-${el.id}`,
              mmfId: el.id,
              garmentName: 'Master Measurement',
              manufacturer: { name: '' },
              isMMF: true,
              name: `${el.size} ${el.length}`,
            }));
          }
          const resp = await this.$http.get(
            `/tryon-size-template/details/${vm.storeId}?manuIds=${manuIds}`
          );
          resp.data.forEach((el) => {
            el.name = `${el.size} ${el.length}`;
          });
          resp.data.forEach((el) => {
            if (
              el.manufacturer.displayName &&
              el.manufacturer.displayName.length
            ) {
              el.manufacturer.displayName.forEach((ele) => {
                if (ele.storeId === this.storeId) {
                  el.manufacturer['showName'] = ele.displayName;
                }
              });
            } else {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            if (!el.manufacturer.showName) {
              el.manufacturer['showName'] = el.manufacturer.name;
            }

            const showObj = el.manufacturer.shows.find(
              (show) => show.storeId == vm.storeId
            );
            if (showObj) {
              el.manufacturer['active'] = showObj.isShow;
            } else {
              el.manufacturer['active'] = true;
            }
          });
          vm.items = resp.data.filter((el) => el.manufacturer.active);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchForms() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/forms?storeId=${vm.storeId}`);
          resp.data = resp.data.filter((el) => el.garmentType);
          resp.data.forEach((el) => {
            el['action'] = false;
            if (
              el.manufacturer.displayName &&
              el.manufacturer.displayName.length
            ) {
              el.manufacturer.displayName.forEach((ele) => {
                if (ele.storeId === this.storeId) {
                  el.manufacturer['showName'] = ele.displayName;
                }
              });
            } else {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            if (!el.manufacturer.showName) {
              el.manufacturer['showName'] = el.manufacturer.name;
            }

            const showObj = el.manufacturer.shows.find(
              (show) => show.storeId == vm.storeId
            );
            if (showObj) {
              el.manufacturer['active'] = showObj.isShow;
            } else {
              el.manufacturer['active'] = true;
            }
          });
          vm.forms = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      close() {
        this.templateMode = false;
        this.$nextTick(() => {
          window.scrollTo({ top: this.scrollPosition.y });
        });
      },
      async copyTemplate(item) {
        if (item.hasOwnProperty('isMMF')) {
          this.ismmfItem = true;
        } else {
          this.ismmfItem = false;
        }
        this.$refs.copyTemplateModal.open(item);
      },
    },
  };
</script>

<style lang="scss" scoped></style>
