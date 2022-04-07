<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline pb-7"> Pending POs </v-card-title>
      <!-- <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-0"
      >
        <v-btn
          color="primary"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          class="elevation-0"
        >
          <v-icon dark left size="18">mdi-plus</v-icon>Pending
        </v-btn>
        <v-text-field
          placeholder="Search Orders"
          v-model="search"
          solo
          flat
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text> -->
      <v-card-text class="pt-2">
        <v-data-table
          :fields="'Date'"
          :headers="poHeaders"
          :items="pendingPO"
          :items-per-page="-1"
          hide-default-footer
          class="elevation-0 custom-action-icon"
          no-data-text="There are no orders. Create a customer record and click 'Add Order' to get started."
        >
          <!-- <template v-slot:[`item.createdBy`]="{ item }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on }">
                <v-avatar size="28" class="mr-2" v-on="on">
                  <img
                    alt="Avatar"
                    :src="item.createdBy"
                    class="img-optimize"
                  />
                </v-avatar>
              </template>
              <span
                >{{ item.createdByFirstName }}
                {{ item.createdByLastName }}</span
              >
            </v-tooltip>
          </template> -->
          <template v-slot:[`item.notes`]="{ item }">
            <v-menu
              transition="slide-y-transition"
              offset-y
              max-width="350px"
              open-on-hover
            >
              <template v-slot:activator="{ on }">
                <div
                  v-html="item.notes"
                  v-on="on"
                  v-if="item.notes"
                  class="notes-text"
                ></div>
              </template>
              <v-card
                ><v-card-text class="notes-text pa-3"
                  ><span v-html="item.notes"></span></v-card-text
              ></v-card>
            </v-menu>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-menu>
              <template v-slot:activator="{ on: onMenu }">
                <v-btn
                  icon
                  :small="$vuetify.breakpoint.smAndUp"
                  class="float-right"
                  v-on="onMenu"
                >
                  <v-icon size="20">mdi-dots-vertical</v-icon>
                </v-btn>
              </template>
              <v-card>
                <v-list dense class="py-0" style="font-weight: 400 !important">
                  <v-list-item class="pl-4 pr-10">
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-email-fast-outline</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Send Now</v-list-item-title>
                  </v-list-item>

                  <v-list-item class="pl-4 pr-10">
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-text-box-plus-outline</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Add Note</v-list-item-title>
                  </v-list-item>

                  <v-list-item class="pl-4 pr-10">
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-magnify-expand</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>View Fabrics</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-card>
            </v-menu>
          </template>
        </v-data-table>
      </v-card-text>
      <v-card-title class="headline pt-12 pb-7">Fabrics</v-card-title>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-0"
      >
        <v-text-field
          placeholder="Search Fabrics"
          v-model="search"
          solo
          flat
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          class="ml-n3"
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text>
      <v-card-text class="pt-2">
        <v-data-table
          :fields="'Date'"
          :headers="fabricHeaders"
          :items="fabricItems"
          :items-per-page="10"
          :search="search"
          class="elevation-0 custom-action-icon"
          no-data-text="There are no orders. Create a customer record and click 'Add Order' to get started."
        >
          <template v-slot:[`item.fabricStatus`]="{ item }">
            <div class="d-flex align-center">
              <v-icon color="orange" size="18" class="mr-1"
                >mdi-clock-time-four</v-icon
              >
              Pending
            </div>
            <div class="d-flex align-center">
              <v-icon color="green" size="18" class="mr-1"
                >mdi-check-circle</v-icon
              >
              Ordered 3/24/22
            </div>
            <div class="d-flex align-center">
              <v-icon color="grey darken-1" size="18" class="mr-1"
                >mdi-pause-circle</v-icon
              >
              On Hold
            </div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-menu>
              <template v-slot:activator="{ on: onMenu }">
                <v-btn
                  icon
                  :small="$vuetify.breakpoint.smAndUp"
                  class="float-right"
                  v-on="onMenu"
                >
                  <v-icon size="20">mdi-dots-vertical</v-icon>
                </v-btn>
              </template>
              <v-card>
                <v-list dense class="py-0">
                  <v-list-item class="pl-4 pr-10">
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-pause-circle-outline</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Place fabric on Hold</v-list-item-title>
                  </v-list-item>

                  <v-list-item class="pl-4 pr-10">
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-close</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Remove from PO</v-list-item-title>
                  </v-list-item>
                </v-list>
              </v-card>
            </v-menu>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <DialogAddOrder ref="DialogAddOrder" />
  </v-container>
</template>

<script>
import DialogAddOrder from "@/components/store/DialogAddOrder";
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/utils";
export default {
  name: "Orders",
  components: {
    DialogAddOrder,
  },
  created() {
    this.fetchAllOrders();
  },
  data() {
    return {
      pendingPO: [
        {
          created: "4/6/22",
          source: "Gladson",
          noFabrics: "4",
          poNumber: "4596",
          shipTo: "Trands",
          note: "Here are some notes",
          sendDate: "4/8/22",
        },
      ],
      poHeaders: [
        { text: "Generated", value: "created" },
        { text: "PO #", value: "poNumber" },
        { text: "Source", value: "source" },
        { text: "Fabrics", value: "noFabrics" },
        { text: "Ship To", value: "shipTo" },
        { text: "Note", value: "note", width: "300px" },
        { text: "Auto-Send", value: "sendDate" },
        {
          text: "",
          value: "action",
          sortable: false,
          align: "right",
          width: "100px",
        },
      ],
      fabricItems: [
        {
          added: "3/30/22",
          client: "John Smith",
          fabSource: "Gladson",
          fabricNumber: "N232-23",
          fabricDesc: "grey herringbone",
          quantity: "4.125",
          associatedPO: "4596",
        },
        {
          added: "3/30/22",
          client: "Bill Ding",
          fabSource: "Ariston",
          fabricNumber: "RR-23",
          fabricDesc: "Navy hopsack",
          quantity: "2",
          associatedPO: "4582",
        },
      ],
      fabricHeaders: [
        { text: "Added", value: "added" },
        { text: "Client", value: "client" },
        { text: "Source", value: "fabSource" },
        { text: "Fabric #", value: "fabricNumber" },
        { text: "Description", value: "fabricDesc" },
        { text: "Quantity", value: "quantity" },
        { text: "PO #", value: "associatedPO" },
        {
          text: "Status",
          value: "fabricStatus",
          width: "136px",
        },
        {
          text: "",
          value: "action",
          sortable: false,
          align: "right",
          width: "136px",
        },
      ],

      orders: [],
      search: "",
    };
  },
  methods: {},
};
</script>

<style scoped lang="scss">
tbody tr {
  .hover-icon {
    opacity: 0;
    margin-top: 4px;
  }
  &:hover .hover-icon {
    opacity: 1;
  }
}
</style>
