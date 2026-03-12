<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Style Templates</v-card-title>
      <v-card-text>
        Create pre-loaded templates to quickly apply styles to your garments.
      </v-card-text>
      <v-card-text
        class="pt-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          id="new-template"
          @click="$refs.addTemplateModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-6' : 'mb-3'"
          dark
          color="primary"
        >
          <v-icon left size="16" dark>mdi-plus</v-icon>
          Add Style Template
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
          class="mt-n14"
          :headers="headers"
          :items="dataforTable"
          :loading="false"
          no-data-text="There are currently no style templates. Click 'Add Template' to get started."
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
              class="mr-2"
              @click="EditTemplate(item)"
              :loading="btnloader === item.id"
            >
              <v-icon size="14" left color="primary">mdi-pencil</v-icon>
              Edit
            </v-btn>
            <v-btn
              small
              elevation="1"
              id="manage-Template-Name"
              @click="RenameTemplate(item)"
              class="mr-2"
            >
              <v-icon size="13" left color="primary">mdi-cursor-text</v-icon>
              Rename
            </v-btn>
            <v-btn small elevation="1" @click="copyTemplate(item)">
              <v-icon size="13" color="primary" left>mdi-content-copy</v-icon>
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
      <!-- dialogue / modal for selecting garment-type -->
      <AddTemplateModal
        @continue="AddTemplate"
        :forms="forms"
        :manufacturers="manufacturers"
        ref="addTemplateModal"
      />
      <edit-template-name
        activator="#manage-Template-Name"
        @updateData="updateData"
        ref="editTemplateNameModal"
      ></edit-template-name>
      <dialog-edit-design
        :fields="fields"
        :templateDetail="templateDetail"
        :templateMode="templateMode"
        :trimmingLibraries="trimmingLibraries"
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
  import AddTemplateModal from '@/components/store/admin-settings/design-templates/AddTemplateModal.vue';
  import EditTemplateName from '@/components/store/admin-settings/design-templates/EditTemplateNameModal.vue';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';
  import DialogEditDesign from '@/components/store/edit-form/DialogEditDesign.vue';
  import { mapGetters, mapActions, mapMutations } from 'vuex';
  import mixin from '@/utils/mixin';

  export default {
    name: 'manageTemplates',
    mixins: [mixin],
    components: {
      AddTemplateModal,
      EditTemplateName,
      DialogEditDesign,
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
        fields: null,
        templateDetail: {},
        templateMode: false,
        trimmingLibraries: [],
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
    mounted() {
      if (this.isOpenModalInSettings) {
        this.$refs.addTemplateModal.open();
        this.setOpenModalInSettings(false);
      }
    },
    computed: {
      ...mapGetters(['storeId', 'isOpenModalInSettings', 'scrollPosition']),
      dataforTable() {
        this.items.forEach((el) => {
          el.garmentName = el.garmentType.name;
        });
        return this.items;
      },
    },
    methods: {
      ...mapMutations(['setScrollPosition']),
      ...mapActions(['setOpenModalInSettings']),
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
          const showObj = el.manufacturer.shows.find(
            (show) => show.storeId == this.storeId
          );
          if (showObj) {
            el.manufacturer['active'] = showObj.isShow;
          } else {
            el.manufacturer['active'] = true;
          }
          if (el.name === val.templateName) {
            newTemplate = JSON.parse(JSON.stringify(el));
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
        vm.fields = {
          compositeGarmentType: null,
          garmentType: {
            name: null,
            childFields: [],
          },
        };
        vm.templateDetail = val;
        try {
          await vm.getTrimmingLibraries(
            val.manufacturer.id,
            val.manufacturer.hasManagedForms
          );
          const resp = await vm.$http.get(`/template/single/${val.id}`);
          const resp1 = await vm.$http.get(
            `/field?storeId=${vm.storeId}&parentGarmentTypeId=${val.garmentType.id}&parentManufacturerId=${val.manufacturer.id}`
          );
          const childFields = resp1.data.filter(
            (field) => field.type == 'DESIGN_OPTION'
          );
          if (resp && resp.data && resp.data.length) {
            resp.data.forEach((el) => {
              const fieldId = el.field.id;
              el.field['selected'] = el.value;
              el.field['isReadonlyField'] = el.isReadonlyField;
              el.field['writeInContent'] = el.writeInContent || '';
              el.field['isWriteInContentField'] =
                el.isWriteInContentField || false;
              el.field.mid = el.id;
              el.field['templateDetail'] = el.templateDetail;

              const fieldIndex = childFields.findIndex(
                (field) => field.id == fieldId
              );
              if (fieldIndex != -1) {
                childFields[fieldIndex] = el.field;
              }
            });
            childFields.map((mapel) => {
              if (mapel.inputType === 'MULTI_SELECT') {
                const selArray = mapel.selected?.split(',') || [];
                let selectedArray = [];
                let wrData = [];
                try {
                  wrData = JSON.parse(mapel.writeInContent) || [];
                } catch (e) {
                  wrData = [];
                }
                mapel.options.forEach((optionsel, i) => {
                  const valFound = selArray.find(
                    (str) => str == optionsel.value || str == optionsel.id
                  );
                  if (valFound) {
                    selectedArray.push(optionsel.id);
                  }
                  const wrItem = wrData.find((w) => w.oId === optionsel.id);
                  if (wrItem) {
                    optionsel.writeInContent = wrItem.writeInContent;
                  }
                });
                mapel['selected'] = selectedArray;
              } else if (mapel.inputType === 'SINGLE_SELECT') {
                mapel.options = vm.expandTrimmingLibraries(
                  mapel.options,
                  vm.trimmingLibraries
                );
                const selArray = mapel.selected?.split() || [];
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
                if (selectedArray.length > 0 && mapel.writeInContent) {
                  const selectedOption = mapel.options.find(
                    (option) => option.id === selectedArray[0]
                  );
                  if (selectedOption) {
                    selectedOption.writeInContent = mapel.writeInContent;
                  }
                }
              } else if (mapel.inputType === 'TRIMMING_LIBRARY') {
                const libraryOptions = mapel.libraryOptions || [];
                if (mapel.selected) {
                  const selectedOption = libraryOptions.find(
                    (option) => option.id == mapel.selected
                  );
                  if (selectedOption && mapel.writeInContent) {
                    selectedOption.writeInContent = mapel.writeInContent;
                  }
                }
              }
              return mapel;
            });
          } else {
            vm.btnloader = false;
            return;
          }
          vm.fields.garmentType.childFields = childFields;
          vm.fields.garmentType.name = val.garmentType.name;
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
            val.manufacturer && val.manufacturer.id
          );
        }, 0);
      },
      async getTrimmingLibraries(manufacturerId, hasManagedForms) {
        const vm = this;
        const payload = { manufacturerId };
        if (!hasManagedForms) {
          payload.storeId = vm.storeId;
        }
        try {
          const resp = await vm.$http.post(`/trimming-library/all`, payload);
          vm.trimmingLibraries = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      expandTrimmingLibraries(options, libraries) {
        const expanded = [];
        const sortedInputOptions = [...options].sort(
          (a, b) => a.displayOrder - b.displayOrder
        );
        for (const opt of sortedInputOptions) {
          if (opt.itemType === 'TRIMMING_LIBRARY') {
            const library = libraries.find((l) => l.id === opt.appendLibraryId);
            if (!library || !Array.isArray(library.options)) continue;
            const sortedLibOptions = [...library.options].sort(
              (a, b) => a.displayOrder - b.displayOrder
            );
            for (const libOpt of sortedLibOptions) {
              expanded.push({ ...libOpt });
            }
            continue;
          }
          expanded.push(opt);
        }
        return expanded.map((item, index) => ({
          ...item,
          displayOrder: index,
        }));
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
            `/template/delete/${vm.deletingTemplate.id}`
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
          const resp = await this.$http.get(`/template/details/${vm.storeId}`);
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
                if (ele.storeId === vm.storeId) {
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
          await vm.$http.post(`/template/copy/${item.id}`);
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

<style lang="scss" scoped>
  .v-data-table::v-deep th {
    visibility: hidden;
  }
</style>
