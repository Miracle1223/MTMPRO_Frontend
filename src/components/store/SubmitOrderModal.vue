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
      <v-card-title class="title">Add Measurements</v-card-title>
      <v-card-text class="scrollable pt-0">
        <v-data-table
          class="action-icon"
          :headers="headers"
          :items="desserts"
          :sort-by="['manufacturer.showName', 'name']"
          :sort-desc="[false, false]"
          multi-sort
          :loading="false"
          no-data-text="No Data"
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          @click:row="item => selectItem(item, 'Table')"
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-simple-checkbox
              v-model="item.action"
              color="primary"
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
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import ModalButtons from "@/components/utility/ModalButtons.vue";
export default {
  components: {
    ModalButtons
  },
  props: {
    activator: String,
    itemsForMeasurements: {
      type: Array,
      default: () => []
    },
    preselect: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isOpen: false,
      isLoading: true,
      disableBtn: false,
      headers: [
        { text: "Calories", value: "garmentType" },
        { text: "Fat (g)", value: "fat" },
        { text: "Carbs (g)", value: "carbs" },
        { text: "Protein (g)", value: "protein" },
        { text: "Iron (%)", value: "iron" },
        { text: "", value: "data-table-expand" }
      ],
      desserts: [
        {
          manfDisplayName: "Adriano Bespoke",
          garmentType: "2-Piece Suit",
          orderNo: 225 - 9,
          fat: 6.0,
          carbs: 24,
          protein: 4.0,
          iron: "1%"
        }
      ]
    };
  },
  watch: {
    allowSpaces(val) {
      if (val && val.length) {
        this.disableBtn = false;
      } else {
        this.disableBtn = true;
      }
    }
  },
  methods: {
    open() {
      this.isOpen = true;
      this.disableBtn = true;
    },
    cancel() {
      this.isOpen = false;
    },
    continueAddOrder() {
      const vm = this;
      const items = vm.allowSpaces;
      vm.$emit("continue", items);
      vm.cancel();
    },
    selectItem(val, call) {
      if (call === "Table") {
        this.itemsForMeasurements.forEach(el => {
          if (el.id === val.id && el.manufacturer.id === val.manufacturer.id) {
            el.action = !el.action;
          }
        });
      }
      if (val.action) {
        this.allowSpaces.push(val);
      } else {
        this.allowSpaces = this.allowSpaces.filter(
          el =>
            el.id !== val.id ||
            (el.id === val.id && el.manufacturer.id !== val.manufacturer.id)
        );
      }
    }
  }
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
      font-size: 22px;
    }
  }
}
// }
</style>
