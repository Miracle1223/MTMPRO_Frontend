<template>
  <div>
    <v-card flat>
      <v-card-text class="pt-7">
        <v-btn
          color="primary"
          id="add-orders-button"
          @click="$refs.createModal.open()"
          class="btn-xs-100 elevation-0"
        >
          <v-icon size="17" dark left>mdi-plus</v-icon>
          Add Ticket
        </v-btn>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          show-expand
          single-expand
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
            <v-btn icon small @click="showRemoveTicketModal(item)">
              <v-icon size="16" color="error">mdi-trash-can-outline</v-icon>
            </v-btn>
          </template>
          <template v-slot:expanded-item="{ headers, item }">
            <td :colspan="headers.length">
              <v-row class="my-5 mx-0">
                <v-col cols="8">
                  Alterations
                  <v-card outlined class="">
                    <v-list dense class="py-0">
                      <!-- <transition-group name="slide-x-transition" tag="div"> -->
                      <v-list-item
                        class="my-0 selected-alts-item"
                        v-for="alteration in item.fields"
                        :key="alteration.id"
                      >
                        <v-list-item-title
                          >{{ alteration.listField.list.garmentType.name }}
                        </v-list-item-title>
                        <v-list-item-title
                          >{{ alteration.action }}
                        </v-list-item-title>
                        <v-list-item-title>{{
                          alteration.listField.name
                        }}</v-list-item-title>
                        <v-list-item-title>{{
                          alteration.amount
                        }}</v-list-item-title>
                        <v-list-item-title>{{
                          alteration.note
                        }}</v-list-item-title>
                        <!-- <v-list-item-action class="my-1">
                        <v-btn icon @click="removeAlteration(alteration)">
                          <v-icon color="error" size="17">
                            mdi-trash-can-outline
                          </v-icon>
                        </v-btn>
                      </v-list-item-action> -->
                      </v-list-item>
                      <!-- </transition-group> -->
                    </v-list>
                  </v-card>
                </v-col>
                <v-col cols="3">
                  Notes:
                  <div v-html="item.note" class="note-text"></div>
                </v-col>
              </v-row>
            </td>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <add-ticket-modal
      ref="createModal"
      :garments="garments"
      @added="$emit('fetch-tickets')"
    ></add-ticket-modal>
    <dialog-delete-item
      :isLoading="loadingRemove"
      :item="'field'"
      @remove="removeTicket()"
      ref="removeModal"
    />
  </div>
</template>
<script>
import AddTicketModal from "@/components/store/alterations/AddTicketModal";
import DialogDeleteItem from "@/components/store/DialogDeleteItem";
import { filters } from "@/utils/utils";
import { mapGetters } from "vuex";

export default {
  name: "CustomerAlterations",
  components: {
    AddTicketModal,
    DialogDeleteItem,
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
        { text: "", value: "data-table-expand", align: "center" },
        { text: "Date", value: "created" },
        { text: "Due Date", value: "expectedBy" },
        { text: "Created by", value: "createdBy" },
        { text: "Garment Type", value: "garmentType" },
        { text: "Garment #", value: "garmentNumber" },
        // { text: "Note", value: "note" },
        { text: "Image", value: "images", align: "center" },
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
