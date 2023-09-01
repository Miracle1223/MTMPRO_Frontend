<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="450"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card class="pa-1">
      <template v-if="filteredMeasurements.length !== 0">
        <v-card-title>Measure Multiple Garments</v-card-title>
        <v-card-text class="pb-1 pt-0" style="min-height: 52px">
          Select garments in the sequence that you would like them to be
          displayed when entering measurements.</v-card-text
        >
        <v-card-text class="scrollable pt-0 custom-scroll">
          <v-data-table
            class="action-icon"
            :headers="headers"
            :items="filteredMeasurements"
            item-key="name+manufacturer.showName"
            :sort-by="['name', 'manufacturer.showName']"
            :sort-desc="[false, false]"
            multi-sort
            :loading="false"
            no-data-text="No Data"
            :items-per-page="-1"
            hide-default-footer
            @click:row="(item) => selectItem(item, 'Table')"
            group-by="manufacturer.showName"
            hide-default-header
          >
            <template v-slot:[`group.header`]="{ group }">
              <td colspan="2">
                <v-card-subtitle class="caps pt-7 pl-0 pr-0 pb-2">{{
                  group
                }}</v-card-subtitle>
              </td>
            </template>
            <template v-slot:[`item.action`]="{ item }">
              <v-simple-checkbox
                v-model="item.action"
                color="primary darken-1"
                @click="selectItem(item, 'Checkbox')"
                hide-details
                :ripple="false"
              ></v-simple-checkbox>
            </template>
          </v-data-table>
        </v-card-text>
        <ModalButtons
          @cancel="cancel"
          @save="continueAddOrder"
          saveText="Continue"
          :loading="loadingEMModalForAdd"
          :disableBtn="disableBtn"
        />
      </template>

      <template v-else>
        <v-card-title>Garment Form Required</v-card-title>
        <v-card-text class="pt-0 pb-8">
          You must first
          <router-link :to="'/settings#forms'">add a garment form</router-link>
          before you can add any customer measurements.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text large @click="cancel()" class="px-12"> Cancel </v-btn>
          <v-btn
            large
            depressed
            color="primary"
            :to="'/settings'"
            class="px-12"
          >
            Add A Form
          </v-btn>
        </v-card-actions>
      </template>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import ModalButtons from "@/components/utility/ModalButtons.vue";
import { mapGetters } from "vuex";
export default {
  components: {
    ModalButtons,
  },
  props: {
    activator: String,
    itemsForMeasurements: {
      type: Array,
      default: () => [],
    },
    preselect: {
      type: Boolean,
      default: false,
    },
    loadingEMModalForAdd: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      isOpen: false,
      // isLoading: true,
      allowSpaces: [],
      disableBtn: false,
      headers: [
        // { text: "Manufacturer", value: "manufacturer.showName" },
        { text: "Add", value: "action", sortable: false },
        { text: "Garment", value: "name" },
      ],
      isLoadedManuShows: false,
      manuShows: [],
    };
  },
  watch: {
    allowSpaces(val) {
      if (val && val.length) {
        this.disableBtn = false;
      } else {
        this.disableBtn = true;
      }
    },
    loadingEMModalForAdd() {
      if (this.loadingEMModalForAdd === false) {
        this.cancel();
      }
    },
  },
  computed: {
    ...mapGetters(["ongoingCustomer", "storeId"]),
    filteredMeasurements() {
      return this.itemsForMeasurements.filter((item) => {
        const manuId = item.manufacturer.id;
        const manuShow = this.manuShows.find((show) => show.manu.id == manuId);

        if (manuShow) {
          return manuShow.isShow;
        }
        return true;
      });
    },
  },
  created() {
    this.getManuShows();
  },
  methods: {
    async getManuShows() {
      const vm = this;
      try {
        const respShows = await vm.$http.get(
          `/manufacturers/show/${vm.storeId}`
        );
        this.manuShows = respShows.data;
        this.isLoadedManuShows = true;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    open() {
      this.isOpen = true;
      this.disableBtn = true;
      this.itemsForMeasurements.forEach((el) => {
        if (el.action) {
          el.action = false;
        }
      });
      //      this.setPreselect();
    },
    cancel() {
      this.isOpen = false;
      this.allowSpaces = [];
      this.disableBtn = false;
    },
    continueAddOrder() {
      const vm = this;
      const items = vm.allowSpaces;
      vm.$emit("continue", items);
      // vm.cancel();
    },
    selectItem(val, call) {
      if (call === "Table") {
        this.filteredMeasurements.forEach((el) => {
          if (el.id === val.id && el.manufacturer.id === val.manufacturer.id) {
            el.action = !el.action;
          }
        });
      }
      if (val.action) {
        this.allowSpaces.push(val);
      } else {
        this.allowSpaces = this.allowSpaces.filter(
          (el) =>
            el.id !== val.id ||
            (el.id === val.id && el.manufacturer.id !== val.manufacturer.id)
        );
      }
    },
    setPreselect() {
      if (
        this.preselect &&
        this.filteredMeasurements &&
        this.filteredMeasurements.length
      ) {
        this.filteredMeasurements.forEach((el) => {
          this.allowSpaces.push(el);
        });
      }
    },
  },
};
</script>

<style scoped lang="scss">
.v-data-table::v-deep {
  .v-data-table-header__sort-badge {
    display: none;
  }
  tr {
    cursor: pointer;
    i {
      font-size: 20px;
    }
  }
  td:nth-child(1) {
    width: 36px !important;
    max-width: 36px;
  }
}
// }
</style>
