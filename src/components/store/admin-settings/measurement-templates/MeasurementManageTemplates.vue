<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Measurement Templates</v-card-title>
      <v-card-text>
        Create pre-loaded templates to quickly apply allowances and size options
        to customer measurements.
      </v-card-text>
      <v-card-text
        class="pt-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          id="new-measurement-template"
          @click="$refs.addTemplateModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-6' : 'mb-3'"
          color="primary"
        >
          <v-icon left size="16" dark>mdi-plus</v-icon>
          Add Measurement Template
        </v-btn>
        <v-text-field
          placeholder="Search Templates"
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
          hide-default-header
          class="mt-n4"
          :headers="headers"
          :items="dataforTable"
          :loading="false"
          no-data-text="There are currently no measurement templates. Click 'Add Template' to get started."
          :search="search"
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          :sort-by="['garmentName', 'name']"
          :sort-desc="[false, false]"
        >
          <template v-slot:[`group.header`]="{ group }">
            <td>
              <v-card-title class="pt-7 pl-0 pr-0 pb-2">
                {{ group }}
              </v-card-title>
            </td>
            <td></td>
            <td></td>
          </template>

          <template v-slot:[`item.garmentName`]="{ item }">
            <span>{{ item.garmentType.name }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              class="mr-2 primary--text"
              @click="EditTemplate(item)"
              :loading="btnloader === item.id"
            >
              <v-icon size="14" left>mdi-pencil</v-icon>
              Edit
            </v-btn>
            <v-btn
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
            <v-btn small elevation="1" class="mr-2" @click="copyTemplate(item)">
              <!-- <v-icon size="15" class="mr-2" color="primary"
                >mdi-content-copy</v-icon
              > -->
              Clone
            </v-btn>
            <v-btn
              small
              v-if="item.garmentType"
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
        <measurement-add-template-modal
          @continue="AddTemplate"
          :forms="forms"
          :manufacturers="manufacturers"
          ref="addTemplateModal"
        />
      </v-card-text>
      <!-- <v-divider />
      <v-card-title class="pt-8 pb-2"
        >Automatically Apply Default Template</v-card-title
      >
      <v-card-text class="pt-0">
        Include your manufacturers shipping address, email, or other important
        information to be incuded on your fabric POs. The field is required to
        send POs.
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="defaultHeaders"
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
        >
          <template v-slot:[`group.header`]="{ group }">
            <td>
              <v-card-subtitle class="caps pt-7 pl-0 pr-0 pb-2">{{
                group
              }}</v-card-subtitle>
            </td>
            <td></td>
            <td></td>
          </template>

          <template v-slot:[`item.garmentName`]="{ item }">
            <span> {{ item.garmentType.name }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <div class="float-right">
              <v-btn small depressed class="mr-2 primary--text">
                <v-icon size="15" class="mr-2" color="primary">mdi-plus</v-icon>
                Add Default
              </v-btn>
              <v-btn small text class="error--text"
                ><v-icon size="16" left>mdi-close</v-icon>Remove
              </v-btn>

              <v-btn
                small
                v-if="item.garmentType"
                @click="deleteTemplate(item)"
                color="error"
                icon
              >
              </v-btn>
            </div>
          </template>
        </v-data-table></v-card-text
      > -->

      <measurement-edit-template-name-modal
        activator="#manage-Template-Name"
        @updateData="updateData"
        ref="editTemplateNameModal"
      ></measurement-edit-template-name-modal>
      <dialog-edit-measurement
        :garment="garment"
        :templateDetail="templateDetail"
        :templateMode="templateMode"
        @close="close"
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
  import MeasurementAddTemplateModal from '@/components/store/admin-settings/measurement-templates/MeasurementAddTemplateModal.vue';
  import MeasurementEditTemplateNameModal from '@/components/store/admin-settings/measurement-templates/MeasurementEditTemplateNameModal.vue';
  import DialogEditMeasurement from '@/components/store/edit-form/DialogEditMeasurements';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';
  import { mapGetters, mapMutations } from 'vuex';
  import mixin from '@/utils/mixin';

  export default {
    name: 'manageMeasurementTemplates',
    mixins: [mixin],
    components: {
      MeasurementAddTemplateModal,
      MeasurementEditTemplateNameModal,
      DialogEditMeasurement,
      DialogDeleteItem,
    },
    data() {
      return {
        stores: null,
        headers: [
          { text: 'Garment', value: 'garmentName', width: '50%' },
          { text: 'Template Name', value: 'name', width: '50%' },
          { value: 'action', sortable: false, align: 'right', width: '300px' },
        ],
        defaultHeaders: [
          { text: 'Garment', value: 'garmentName', width: '50%' },
          { text: 'Template Name', value: 'name', width: '50%' },
          { value: 'action', sortable: false, align: 'right', width: '400px' },
        ],
        loadingModal: false,
        forms: [],
        manufacturers: [],
        items: [],
        search: '',
        garment: null,
        templateDetail: {},
        templateMode: false,
        btnloader: false,
        deletingTemplate: {},
        loadingRemove: false,
      };
    },
    created() {
      this.fetchForms();
      this.getManufacturers();
      this.fetchTemplates();
    },
    computed: {
      ...mapGetters(['storeId', 'scrollPosition']),
      dataforTable() {
        this.items.forEach((el) => {
          el.garmentName = el.garmentType.name;
        });
        return this.items;
      },
    },
    methods: {
      ...mapMutations(['setScrollPosition']),
      AddTemplate(val) {
        let newTemplate;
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
          if (el.name === val.templateName) {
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
            `/measurement-template/single/${val.id}`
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
                    selectedArray.push(i);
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
                    selectedArray.push(i);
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
          if (!item.activeSectionId && item.sections.length) {
            const activeSection = item.sections.find((el) => el.selected);
            if (activeSection) {
              item.activeSectionId = activeSection.id;
            }
          }
        }
      },
      updateData(payload) {
        const idx = this.items.findIndex((item) => item.id === payload.id);
        if (idx > -1) {
          this.items.splice(idx, 1, {
            ...this.items[idx],
            name: payload.name,
          });
        }
      },
      async removeTemplate() {
        const vm = this;
        vm.loadingRemove = true;
        try {
          const resp = await vm.$http.delete(
            `/measurement-template/delete/${vm.deletingTemplate.id}`
          );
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
        this.$refs.removeModal.open();
      },
      RenameTemplate(param) {
        this.$refs.editTemplateNameModal.open(param);
      },
      async fetchTemplates() {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/measurement-template/details/${vm.storeId}?isAdmin=true`
          );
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
          const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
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
        const vm = this;

        try {
          await vm.$http.post(`/measurement-template/copy/${item.id}`);
          const obj = {
            message: 'Template copied',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.fetchTemplates();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>
<style lang="scss" scoped></style>
