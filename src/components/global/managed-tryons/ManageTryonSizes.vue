<template>
  <div>
    <v-card flat>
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
          <template v-slot:[`group.header`]="{ group }">
            <td>
              <v-card-title class="pt-7 pl-0 pr-0 pb-2">
                {{ group }}
              </v-card-title>
            </td>
            <td></td>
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
        <tryon-size-add-template-modal
          @continue="AddTemplate"
          :forms="forms"
          :manufacturers="manufacturers"
          :templates="items"
          :isManaged="true"
          ref="addTemplateModal"
        />
        <tryon-size-copy-template-modal
          @copied="fetchAndEditTemplate"
          :templates="items"
          ref="copyTemplateModal"
        />
      </v-card-text>
      <tryon-size-rename-template-modal
        activator="#manage-Template-Name"
        :forms="forms"
        :manufacturers="manufacturers"
        :templates="items"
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
  import { mapGetters } from 'vuex';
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
    props: {
      manu: {
        required: true,
      },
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
        manufacturer: this.manu,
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
      dataforTable() {
        this.items.forEach((el) => {
          el.garmentName = el.garmentType.name;
        });
        return this.items;
      },
    },
    methods: {
      AddTemplate(val) {
        let newTemplate;
        val.response.forEach((el) => {
          if (
            el.manufacturer.displayName &&
            el.manufacturer.displayName.length
          ) {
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
          el.manufacturer['active'] = true;
        });
        this.items = val.response.filter((el) => el.manufacturer.active);
        this.EditTemplate(newTemplate);
      },
      async fetchAndEditTemplate(val) {
        const vm = this;
        await vm.fetchTemplates();

        let newTemplate;
        for (const item of vm.items) {
          if (
            item.size === val.size &&
            (item.length === val.length || (!item.length && !val.length))
          ) {
            newTemplate = JSON.parse(JSON.stringify(item));
          }
        }

        if (newTemplate) {
          vm.EditTemplate(newTemplate);
        }
      },
      async EditTemplate(val) {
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
      updateData() {
        this.items = [];
        this.fetchTemplates();
      },
      async removeTemplate() {
        const vm = this;
        vm.loadingRemove = true;
        try {
          const resp = await vm.$http.delete(
            `/tryon-size-template/delete/${vm.deletingTemplate.id}`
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
      async getManufacturers() {
        const vm = this;
        console.log('manu', vm.manufacturer);
        if (vm.manufacturer) {
          vm.manufacturer = {
            ...vm.manufacturer,
            active: true,
            isUseFitProfiles: true,
            showName: vm.manufacturer.name,
          };
          vm.manufacturers = [];
          vm.manufacturers.push(vm.manufacturer);
        }
      },
      async fetchTemplates() {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/tryon-size-template/manufacturer/${vm.manufacturer.id}`
          );
          resp.data.forEach((el) => {
            el.name = `${el.size} ${el.length}`;
          });
          resp.data.forEach((el) => {
            if (
              el.manufacturer.displayName &&
              el.manufacturer.displayName.length
            ) {
              el.manufacturer.displayName.forEach((ele) => {});
            } else {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            if (!el.manufacturer.showName) {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            el.manufacturer['active'] = true;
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
          const resp = await this.$http.get(
            `/forms?manufacturerId=${vm.manufacturer.id}`
          );
          resp.data = resp.data.filter((el) => el.garmentType);
          resp.data.forEach((el) => {
            el['action'] = false;
            if (
              el.manufacturer.displayName &&
              el.manufacturer.displayName.length
            ) {
            } else {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            if (!el.manufacturer.showName) {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            el.manufacturer['active'] = true;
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
      },
      async copyTemplate(item) {
        this.$refs.copyTemplateModal.open(item);
      },
    },
  };
</script>

<style lang="scss" scoped></style>
