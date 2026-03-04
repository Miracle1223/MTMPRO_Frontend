<template>
  <v-container>
    <v-card>
      <v-card-title class="headline">
        <v-row>
          <v-col>Manage Garment Types</v-col>
          <v-spacer></v-spacer>
          <v-col class="text-end">
            <v-btn id="new-garment-type" color="primary">
              <v-icon left>mdi-tshirt-v</v-icon>
              New Garment Type
            </v-btn>
          </v-col>
        </v-row>
      </v-card-title>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="garmentTypes ? garmentTypes : []"
          :items-per-page="5"
          item-key="name"
          :loading="garmentTypes === null"
          no-data-text="No Garment Types exist"
          :search="search"
        >
          <template v-slot:top>
            <v-toolbar flat color="white">
              <v-col class="pa-0">
                <v-text-field
                  v-model="search"
                  label="Search"
                  hide-details
                  outlined
                  single-line
                  dense
                ></v-text-field>
              </v-col>
            </v-toolbar>
          </template>
          <template v-slot:[`item.name`]="{ item }">
            <span v-if="!item.garmentTypeData">{{ item.name }}</span>
            <span v-else>
              {{ item.name }}
              <span>
                (
                <span v-for="(gar, index) in item.garmentTypeData" :key="index">
                  {{ gar.name }}
                  <span v-if="index !== item.garmentTypeData.length - 1">
                    ,&nbsp;
                  </span>
                </span>
                )
              </span>
            </span>
          </template>
          <template v-slot:[`item.formAvailable`]="{ item }">
            <span v-if="item.length">
              <v-icon>mdi-check-circle</v-icon>
            </span>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              class="float-right"
              v-if="!item.garmentTypeData"
              @click.stop="manageDefaultTemplate(item)"
              depressed
              small
            >
              <v-icon left>mdi-pencil</v-icon>
              Default Form
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <create-garment-type-modal
        activator="#new-garment-type"
        @gtCreated="addNewGT"
        :garmentTypes="garmentTypes"
      ></create-garment-type-modal>
    </v-card>

    <!-- trimming libraries card (global/preloaded) -->
    <div v-if="preloadedManufacturer">
      <v-card class="mt-4" max-width="650" elevation="0">
        <v-card-title>Trimming Libraries</v-card-title>
        <v-card-text>
          <v-data-table
            :headers="trimmingHeaders"
            :items="trimmingLibraries"
            hide-default-footer
            :items-per-page="-1"
            no-data-text="No trimming libraries. Click 'Add Library' to create one."
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-btn small elevation="1" @click="editTrimmingLibrary(item)">
                <v-icon left size="13">mdi-pencil</v-icon>
                Edit
              </v-btn>
              <v-btn
                class="ml-2"
                icon
                small
                @click="openDeleteDialog(item)"
                color="error"
              >
                <v-icon size="15" color="error">mdi-trash-can-outline</v-icon>
              </v-btn>
            </template>
          </v-data-table>

          <div class="mt-5 d-flex" style="gap: 8px">
            <v-btn
              class="primary--text"
              id="new-form"
              @click="$refs.trimmingLibraryModal.open()"
            >
              <v-icon left size="17" dark>mdi-plus</v-icon>
              Add Library
            </v-btn>
            <v-btn @click="$refs.fieldToTrimmingLibraryModal.open()">
              <v-icon left size="17" dark>mdi-content-duplicate</v-icon>
              Create Library From Field
            </v-btn>
            <v-btn @click="$refs.addLibFromMfrModal.open()">
              <v-icon left size="17" dark>mdi-content-copy</v-icon>
              Create From Another Manufacturer
            </v-btn>
          </div>
        </v-card-text>
      </v-card>
    </div>
    <div v-else class="mt-4">
      <v-alert type="warning" dense>
        No preloaded manufacturer configured – trimming libraries are not
        available.
      </v-alert>
    </div>

    <manage-template
      ref="mt"
      @field-update="updateGarment"
      @closed="$router.push('/garment-types')"
    ></manage-template>

    <!-- modals for trimming libraries -->
    <trimming-library-modal
      ref="trimmingLibraryModal"
      :manu="preloadedManufacturer"
      :is-master="true"
      @libraryCreated="
        (newLibrary) => {
          trimmingLibraries.push(newLibrary);
          trimmingLibraries.sort((a, b) => a.name.localeCompare(b.name));
        }
      "
      @libraryUpdated="(updatedLibrary) => updateLibrary(updatedLibrary)"
    ></trimming-library-modal>

    <dialog-delete-item
      ref="removeModal"
      :isLoading="loadingRemove"
      :item="'library'"
      @remove="removeItem"
    ></dialog-delete-item>

    <FieldToTrimmingLibraryModal
      :manu="preloadedManufacturer"
      ref="fieldToTrimmingLibraryModal"
      @libraryCreated="
        (newLibrary) => {
          trimmingLibraries.push(newLibrary);
          trimmingLibraries.sort((a, b) => a.name.localeCompare(b.name));
        }
      "
    />

    <AddLibFromMfrModal
      :manu="preloadedManufacturer"
      ref="addLibFromMfrModal"
      @libraryCreated="
        (newLibraries) => {
          trimmingLibraries.push(...newLibraries);
          trimmingLibraries.sort((a, b) => a.name.localeCompare(b.name));
        }
      "
    />
  </v-container>
</template>

<script>
  import CreateGarmentTypeModal from '@/components/global/garmentTypes/CreateGarmentTypeModal';
  import ManageTemplate from '@/components/form-builder/DialogFormBuilder.vue';
  // trimming library modals are reused from manufacturer settings
  import TrimmingLibraryModal from '@/components/store/admin-settings/manufacturer-options/TrimmingLibraryModal.vue';
  import FieldToTrimmingLibraryModal from '@/components/store/admin-settings/manufacturer-options/FieldToTrimmingLibraryModal.vue';
  import AddLibFromMfrModal from '@/components/store/admin-settings/manufacturer-options/AddLibFromMfrModal.vue';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';
  import { mapActions } from 'vuex';
  import { globalErrorShow } from '@/utils/utils';
  export default {
    props: {
      to: String,
    },
    components: {
      CreateGarmentTypeModal,
      ManageTemplate,
      TrimmingLibraryModal,
      FieldToTrimmingLibraryModal,
      AddLibFromMfrModal,
      DialogDeleteItem,
    },
    data() {
      return {
        headers: [
          { text: 'S No', value: 'sNo' },
          { text: 'Garment Type', value: 'name' },
          { text: 'Form Available', value: 'formAvailable' },
          { text: '', value: 'action' },
        ],
        search: '',
        garmentTypes: null,
        manufacturer: null,
        garmentType: null,
        // preloaded manufacturer holds the global template owner
        preloadedManufacturer: null,
        trimmingLibraries: [],
        trimmingHeaders: [
          { text: 'Name', value: 'name' },
          { text: '', value: 'action', align: 'end' },
        ],
        itemToBeRemoved: null,
        loadingRemove: false,
      };
    },
    async created() {
      this.setLoading(true);
      try {
        await this.getGarmentTypes();
        await this.fetchPreloadedManufacturer();
        this.setLoading(false);
      } catch (error) {
        globalErrorShow(this, error);
      }
    },
    methods: {
      ...mapActions(['setLoading']),
      manageDefaultTemplate(gt) {
        this.$router.push('/garment-types/edit');
        // when editing default templates we want trimming libraries to come from
        // the preloaded manufacturer if available.  pass an object similar to
        // other pages so the form builder can derive context.
        const item = this.preloadedManufacturer
          ? { manufacturer: this.preloadedManufacturer }
          : null;
        this.$refs.mt.open(gt, item);
      },
      addNewGT(gt) {
        this.garmentTypes.push(gt);
        this.getGarmentTypes();
      },
      async getGarmentTypes() {
        try {
          const resp = await this.$http.get('/garment-types');
          this.garmentTypes = resp.data;
          this.garmentTypes.forEach((element, index) => {
            element['sNo'] = ++index;
          });
        } catch (error) {
          throw error;
        }
      },
      updateGarment(updatedGarment) {
        if (!updatedGarment.id) return;
        const garment = this.garmentTypes.find(
          (gar) => gar.id === updatedGarment.id
        );
        if (garment) Object.assign(garment, updatedGarment);
      },
      async fetchPreloadedManufacturer() {
        const vm = this;
        try {
          const resp = await vm.$http.get('/manufacturers');
          const list = resp.data || [];
          vm.preloadedManufacturer =
            list.find((m) => m.hasPreloadCustomForm) ||
            list.find((m) => m.name && m.name.includes('(Preloaded)')) ||
            null;
          if (vm.preloadedManufacturer) {
            await vm.fetchTrimmingLibraries();
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      editTrimmingLibrary(item) {
        if (!item) return;
        this.$refs.trimmingLibraryModal.open(item);
      },

      async fetchTrimmingLibraries() {
        const vm = this;
        // the Garment Types UI is an admin/global area.  In the original
        // implementation we only fetched trimming libraries when a
        // "preloaded" manufacturer existed and we passed its ID.  However
        // admin-level libraries are stored with no manufacturerID, so we need
        // to call the API with an explicit null to retrieve them when there's
        // no preloaded manufacturer.
        const payload = {};
        if (vm.preloadedManufacturer) {
          payload.manufacturerId = vm.preloadedManufacturer.id;
        } else {
          // request global/admin libraries (manufacturerId IS NULL)
          payload.manufacturerId = null;
        }
        try {
          const resp = await vm.$http.post('/trimming-library/all', payload);
          vm.trimmingLibraries = resp.data.sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      updateLibrary(updatedLibrary) {
        const idx = this.trimmingLibraries.findIndex(
          (l) => l.id === updatedLibrary.id
        );
        if (idx !== -1) {
          this.trimmingLibraries.splice(idx, 1, updatedLibrary);
        } else {
          this.trimmingLibraries.push(updatedLibrary);
        }
        this.trimmingLibraries.sort((a, b) => a.name.localeCompare(b.name));
      },
      openDeleteDialog(item) {
        this.itemToBeRemoved = item;
        this.$refs.removeModal.open();
      },
      async removeItem() {
        if (!this.itemToBeRemoved) return;
        this.loadingRemove = true;
        try {
          await this.$http.delete(
            `/trimming-library/${this.itemToBeRemoved.id}`
          );
          this.trimmingLibraries = this.trimmingLibraries.filter(
            (l) => l.id !== this.itemToBeRemoved.id
          );
          this.loadingRemove = false;
          this.$refs.removeModal.cancel();
          this.itemToBeRemoved = null;
        } catch (error) {
          this.loadingRemove = false;
          this.itemToBeRemoved = null;
          globalErrorShow(this, error);
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .new-gt-card {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  // ::v-deep .icon-card-icon {
  //   flex-grow: 1;
  // }
</style>
