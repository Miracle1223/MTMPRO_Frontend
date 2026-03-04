<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="500">
    <v-card class="pa-1">
      <v-card-title>Copy Libraries From Another Manufacturer</v-card-title>
      <v-card-text class="pt-0">
        <div class="mb-6">
          Select a manufacturer to view the available libraries.
        </div>
        <v-form ref="form" autocomplete="off">
          <!-- Manufacturer -->
          <v-autocomplete
            label="Manufacturer"
            :items="manufacturers"
            item-text="name"
            item-value="id"
            v-model="curManufacturer"
            hide-details
            outlined
            clearable
            tabindex="2"
            class="mb-6"
          >
            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Manufacturers</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>

          <!-- Libraries -->
          <v-card
            outlined
            class="custom-scroll"
            style="max-height: 300px; height: 300px; overflow: auto"
          >
            <v-fade-transition mode="out-in">
              <div v-if="curManufacturer" key="1">
                <v-text-field
                  v-model="search"
                  label="Search"
                  prepend-inner-icon="mdi-magnify"
                  clearable
                  flat
                  solo
                  hide-details
                  dense
                ></v-text-field>
                <v-divider></v-divider>
                <v-list
                  dense
                  class="py-0 mt-2"
                  style="border-radius: 6px"
                  key="1"
                >
                  <v-list-item-group
                    multiple
                    v-model="selectedLibraryIds"
                    color="primary"
                  >
                    <v-list-item
                      v-for="(item, i) in filteredTrimmingLibraries"
                      :key="i"
                      :value="item.id"
                    >
                      <v-list-item-action class="mr-4">
                        <v-icon
                          v-if="selectedLibraryIds.includes(item.id)"
                          color="primary"
                        >
                          mdi-radiobox-marked
                        </v-icon>
                        <v-icon v-else>mdi-radiobox-blank</v-icon>
                      </v-list-item-action>

                      <v-list-item-content>
                        <v-list-item-title>{{ item.name }}</v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list-item-group>
                </v-list>
              </div>
              <div v-else key="2">
                <v-card-text class="grey--text font-italic">
                  No libraries available
                </v-card-text>
              </div>
            </v-fade-transition>
          </v-card>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="createLibFromMfr()"
          :disabled="!curLibraries.length"
        >
          Copy Library
        </v-btn>
        <v-btn
          text
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import _ from 'lodash';

  export default {
    props: {
      activator: String,
      manu: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        dialog: false,
        curStore: null,
        manufacturers: [],
        trimmingLibraries: [],
        curManufacturer: null,
        curLibraries: [],
        curFieldIndices: [],
        search: '',
        selectedLibraryIds: [],
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      filteredTrimmingLibraries() {
        const search = (this.search || '').toLowerCase();
        return this.trimmingLibraries.filter((item) =>
          item.name.toLowerCase().includes(search)
        );
      },
    },
    watch: {
      curManufacturer(v) {
        if (!v) {
          this.trimmingLibraries = [];
          this.curFieldIndices = [];
        } else {
          this.fetchTrimmingLibraries();

          this.curFieldIndices = [];
        }
      },
      search() {
        this.curFieldIndices = this.curLibraries
          .map((el) => this.filteredTrimmingLibraries.indexOf(el))
          .filter((el) => el != -1);
      },
      selectedLibraryIds(newVal) {
        if (newVal && newVal.length) {
          this.curLibraries = this.filteredTrimmingLibraries.filter((f) =>
            newVal.includes(f.id)
          );
        } else {
          this.curLibraries = [];
        }
      },
    },
    methods: {
      isSelected(item) {
        return (
          this.curLibraries && this.curLibraries.find((el) => el.id == item.id)
        );
      },
      open() {
        this.dialog = true;
        this.resetForm();
      },
      resetForm() {
        this.search = '';
        this.selectedLibraryIds = [];
        this.curStore = this.storeId;
        this.fetchManufacturers();
        this.curManufacturer = null;
        this.curLibraries = [];
        this.curFieldIndices = [];
      },
      async fetchManufacturers() {
        const vm = this;
        try {
          let url;

          if (vm.curStore) {
            url = `/manufacturers?storeId=${vm.curStore}`;
          } else {
            url = '/manufacturers?fromGlobal=1';
          }
          const resp = await vm.$http.get(url);

          vm.manufacturers = resp.data
            .filter((el) => el.id != vm.manu.id)
            .sort((a, b) => a.name.localeCompare(b.name));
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
        const payload = {
          storeId: vm.storeId,
          manufacturerId: vm.curManufacturer,
          includeTemplates: true,
        };
        try {
          const resp = await vm.$http.post(`/trimming-library/all`, payload);

          vm.trimmingLibraries = [...resp.data].sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async createLibFromMfr() {
        const vm = this;
        const payload: Record<string, any> = {
          ids: this.selectedLibraryIds,
        };
        if (vm.$route.name === 'admin-settings') {
          payload.storeId = vm.storeId;
          payload.manufacturerId = vm.manu ? vm.manu.id : null;
        } else if (
          vm.$route.name !== 'admin-settings' &&
          vm.$route.name !== 'garment-types'
        ) {
          payload.manufacturerId = vm.manu ? vm.manu.id : null;
        }
        try {
          const resp = await vm.$http.post(
            '/trimming-library/createLibFrmManu',
            payload
          );
          this.$emit('libraryCreated', resp.data);
          this.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
