<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Order Forms</v-card-title>
      <v-card-text>
        Create pre-loaded templates to quickly apply styles to your garments.
      </v-card-text>

      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="portalForms"
          :loading="false"
          no-data-text="Please contant MTMPRO support to see order forms appear here."
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          :sort-by="['garmentName']"
        >
          <template v-slot:[`group.header`]="{ group }">
            <td>
              <v-card-title class="pt-7 pl-0 pr-0 pb-2">
                {{ group }}
              </v-card-title>
            </td>
            <td></td>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <div class="d-flex align-center justify-end">
              <!-- Show Managed Form Switch -->
              <v-switch
                v-if="$auth.isGlobalAdmin"
                v-model="item.isEditManagedForm"
                label="Allow Edit Managed Forms"
                dense
                hide-details
                class="mb-2 mr-2 pa-0"
                color="orange"
                @change="toggleEditManagedForm(item)"
                :disabled="!item.manufacturer?.hasManagedForms"
              ></v-switch>
              <!-- Conditionally shown button -->
              <v-btn
                v-if="
                  item.isEditManagedForm && item.manufacturer?.hasManagedForms
                "
                small
                color="secondary"
                class="mr-2"
                elevation="1"
                @click="publishForm(item)"
              >
                Edit Form
              </v-btn>
              <v-btn
                small
                elevation="1"
                class="mr-2"
                :loading="btnloader === item.id"
                @click="downloadForm(item)"
              >
                <v-icon size="14" left color="primary">
                  mdi-table-arrow-down
                </v-icon>
                Download Worksheet
              </v-btn>
            </div>
          </template>
        </v-data-table>
        <v-btn
          v-if="$auth.isGlobalAdmin"
          outlined
          color="orange"
          class="mt-3"
          @click="$refs.addPortalFormModal.open()"
        >
          Add Managed Forms
        </v-btn>

        <!-- Trimming Libraries — shown only when managed forms exist -->
        <div v-if="portalForms.length">
          <v-card-title class="px-0 pt-8 pb-2">Trimming Libraries</v-card-title>
          <v-data-table
            :headers="trimmingHeaders"
            :items="trimmingLibraries"
            hide-default-footer
            :items-per-page="-1"
            no-data-text="No trimming libraries found."
            style="max-width: 650px"
          >
            <template v-slot:[`item.action`]="{ item }">
              <div v-if="canEditTrimmingLibraries" class="d-flex justify-end">
                <v-btn icon small @click="editTrimmingLibrary(item)">
                  <v-icon size="18">mdi-pencil</v-icon>
                </v-btn>
                <v-btn icon small @click="confirmDeleteLibrary(item)">
                  <v-icon size="18" color="error">mdi-delete</v-icon>
                </v-btn>
              </div>
            </template>
          </v-data-table>
        </div>

        <AddPortalFormModal
          @continue="addForm"
          @added="fetchPortalForms"
          :itemsforTemplate="managedForms"
          ref="addPortalFormModal"
        />
        <DialogEditManageForm
          ref="manageForm"
          activator="edit-form"
          @edit-form="manageForm"
        />
        <manage-template
          :manufacturer="manufacturer"
          :garmentType="garmentType"
          @closed="handleClose"
          ref="mt"
        />
        <DialogEditManageForm
          ref="trimmingWarningModal"
          @edit-form="openTrimmingLibraryModal"
        />
        <TrimmingLibraryModal
          ref="trimmingLibraryModal"
          @libraryUpdated="fetchTrimmingLibraries"
        />

        <!-- Delete confirmation dialog -->
        <v-dialog v-model="deleteDialog" max-width="400" persistent>
          <v-card>
            <v-card-title>Delete Trimming Library</v-card-title>
            <v-card-text>
              Are you sure you want to delete
              <strong>{{ itemToDelete && itemToDelete.name }}</strong>
              ?
            </v-card-text>
            <v-card-actions class="justify-end">
              <v-btn text @click="deleteDialog = false">Cancel</v-btn>
              <v-btn color="error" @click="deleteTrimmingLibrary">Delete</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
  import { mapGetters } from 'vuex';
  import AddPortalFormModal from '@/components/manufacturer/settings/AddPortalFormModal.vue';
  import FileSaver from 'file-saver';
  import DialogEditManageForm from '../status/DialogEditManageForm.vue';
  import ManageTemplate from '@/components/form-builder/DialogFormBuilder.vue';
  import TrimmingLibraryModal from '@/components/store/admin-settings/manufacturer-options/TrimmingLibraryModal.vue';

  export default {
    name: 'ManageOrderForms',
    components: {
      AddPortalFormModal,
      DialogEditManageForm,
      ManageTemplate,
      TrimmingLibraryModal,
    },
    data() {
      return {
        headers: [
          {
            text: '',
            value: 'garmentName',
            sortable: false,
            width: '25%',
            cellClass: 'notranslate',
          },
          {
            text: '',
            value: 'action',
            sortable: false,
            align: 'right',
            width: 'auto',
          },
        ],
        trimmingHeaders: [
          { text: 'Name', value: 'name', sortable: false },
          { text: '', value: 'action', sortable: false, align: 'end' },
        ],
        garments: [],
        managedForms: [],
        portalForms: [],
        trimmingLibraries: [],
        btnloader: null,
        manufacturer: null,
        garmentType: null,
        curEditForm: null,
        manufacturers: [],
        deleteDialog: false,
        itemToDelete: null,
        pendingEditLibrary: null,
      };
    },

    computed: {
      ...mapGetters(['portalId']),
      canEditTrimmingLibraries() {
        return this.portalForms.some((f) => f.isEditManagedForm);
      },
    },
    async mounted() {
      await this.getManufacturers();
      await this.fetchManagedForms();
      await this.fetchPortalForms();
      await this.fetchTrimmingLibraries();
    },
    methods: {
      async fetchManagedForms() {
        const vm = this;
        try {
          const resp = await this.$http.get('/forms');
          // Get manufacturer IDs from vm.manufacturers
          const manufacturerIds = vm.manufacturers.map((m) => m.id);
          const managedForms = resp.data
            // Keep only those with garmentType and manufacturer
            .filter((el) => el.garmentType && el.manufacturer)
            // Keep only those whose manufacturer is in vm.manufacturers
            .filter((el) => manufacturerIds.includes(el.manufacturer.id));
          managedForms.forEach((el) => {
            el.action = false;
          });
          vm.managedForms = managedForms;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchPortalForms() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/m/portals/forms/${vm.portalId}`);
          vm.portalForms = resp.data.map((el) => {
            return {
              ...el,
              manufacturer: el.form.manufacturer,
              garmentName: el.form.garmentType.name,
            };
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchTrimmingLibraries() {
        const vm = this;
        if (!vm.manufacturers.length) return;
        try {
          const results = await Promise.all(
            vm.manufacturers.map((m) =>
              vm.$http.post('/trimming-library/all', { manufacturerId: m.id })
            )
          );
          vm.trimmingLibraries = results
            .flatMap((r) => r.data)
            .sort((a, b) => a.name.localeCompare(b.name));
        } catch (error) {
          vm.$root.openSnackbar({
            message:
              error.response?.statusText || 'Error loading trimming libraries',
            color: 'error',
          });
        }
      },
      editTrimmingLibrary(item) {
        this.pendingEditLibrary = item;
        this.$refs.trimmingWarningModal.open();
      },
      openTrimmingLibraryModal() {
        this.$refs.trimmingLibraryModal.open(this.pendingEditLibrary);
        this.pendingEditLibrary = null;
      },
      confirmDeleteLibrary(item) {
        this.itemToDelete = item;
        this.deleteDialog = true;
      },
      async deleteTrimmingLibrary() {
        const vm = this;
        try {
          await vm.$http.delete(`/trimming-library/${vm.itemToDelete.id}`);
          vm.deleteDialog = false;
          vm.itemToDelete = null;
          await vm.fetchTrimmingLibraries();
        } catch (error) {
          vm.$root.openSnackbar({
            message:
              error.response?.statusText || 'Error deleting trimming library',
            color: 'error',
          });
        }
      },
      async downloadForm(item) {
        const vm = this;
        try {
          const formId = item.form.id;
          const resp = await vm.$http.get(`/forms/export/${formId}`, {
            responseType: 'blob',
          });
          FileSaver.saveAs(
            resp.data,
            `${item.form.manufacturer.name} - ${item.garmentName}.xlsx`
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      publishForm(item) {
        this.curEditForm = item;
        this.$refs.manageForm.open(item.id);
      },
      async toggleEditManagedForm(item) {
        const vm = this;
        try {
          await vm.$http.put(`/m/portals/forms/${item.id}`, {
            isEditManagedForm: item.isEditManagedForm,
          });

          vm.$root.openSnackbar({
            message: `Edit Managed Form ${
              item.isEditManagedForm ? 'enabled' : 'disabled'
            } for ${item.garmentName}`,
            color: 'success',
          });
        } catch (error) {
          // Revert UI state if API fails
          item.isEditManagedForm = !item.isEditManagedForm;

          vm.$root.openSnackbar({
            message: `Failed to update: ${
              error.response?.statusText || error.message
            }`,
            color: 'error',
          });
        }
      },
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get('/manufacturers?fromGlobal=1');
          // First filter: exclude manufacturers without a portal property
          // Second filter: keep only those with matching portal.id
          vm.manufacturers = resp.data
            .filter((m) => m.portal !== null)
            .filter((m) => m.portal.id === vm.portalId);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      addForm() {},
      manageForm() {
        this.manageDefaultTemplate(
          this.curEditForm.form.garmentType,
          this.curEditForm.form
        );
      },
      manageDefaultTemplate(gt, item) {
        this.garmentType = item.garmentType.name;
        this.manufacturer = item.manufacturer;
        this.$refs.mt.open(gt, item);
      },
      handleClose() {
        this.fetchPortalForms();
      },
    },
  };
</script>

<style lang="scss" scoped></style>
