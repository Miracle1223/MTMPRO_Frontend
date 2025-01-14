<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">CMT Fabric Suppliers</v-card-title>
      <v-card-text>
        <p>
          Add your preferred fabric suppliers to be selected when creating new
          CMT garments. Use this setting if you order fabrics directly from your
          own fabric suppliers. Suppliers entered here can be ordered from using
          the
          <router-link to="?tab=fabricPos" class="underline">
            Purchase Orders
          </router-link>
          feature.
        </p>
        <v-card-text class="notice-info notice-info-text d-flex align-center">
          <v-icon
            color="notice"
            size="16"
            class="mr-2"
            style="margin-top: -1px"
          >
            mdi-lightbulb-on
          </v-icon>
          <div>
            If your manufacturer orders fabrics for you, you can set up which
            suppliers they order from in the
            <router-link to="?tab=manufacturers" class="underline">
              Manufacturer Settings
            </router-link>
            .
          </div>
        </v-card-text>
      </v-card-text>
      <v-card-text class="pt-3">
        <v-btn
          id="new-form"
          @click="$refs.chooseModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : ''"
          color="primary"
          dark
          class="mb-6"
        >
          <v-icon left size="16" dark>mdi-plus</v-icon>
          Add Supplier
        </v-btn>
        <v-data-table
          :headers="headers"
          :items="fabricSources ? fabricSources : []"
          :items-per-page="-1"
          sort-by="name"
          :loading="fabricSources === null"
          no-data-text="Click '+ Fabric Supplier' to add a new supplier to your account"
          :mobile-breakpoint="200"
          :search="search"
          hide-default-footer
        >
          <template v-slot:[`item.unit`]="{ item }">
            <div v-if="item.unit != item.targetUnit">
              <div v-if="item.unit">
                Meters
                <v-icon
                  v-if="$vuetify.breakpoint.smAndUp"
                  size="18"
                  color="grey darken-2"
                  style="margin-top: -2px"
                >
                  mdi-arrow-right-thin
                </v-icon>
                Yards
              </div>
              <div v-else>
                Yards
                <v-icon
                  v-if="$vuetify.breakpoint.smAndUp"
                  size="18"
                  color="grey darken-2"
                  style="margin-top: -2px"
                >
                  mdi-arrow-right-thin
                </v-icon>
                Meters
              </div>
            </div>
            <div v-else>
              <div v-if="item.unit">Meters</div>
              <div v-else>Yards</div>
            </div>
            <!-- {{ getUnitString(item) }} -->
          </template>
          <template v-slot:[`item.status`]="{ item }">
            <active-chip :active="item.status"></active-chip>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              id="manage-manufacturer-displayName"
              class="mr-2"
              @click="manageSupplier(item)"
            >
              <v-icon size="13" left>mdi-cog</v-icon>
              Settings
            </v-btn>
            <v-btn
              small
              @click="deleteSelectedFabricSource(item)"
              color="error"
              icon
            >
              <v-icon size="15">mdi-trash-can-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <select-fabric-source-modal
      ref="chooseModal"
      @selected="fetchSelectedFabricSourcesForUnit"
    ></select-fabric-source-modal>
    <dialog-delete-item
      :item="'fabric source'"
      :isLoading="loadingRemove"
      @remove="doRemoveSelectedFabricSource()"
      ref="removeModal"
    />
  </div>
</template>

<script>
  import { mapActions, mapGetters } from 'vuex';
  import SelectFabricSourceModal from '@/components/store/admin-settings/fabric-suppliers/SelectFabricSourceModal';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';
  import ActiveChip from '@/components/ActiveChip.vue';

  export default {
    components: {
      SelectFabricSourceModal,
      DialogDeleteItem,
      ActiveChip,
    },
    async created() {
      await this.fetchSelectedFabricSourcesForUnit();
    },
    computed: {
      ...mapGetters(['storeId', 'isPOEnabled']),
    },
    data() {
      return {
        fabricSources: [],
        headers: [
          { text: 'Name', value: 'name' },
          { text: 'Status', value: 'status' },
          { text: 'Unit', value: 'unit' },
          { value: 'action', align: 'right', sortable: false, width: '156px' },
        ],
        search: '',
        loadingRemove: false,
        btnloader: false,
        curFabricSource: null,
        curDefaultQuantity: null,
        forms: [],
        items: [],
      };
    },
    methods: {
      ...mapActions(['setLoading']),
      async fetchSelectedFabricSourcesForUnit() {
        try {
          const resp = await this.$http.get(
            `/fabric-sources/select-for-unit/${this.storeId}`
          );
          resp.data.sort((fs1, fs2) => {
            if (fs1.name > fs2.name) {
              return -1;
            } else if (fs1.name < fs2.name) {
              return 1;
            }
            return 0;
          });
          this.fabricSources = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      deleteSelectedFabricSource(item) {
        this.curFabricSource = item;
        this.$refs.removeModal.open();
        return;
      },
      deleteSelectedDefaultQuantity(item) {
        this.curDefaultQuantity = item;
        this.$refs.removeModalForDQ.open();
        return;
      },
      // editUnit(item) {
      //   this.$refs.editUnitModal.open(item);
      // },
      manageSupplier(item) {
        this.$emit('manage-supplier', item);
      },
      async doRemoveSelectedFabricSource() {
        const vm = this;
        vm.loadingRemove = true;
        try {
          const resp = await vm.$http.delete(
            `/fabric-sources/delete/${vm.storeId}/${vm.curFabricSource.id}`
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
        await vm.fetchSelectedFabricSourcesForUnit();
      },
    },
  };
</script>

<style scoped lang="scss">
  @media only screen and (max-width: 600px) {
    .theme--light.v-data-table
      > .v-data-table__wrapper
      > table
      > tbody
      > tr:not(:last-child)
      > td:last-child {
      display: none;
    }

    .v-data-table::v-deep
      > .v-data-table__wrapper
      .v-data-table__mobile-row:last-child {
      padding: 24px 0 22px;
      margin-bottom: 0px;
    }
  }
</style>
