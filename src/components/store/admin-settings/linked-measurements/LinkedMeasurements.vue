<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Connected Measurements</v-card-title>
      <v-card-text>
        <p>
          Automatically copy measurements across different garments and
          manufacturers.
        </p>
        <p>
          Create a connection for each measurement, or option you want to
          connect.
        </p>
        <p>
          When a connection is present, the first measurement entered for a
          specific customer, will automatically be sent to all other
          measurements within the connection for that customer.
          <router-link to="/help/248" class="underline">Learn more</router-link>
          .
        </p>
      </v-card-text>
      <v-card-text
        class="pa-3 mx-6 mt-3 mb-8"
        style="background: #eff9ff; border-bottom: #4b9ed6 2px solid"
        v-if="!isLinkedEnabled"
      >
        <div>
          <v-btn
            dark
            color="#4b9ed6"
            depressed
            class="mb-1"
            @click="$refs.upgradeModal.open()"
          >
            <v-icon size="18" left>mdi-arrow-up-bold-circle</v-icon>
            Upgrade
          </v-btn>
        </div>
        <div class="mt-3">
          <ul>
            <li>
              Allows you to automatically copy measurements to other garments
            </li>
            <li>
              Connect measurement number values or single-select options like
              posture
            </li>
            <li>
              Connections can be applied automatically or manually, with the
              ability to overwrite existing values
            </li>
          </ul>
          <!-- <div class="mt-3">
            <router-link :to="'/help/3'">Learn more</router-link>
          </div> -->
        </div>
      </v-card-text>
      <v-card-text class="pt-3">
        <v-card flat :disabled="!isLinkedEnabled">
          <v-btn
            id="new-form"
            @click="openAddModal"
            :block="$vuetify.breakpoint.xs"
            color="primary"
            class="mb-6"
          >
            <v-icon left size="16" dark>mdi-link-variant</v-icon>
            Create Connection
          </v-btn>
          <!-- <v-text-field
          placeholder="Search Templates"
          v-model="search"
          solo
          flat
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field> -->
          <v-data-table
            :headers="headers"
            :items="items"
            :loading="false"
            no-data-text="There are currently no connected measurements. Click 'Add Connection' to get started."
            :items-per-page="-1"
            hide-default-footer
          >
            <template v-slot:[`item.type`]="{ item }">
              <span v-if="item.type == 'measurements'">
                Measurement
                <v-chip
                  class="text-capitalize grey--text px-2 ml-auto"
                  color="grey lighten-4"
                  label
                  small
                  v-if="item.suggestionMeasurementType"
                >
                  {{ item.suggestionMeasurementType }}
                </v-chip>
              </span>
              <span v-else>Single Select</span>
            </template>

            <template v-slot:[`item.action`]="{ item }">
              <v-btn
                small
                elevation="1"
                class="mr-2"
                @click="editLinkedMeasurement(item)"
              >
                <v-icon size="14" left>mdi-pencil</v-icon>
                Edit
              </v-btn>
              <v-btn
                small
                color="error"
                icon
                @click="deleteLinkedMeasurement(item)"
              >
                <v-icon size="15">mdi-trash-can-outline</v-icon>
              </v-btn>
            </template>
          </v-data-table>
        </v-card>
        <!-- dialogue / modal for selecting garment-type -->
      </v-card-text>
      <add-linked-measurement-modal
        ref="addLinkedMeasurementsModal"
        :items="items"
        :mode="modalMode"
        :edit-item="editItem"
        @added="fetchLinkedMeasurements"
        @updated="fetchLinkedMeasurements"
      ></add-linked-measurement-modal>
      <!-- <edit-linked-measurement-modal
        ref="editLinkedMeasurementsModal"
        :items="items"
        @updated="fetchLinkedMeasurements"
      ></edit-linked-measurement-modal> -->
      <dialog-delete-item
        :item="'template'"
        :isLoading="loadingRemove"
        @remove="removeLinkedMeasurement"
        ref="removeModal"
      />
      <upgrade-modal ref="upgradeModal" />
    </v-card>
  </div>
</template>

<script>
  import AddLinkedMeasurementModal from '@/components/store/admin-settings/linked-measurements/AddLinkedMeasurementModal.vue';
  // import EditLinkedMeasurementModal from '@/components/store/admin-settings/linked-measurements/EditLinkedMeasurementModal.vue';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';
  import { mapActions, mapGetters } from 'vuex';
  import mixin from '@/utils/mixin';
  import UpgradeModal from '@/components/store/UpgradeModal';

  export default {
    name: 'manageLinkedMeasurements',
    mixins: [mixin],
    components: {
      AddLinkedMeasurementModal,
      // EditLinkedMeasurementModal,
      DialogDeleteItem,
      UpgradeModal,
    },
    data() {
      return {
        headers: [
          { text: 'Connection Name', value: 'name' },
          { text: 'Type', value: 'type' },
          { value: 'action', sortable: false, align: 'right' },
        ],
        items: [],
        curItem: {},
        loadingRemove: false,
        editItem: null,
        modalMode: 'add',
      };
    },
    created() {
      this.fetchLinkedMeasurements();
    },
    mounted() {
      if (this.isOpenModalInSettings) {
        this.$refs.addLinkedMeasurementsModal.open();
        this.setOpenModalInSettings(false);
      }
    },
    computed: {
      ...mapGetters(['storeId', 'isLinkedEnabled', 'isOpenModalInSettings']),
    },
    methods: {
      ...mapActions(['setOpenModalInSettings']),
      deleteLinkedMeasurement(param) {
        this.curItem = {};
        this.curItem = param;
        this.$refs.removeModal.open();
      },
      openAddModal() {
        this.modalMode = 'add';
        this.editItem = null;
        this.$refs.addLinkedMeasurementsModal.open();
      },
      editLinkedMeasurement(item) {
        this.modalMode = 'edit';
        this.editItem = item;
        this.$refs.addLinkedMeasurementsModal.open(item);
      },
      async fetchLinkedMeasurements() {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/linked-measurement?storeId=${vm.storeId}`
          );
          vm.items = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async removeLinkedMeasurement() {
        const vm = this;
        try {
          vm.loadingRemove = true;
          await vm.$http.delete(`/linked-measurement/${vm.curItem.id}`);
          const obj = {
            message: 'Successfully deleted',
            color: 'success',
          };
          vm.loadingRemove = false;
          vm.$root.openSnackbar(obj);
          vm.$refs.removeModal.cancel();
          vm.fetchLinkedMeasurements();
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
    },
  };
</script>

<style lang="scss" scoped></style>
