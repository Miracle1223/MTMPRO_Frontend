<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline pb-8">Shipments</v-card-title>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-2"
      >
        <v-btn
          color="primary"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-3' : 'mb-3'"
          class="elevation-0"
          id="add-shipment"
          @click="$refs.addShipmentModal.open()"
        >
          <v-icon dark left size="19">mdi-package-variant-closed-plus</v-icon>
          Create Shipment
        </v-btn>
        <v-text-field
          placeholder="Search Shipments"
          v-model="search"
          hide-details
          dense
          outlined
          prepend-inner-icon="mdi-magnify"
          :style="
            $vuetify.breakpoint.smAndUp ? 'max-width:200px' : 'min-width: 100%'
          "
          class="mr-3"
          :class="{ 'mt-5': $vuetify.breakpoint.xsOnly }"
          autoCorrect="off"
          autoComplete="off"
        ></v-text-field>
      </v-card-text>
      <v-card-text>
        <v-data-table
          class="action-icon"
          :items="shipments"
          :headers="headers"
          :items-per-page="20"
          :loading="false"
          no-data-text="There are no shipments yet. Create a shipment to see it displayed here."
          :search="search"
          sort-by="created"
          :sort-desc="true"
        >
          <template v-slot:[`item.created`]="{ item }">
            <date-span :date="item.created" />
          </template>
          <template v-slot:[`item.createdBy`]="{ item }">
            <v-avatar size="24" class="mr-2">
              <img
                alt="Avatar"
                :src="item.storeUserPicture"
                class="img-optimize"
              />
            </v-avatar>
            {{ item.storeUserFirstName }} {{ item.storeUserLastName }}
          </template>
          <template v-slot:[`item.tracking`]="{ item }">
            {{ item.carrier }} {{ item.trackingNumber }}
          </template>
          <template v-slot:[`item.count`]="{ item }">
            {{ item.garmentIds | numOfShipments }}
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              class="float-right"
              @click="handleShowModal(item)"
            >
              View Shipment
            </v-btn>
          </template>
          <!-- <template v-slot:[`item.trackStatus`]="{ item }">Tracking Data</template> -->
        </v-data-table>
      </v-card-text>
    </v-card>
    <AddShipmentModal ref="addShipmentModal" @created="fetchShipments" />
    <ShipmentDetailModal ref="shipmentDetailModal" />
  </v-container>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import _ from 'lodash';
  import AddShipmentModal from '@/components/manufacturer/shipping/AddShipmentModal.vue';
  import ShipmentDetailModal from '@/components/manufacturer/shipping/ShipmentDetailModal.vue';
  import { filters } from '@/utils/filters';

  export default {
    components: {
      AddShipmentModal,
      ShipmentDetailModal,
    },
    created() {},
    mounted() {
      this.fetchShipments();
    },
    filters,
    data() {
      return {
        search: '',
        headers: [
          {
            text: 'Created',
            value: 'created',
            sortable: true,
            cellClass: 'notranslate',
          },
          {
            text: 'Created By',
            value: 'createdBy',
            sortable: true,
            cellClass: 'notranslate',
          },
          {
            text: 'Account',
            value: 'store.name',
            sortable: true,
            cellClass: 'notranslate',
          },
          { text: 'Carrier', value: 'tracking', cellClass: 'notranslate' },
          { text: 'Items', value: 'count', cellClass: 'notranslate' },
          // { text: "Status", value: "trackStatus", sortable: false },
          { value: 'action', sortable: false, width: '1%' },
        ],
        shipments: [],
      };
    },
    computed: {
      ...mapGetters(['portalId']),
    },
    methods: {
      ...mapActions({}),
      async fetchShipments() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/m/portals/shipment?portalId=${vm.portalId}`
          );
          resp.data.forEach((item) => {
            if (item.createdDate) {
              item.created = new Date(item.createdDate);
            } else {
              item.created = null;
            }
          });
          vm.shipments = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      handleShowModal(item) {
        this.$refs.shipmentDetailModal.open(item);
      },
    },
  };
</script>

<style scoped lang="scss">
  .v-autocomplete.search-tags::v-deep {
    max-width: fit-content;
    min-width: 280px;
    input {
      padding: 18px 0 18px 4px !important;
      margin-top: -2px;
    }
    .v-chip {
      position: relative;
      display: inline-block;
      padding: 0 10px !important;
      font-size: 0.875rem;
      font-weight: 400;
      border-radius: 5px;
      background: #504156 !important;
      color: #fff !important;
      height: 24px !important;
      .v-icon {
        color: rgba(255, 255, 255, 0.9);
      }
    }
  }
  .v-list::v-deep {
    .v-list-item {
      min-height: 38px;
      .v-list-item__action {
        margin: 6px 16px 6px 0;
      }
      .v-list-item__title {
        padding: 0;
        font-size: 0.875rem;
        font-weight: 400;
      }
      i.mdi-checkbox-marked {
        color: #504156 !important;
      }
      &.v-list-item--active .v-list-item__title {
        color: #504156 !important;
      }
    }
  }
  .phone-type {
    text-transform: lowercase;
    margin-left: 6px;
    color: rgba(0, 0, 0, 0.6);
  }
</style>
