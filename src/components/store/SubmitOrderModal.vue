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
      <v-card-title class="title">Select Garments for Production</v-card-title>
      <v-card-text class="scrollable pt-0">
        <v-data-table
          class="action-icon"
          :headers="headers"
          :items="submitOrderData"
          :sort-desc="[false, false]"
          :sort-by="['manufacturer.name']"
          multi-sort
          :loading="false"
          no-data-text="No Data"
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
        >
          <template v-slot:[`group.header`]="{ group }">
            <td class="font-weight-bold">{{ group }}</td>
            <td></td>
            <td>
              <v-checkbox
                v-model="headerCheckbox"
                color="primary"
                :value="group"
                hide-details
                :ripple="false"
              ></v-checkbox>
            </td>
          </template>

          <template v-slot:[`item.garmentType`]="{ item }">
            <v-avatar tile size="86" color="grey"
              ><img :src="Image(item.garmentImage)"
            /></v-avatar>
            <span> {{ item.garmentTypeName }}</span>
            <span class="ml-4"> {{ item.garmentNumber }}</span>
          </template>

          <template v-slot:[`item.fabricDetails`]="{ item }">
            <span> {{ item.fabric_source }}</span>
            <span class="ml-6"> {{ item.fabric_number }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-simple-checkbox
              v-model="item.action"
              color="primary"
              value
              hide-details
              :ripple="false"
              @click="selectItem(item, 'Checkbox')"
            ></v-simple-checkbox>
          </template>
        </v-data-table>
        <div class="mt-6 d-flex justify-center align-center">
          <v-switch v-model="toggleBtn"></v-switch> I am sure I want to send
          these garments to these manufacturers
        </div>
      </v-card-text>
      <ModalButtons
        @cancel="cancel"
        @save="continueSending"
        saveText="Send"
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
    submitOrderData: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      isOpen: false,
      isLoading: true,
      disableBtn: true,
      headers: [
        { text: "Garment", value: "garmentType" },
        { text: "Fabric", value: "fabricDetails" },
        { text: "", value: "action" }
      ],
      headerCheckbox: [],
      toggleBtn: false,
      booleanForHeaderWatch: true
    };
  },
  methods: {
    open() {
      this.isOpen = true;
      this.headerCheckbox = [];
      this.booleanForHeaderWatch = true;
      this.toggleBtn = false;
    },
    cancel() {
      this.isOpen = false;
    },
    Image(val) {
      let img = require("../../assets/imgs/dummy.jpg");
      if (val) {
        img = val;
      }
      return img;
    },
    continueSending() {
      this.cancel();
    },
    selectItem(param) {
      this.booleanForHeaderWatch = false;
      if (param.action) {
        const filteredArray = this.submitOrderData.filter(
          el => param.manufacturer.id === el.manufacturer.id && !el.action
        );
        if (!filteredArray.length) {
          this.headerCheckbox.push(param.manufacturer.name);
        }
      } else {
        const filteredArray = this.headerCheckbox.filter(
          el => param.manufacturer.name === el
        );
        if (filteredArray.length) {
          const resultArray = this.headerCheckbox.filter(
            el => param.manufacturer.name !== el
          );
          this.headerCheckbox = resultArray;
        }
      }
      setTimeout(() => {
        this.booleanForHeaderWatch = true;
      }, 1000);
    }
  },
  watch: {
    toggleBtn(val) {
      this.disableBtn = !val;
    },
    headerCheckbox(newVal, oldVal) {
      if (newVal.length < oldVal.length && this.booleanForHeaderWatch) {
        const removedManuf = oldVal.filter(i => !newVal.includes(i));
        this.submitOrderData.forEach(el => {
          if (el.manufacturer.name === removedManuf[0]) {
            el.action = false;
          }
        });
      } else if (newVal.length > oldVal.length && this.booleanForHeaderWatch) {
        const addedManuf = newVal.filter(i => !oldVal.includes(i));
        this.submitOrderData.forEach(el => {
          if (el.manufacturer.name === addedManuf[0]) {
            el.action = true;
          }
        });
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
