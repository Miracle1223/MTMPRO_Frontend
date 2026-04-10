<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Measurement Boundaries</v-card-title>
      <v-card-text>
        Set upper and lower boundaries on measurements. If a measurement that is
        entered is outside of the boundaries, the system will notify the user in
        real-time.
      </v-card-text>
      <v-card-text
        class="pt-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          id="new-template"
          @click="$refs.addBoundariesModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-6' : 'mb-3'"
          dark
          color="primary"
        >
          <v-icon left size="16" dark>mdi-plus</v-icon>
          Add Boundary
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
        <v-card flat width="600">
          <v-data-table
            :headers="headers"
            :items="dataforTable"
            :loading="false"
            no-data-text="There are currently no form. Click 'Add Form' to get started."
            :search="search"
            :items-per-page="-1"
            hide-default-footer
            group-by="manufacturer.name"
            :group-desc="false"
            :sort-by="['garmentName', 'name']"
            :sort-desc="[false, false]"
            hide-default-header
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

            <template v-slot:[`item.action`]="{ item }">
              <v-btn
                small
                elevation="1"
                class="mr-2"
                @click="editBoundary(item)"
                :loading="btnloader === item.id"
              >
                <v-icon size="14" left color="primary">mdi-pencil</v-icon>
                Edit
              </v-btn>
              <v-btn
                small
                v-if="item.garmentType"
                @click="deleteBoundary(item)"
                color="error"
                icon
              >
                <v-icon size="15">mdi-trash-can-outline</v-icon>
              </v-btn>
            </template>
          </v-data-table>
        </v-card>
      </v-card-text>

      <!-- dialogue / modal for selecting garment-type -->
      <ManageMeasurementBoundariesModal
        @continue="() => {}"
        :filteredForms="filteredForms"
        ref="boundariesModal"
      />
    </v-card>
    <dialog-delete-item
      :item="'boundary'"
      :isLoading="loadingRemove"
      @remove="removeBoundary()"
      ref="removeModal"
    />
    <AddBoundariesModal
      @continue="AddBoundary"
      :forms="forms"
      :manufacturers="manufacturers"
      :existingBoundaries="items"
      ref="addBoundariesModal"
    />
  </div>
</template>

<script>
  import { mapGetters } from 'vuex';
  import ManageMeasurementBoundariesModal from '@/components/store/admin-settings/boundaries/ManageMeasurementBoundariesModal';
  import mixin from '@/utils/mixin';
  import AddBoundariesModal from './AddBoundariesModal.vue';
  import DialogDeleteItem from '../../DialogDeleteItem.vue';

  export default {
    name: 'manageTemplates',
    mixins: [mixin],
    components: {
      ManageMeasurementBoundariesModal,
      AddBoundariesModal,
      DialogDeleteItem,
    },
    data() {
      return {
        headers: [
          { text: 'Garment', value: 'garmentType.name', width: '50%' },
          { value: 'action', sortable: false, align: 'right', width: '300px' },
        ],
        forms: [],
        items: [],
        manufacturers: [],
        search: '',
        btnloader: false,
        loadingRemove: false,
        deletingBoundary: {},
      };
    },
    created() {
      this.fetchForms();
      this.getManufacturers();
      this.fetchBoundaries();
    },
    computed: {
      ...mapGetters(['storeId']),
      filteredForms() {
        this.forms.forEach((el) => {
          el.garmentName = el.garmentType.name;
        });
        return this.forms.filter((form) => form.manufacturer.active);
      },
      dataforTable() {
        this.items.forEach((el) => {
          el.garmentName = el.garmentType.name;
        });
        return this.items;
      },
    },
    methods: {
      async editBoundary(item) {
        const formData = this.forms.find(
          (obj) =>
            obj.manufacturer?.id === item.manufacturer?.id &&
            obj.store?.id === item.store?.id &&
            obj.garmentType?.id === item.garmentType?.id
        );
        this.$refs.boundariesModal.open(item, formData);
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
      async removeBoundary() {
        const vm = this;
        vm.loadingRemove = true;
        try {
          const resp = await vm.$http.delete(
            `/field/deleteBoundary/${vm.deletingBoundary.id}`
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
        await vm.fetchBoundaries();
      },
      deleteBoundary(param) {
        this.deletingBoundary = {};
        this.deletingBoundary = param;
        this.$refs.removeModal.open();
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
      AddBoundary(val) {
        const el = val;
        if (el.manufacturer.displayName && el.manufacturer.displayName.length) {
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
        const showObj = el.manufacturer?.shows?.find(
          (show) => show.storeId == this.storeId
        );
        if (showObj) {
          el.manufacturer['active'] = showObj.isShow;
        } else {
          el.manufacturer['active'] = true;
        }
        this.items.push(el);
        this.editBoundary(el);
      },
      async fetchBoundaries() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/boundaries/get/${vm.storeId}`);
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

            const showObj = el.manufacturer?.shows?.find(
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
    },
  };
</script>

<style lang="scss" scoped>
  .v-data-table::v-deep {
    background: transparent;

    th {
      visibility: hidden;
    }
  }
</style>
