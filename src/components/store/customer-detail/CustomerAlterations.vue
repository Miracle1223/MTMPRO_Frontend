<template>
  <div>
    <v-card flat>
      <v-card-text class="pt-7">
        <!-- <div
          v-if="!isAltsEnabled"
          class="mb-5 pa-3"
          style="background: #eff9ff"
        >
          <div>
            <v-btn
              dark
              color="#4b9ed6"
              depressed
              class="mb-1"
              @click="$refs.upgradeModal.open()"
            >
              <v-icon size="18" left>mdi-arrow-up-bold-circle</v-icon
              >Upgrade</v-btn
            >
          </div>
          <div>
            Upgrade to create, track, and manage alterations and printable
            alteration tickets.
             <router-link :to="'/help/3'">Learn more</router-link>
          </div>
        </div> -->
        <v-btn
          color="primary"
          id="add-orders-button"
          @click="$refs.createModal.open()"
          class="btn-xs-100 elevation-0"
          :disabled="!isAltsEnabled"
        >
          <v-icon size="17" dark left>mdi-plus</v-icon>
          Add Ticket
        </v-btn>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          class="custom-action-icon elevation-0"
          :loading="isLoadingAlterationTickets"
          loading-text="Loading... please wait"
          :headers="headers"
          :items="alterationTickets"
          :items-per-page="-1"
          no-data-text="This customer has no alterations. Click 'Add Ticket' to create one."
          hide-default-footer
        >
          <template v-slot:[`item.created`]="{ item }">
            <span>{{ item.createdDate | twoformatyear1 }}</span>
          </template>
          <template v-slot:[`item.expectedBy`]="{ item }">
            <span>{{ item.garmentObj.expectedBy | twoformatyear1 }}</span>
          </template>
          <template v-slot:[`item.garmentType`]="{ item }">
            <span>{{ item.garmentObj.garmentType }}</span>
          </template>
          <template v-slot:[`item.garmentNumber`]="{ item }">
            <span>{{ item.garmentObj.garmentNumber }}</span>
          </template>
          <template v-slot:[`item.createdBy`]="{ item }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on }">
                <v-avatar size="25" class="mr-2" v-on="on">
                  <img
                    alt="Avatar"
                    :src="item.garmentObj.createdBy"
                    class="img-optimize"
                  />
                </v-avatar>
              </template>
              <span>{{ item.garmentObj.createdByName }}</span>
            </v-tooltip>
          </template>
          <template v-slot:[`item.images`]="{ item }">
            <div class="d-flex items-center justify-center">
              <v-avatar
                v-if="item.img1"
                tile
                size="28"
                class="mr-2"
                color="grey lighten-2"
              >
                <img alt="Image 1" :src="item.img1" class="img-optimize" />
              </v-avatar>
              <v-avatar
                v-if="item.img2"
                tile
                size="28"
                class="mr-2"
                color="grey lighten-2"
              >
                <img alt="Image 2" :src="item.img2" class="img-optimize" />
              </v-avatar>
              <v-avatar
                v-if="item.img3"
                tile
                size="28"
                class="mr-2"
                color="grey lighten-2"
              >
                <img alt="Image 3" :src="item.img3" class="img-optimize" />
              </v-avatar>
            </div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-menu
              offset-x
              left
              transition="slide-x-reverse-transition"
              nudge-top="4"
            >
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
                  <v-list-item class="pl-4 pr-10" @click="editTicket(item)">
                    <v-list-item-icon class="mr-3">
                      <v-icon size="18">mdi-pencil</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Edit Ticket</v-list-item-title>
                  </v-list-item>

                  <v-list-item class="pl-4 pr-10" @click="reviewTicket(item)">
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-file-document-outline</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Preview Ticket</v-list-item-title>
                  </v-list-item>

                  <v-list-item
                    class="pl-4 pr-10"
                    @click="downloadTicketPDF(item)"
                  >
                    <v-list-item-icon class="mr-3">
                      <v-icon size="19">mdi-tray-arrow-down</v-icon>
                    </v-list-item-icon>
                    <v-list-item-title>Download PDF</v-list-item-title>
                  </v-list-item>

                  <v-list-item
                    class="pl-4 pr-10"
                    @click="showRemoveTicketModal(item)"
                  >
                    <v-list-item-icon class="mr-3">
                      <v-icon size="18" color="error"
                        >mdi-trash-can-outline</v-icon
                      >
                    </v-list-item-icon>
                    <v-list-item-title class="error--text"
                      >Delete</v-list-item-title
                    >
                  </v-list-item>
                </v-list>
              </v-card>
            </v-menu>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <add-ticket-modal
      ref="createModal"
      :garments="garments"
      @added="$emit('fetch-tickets')"
    ></add-ticket-modal>
    <edit-ticket-modal
      ref="editModal"
      @updated="$emit('fetch-tickets')"
    ></edit-ticket-modal>
    <dialog-delete-item
      :isLoading="loadingRemove"
      :item="'ticket'"
      @remove="removeTicket()"
      ref="removeModal"
    />
    <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
    <review-ticket
      ref="reviewTicket"
      @download="downloadTicketPDF"
    ></review-ticket>
    <upgrade-modal ref="upgradeModal"> </upgrade-modal>
  </div>
</template>
<script>
import UpgradeModal from "@/components/store/UpgradeModal";
import AddTicketModal from "@/components/store/alterations/AddTicketModal";
import EditTicketModal from "@/components/store/alterations/EditTicketModal";
import DialogDeleteItem from "@/components/store/DialogDeleteItem";
import DownloadPdfSnack from "@/components/store/DownloadPdfSnack.vue";
import ReviewTicket from "@/components/store/alterations/ReviewTicket";
import { filters } from "@/utils/utils";
import { mapGetters } from "vuex";

export default {
  name: "CustomerAlterations",
  components: {
    AddTicketModal,
    DialogDeleteItem,
    DownloadPdfSnack,
    ReviewTicket,
    EditTicketModal,
    UpgradeModal,
  },
  props: {
    customer: {
      type: Object,
      default: () => {},
    },
    garments: {
      type: Array,
      default: () => [],
    },
    alterationTickets: {
      type: Array,
      default: () => [],
    },
  },
  filters,
  data() {
    return {
      hasNotes: true, //placeholder for item.notes condition
      stores: null,
      headers: [
        // { text: "", value: "data-table-expand", align: "center" },
        { text: "Date", value: "created" },
        { text: "Due Date", value: "expectedBy" },
        { text: "Ticket By", value: "createdBy" },
        { text: "Garment Type", value: "garmentType" },
        { text: "Garment #", value: "garmentNumber" },
        // { text: "General Remarks", value: "note" },
        { text: "Photos", value: "images", align: "center" },
        { value: "action", sortable: false, width: 30 },
      ],
      isLoadingAlterationTickets: false,
      loadingRemove: false,
      curTicket: null,
    };
  },
  computed: {
    ...mapGetters({
      storeId: "storeId",
    }),
    ...mapGetters(["isAltsEnabled"]),
  },
  methods: {
    showRemoveTicketModal(ticket) {
      this.curTicket = ticket;
      this.$refs.removeModal.open();
    },
    async removeTicket() {
      const vm = this;

      if (!vm.curTicket) {
        return;
      }

      try {
        vm.loadingRemove = true;
        await vm.$http.delete(
          `/alteration-lists/delete-ticket/${vm.curTicket.id}`
        );
        const obj = {
          message: "Ticket removed",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.$emit("fetch-tickets");
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.loadingRemove = false;
      vm.$refs.removeModal.cancel();
    },
    removeAlteration() {},
    async downloadTicketPDF(ticket) {
      const vm = this;
      try {
        const ticketId = ticket.id;
        const garment = ticket.garmentObj;

        vm.$refs.downloadPdfSnack.open();
        const location = window.location.origin;
        const resp = await vm.$http.post(
          `/garment/download-ticket-pdf/${ticketId}`,
          { location: location }
        );
        const arr = new Uint8Array(resp.data.data);
        const blob = new Blob([arr], { type: "application/pdf" });
        const a = document.createElement("a");
        a.style.display = "none";
        const url = window.URL.createObjectURL(blob);

        a.href = url;
        let date = new Date().toISOString().substr(0, 10);
        const mmddyyyy = vm.formatDate(date);
        a.download = `Alteration(${garment.garmentNumber}, ${garment.garmentType})_${mmddyyyy}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      } finally {
        this.$refs.downloadPdfSnack.close();
      }
    },
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split("-");
      return `${month}/${day}/${year}`;
    },
    reviewTicket(item) {
      this.$refs.reviewTicket.open(item);
    },
    editTicket(item) {
      this.$refs.editModal.open(item);
    },
  },
};
</script>
<style scoped lang="scss">
.v-data-table::v-deep {
  .note-text p {
    margin: 0;
  }
  > .v-data-table__wrapper tbody tr.v-data-table__expanded__content {
    box-shadow: none;
  }
  .v-data-table__expanded__row {
    transition: all 0.3s ease;
    background: $highlight-background-color;

    &:hover {
      transition: all 0.3s ease;
      background: $highlight-background-color !important;
    }
    td:not(.v-data-table__mobile-row) {
      border-bottom: none !important;
    }
  }
}
</style>
