<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="600"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card>
      <template v-if="filteredMeasurements.length !== 0">
        <v-card-title class="pb-3">Add Measurements</v-card-title>
        <v-card-text class="pb-5 pt-0">
          <!-- <v-icon size="16" class="mr-2" style="margin-top: -3px"
            >mdi-information-outline</v-icon
          > -->
          Select the garments below by clicking them in the order that you would
          like them to be displayed in the order form.</v-card-text
        >
        <v-card-text class="scrollable pt-0">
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
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-simple-checkbox
                v-model="item.action"
                color="accent"
                @click="selectItem(item, 'Checkbox')"
                value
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
          :goodLoading="isLoading"
          :disableBtn="disableBtn"
        />
      </template>

      <template v-else>
        <v-card-title>Garment Form Required</v-card-title>
        <v-card-text class="pt-0 pb-8">
          You must first
          <router-link :to="'/admin-settings#forms'"
            >add a garment form</router-link
          >
          before you can add any customer measurements.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text large @click="cancel()" class="px-12"> Cancel </v-btn>
          <v-btn
            large
            depressed
            color="primary"
            :to="'/admin-settings'"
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
  },
  data() {
    return {
      isOpen: false,
      isLoading: true,
      allowSpaces: [],
      disableBtn: false,
      headers: [
        { text: "Garment", value: "name" },
        { text: "Manufacturer", value: "manufacturer.showName" },
        { text: "Add", value: "action", sortable: false, width: "20px" },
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
      vm.cancel();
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
}
// }
</style>
