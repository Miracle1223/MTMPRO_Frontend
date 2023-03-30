<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="700"
    scrollable
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-card class="pa-1">
      <v-card-title class="justify-space-between"
        >Select Garments for Review
        <v-btn icon @click="cancel" small>
          <v-icon size="22">mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <!-- <v-card-subtitle class="caps pt-10 pb-2"
        ><div class="d-flex align-center">
          Notify
          <v-tooltip bottom max-width="200">
            <template v-slot:activator="{ on, attrs }">
              <v-icon
                style="margin-top: -1px"
                class="ml-2"
                size="15"
                color="grey lighten-1"
                v-on="on"
                v-bind="attrs"
                >mdi-information-outline</v-icon
              > </template
            >Team members that will be notified when garments are marked for
            review.</v-tooltip
          >
        </div>
      </v-card-subtitle> -->
      <v-card flat class="grey lighten-4 mx-6 mb-3">
        <v-card-text class="py-4">
          <template v-if="reviewers.length">
            <div>
              The following team members will be notified when garments are
              marked for review
            </div>
            <div class="d-flex align-center mt-3" style="gap: 14px">
              <!-- Reviewers -->
              <div
                v-for="(reviewer, i) in reviewers"
                :key="i"
                class="reviewer-item"
              >
                <v-avatar size="30" v-if="reviewer.avatar">
                  <img
                    alt="Avatar"
                    :src="reviewer.avatar"
                    class="img-optimize"
                  />
                </v-avatar>
                <v-avatar v-else>{{ reviewer.noAvatar }}</v-avatar>
                <span class="ml-1">{{ reviewer.name }}</span>
              </div>
            </div>
          </template>
          <template
            v-else-if="
              !reviewers.length &&
              ($auth.isStoreOwner || $auth.isStoreAdmin || $auth.isGlobalAdmin)
            "
          >
            <div>
              Add users to be notified when garments are marked for review.
            </div>
            <div class="mt-2">
              <router-link target="_blank" to="/admin-settings?tab=review"
                >Go to review settings</router-link
              >
              <v-icon size="16" color="grey" class="ml-1"
                >mdi-open-in-new</v-icon
              >
            </div>
          </template>
          <template v-else-if="!reviewers.length && $auth.isStoreUser">
            <div>
              An administrator must update the settings to notify users when
              garments are marked for review.
            </div>
            <div class="mt-2">
              <router-link target="_blank" to="/admin-settings?tab=review"
                >Review Process settings</router-link
              >
              <v-icon size="16" color="grey" class="ml-1"
                >mdi-open-in-new</v-icon
              >
            </div>
          </template>
        </v-card-text>
      </v-card>

      <v-card-text
        class="scrollable pt-0 pl-6 pr-1 custom-scroll"
        style="max-width: calc(100% - 10px)"
      >
        <!-- <div class="absolute" style="right: 0; top: 20px">
          <v-btn depressed>Select All</v-btn>
        </div> -->
        <v-data-table
          hide-default-header
          :mobile-breakpoint="200"
          class="action-icon"
          :headers="headers"
          :items="submitOrderData"
          :sort-desc="[false, false]"
          :sort-by="['manufacturer.name', 'garmentTypeName']"
          multi-sort
          :loading="false"
          no-data-text="There are no garments on this order. To get started, click 'Add Garments' on your order."
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          @click:row="(item) => selectItem(item, 'Table')"
        >
          <!-- Table Headers -->
          <template v-slot:[`group.header`]="{ group, items }">
            <td
              colspan="7"
              @click="goup.headerCheckbox = !group.headerCheckbox"
            >
              <div class="h-100 d-flex flex-row align-end pb-1">
                <!-- Check All Checkboxes -->
                <v-checkbox
                  v-model="headerCheckbox"
                  color="grey darken-3"
                  :value="group"
                  hide-details
                  :ripple="false"
                  :on-icon="'mdi-checkbox-multiple-marked'"
                  :off-icon="'mdi-checkbox-multiple-blank-outline'"
                  class="w-100"
                >
                  <template v-slot:label>
                    <v-card-title class="ml-2 pa-0">
                      <span v-if="items[0].manufacturer.showDisplayName">{{
                        items[0].manufacturer.showDisplayName
                      }}</span>
                      <span v-else>{{ group }}</span>
                    </v-card-title></template
                  >
                </v-checkbox>
              </div>
            </td>
          </template>

          <!-- Fabric Image -->
          <template v-slot:[`item.garmentTypeName`]="{ item }">
            <span>{{ item.garmentTypeName }}</span>
          </template>

          <template v-slot:[`item.garmentNumber`]="{ item }">
            <div v-if="item.garmentNumber">#{{ item.garmentNumber }}</div>
            <div v-else class="grey--text font-italic">No Garment #</div>
          </template>

          <!-- Fabrics Info -->
          <template v-slot:[`item.fabricDetails`]="{ item }">
            <div class="d-flex flex-row align-center">
              <div>
                <v-avatar
                  tile
                  size="33"
                  color="grey"
                  class="my-2 swatch rounded"
                  style="z-index: 2"
                  v-if="item.garmentImage"
                >
                  <img :src="Image(item.garmentImage)" />
                </v-avatar>
                <!-- fabric 2 v-if="item.fabric_image2"-->
                <v-avatar
                  tile
                  v-if="item.garmentImage"
                  size="33"
                  color="grey"
                  class="ml-1 my-2 swatch rounded"
                >
                  <img :src="Image(item.garmentImage)" />
                </v-avatar>
              </div>

              <div class="ml-3 d-flex flex-column">
                <div v-if="item.fabric_source" class="w-100">
                  <span> {{ item.fabric_source }}</span>
                  <span v-if="item.fabric_number" class="ml-1">{{
                    item.fabric_number
                  }}</span
                  ><span>{{ item.fabric_quantity }}</span>
                </div>
                <div v-if="item.fabric_source2" class="w-100">
                  <span> {{ item.fabric_source2 }}</span>
                  <span v-if="item.fabric_number2" class="ml-1">{{
                    item.fabric_number2
                  }}</span>
                </div>
              </div>
            </div>
            <div
              v-if="
                !item.fabric_source &&
                !item.fabric_number &&
                !item.fabric_source2 &&
                !item.fabric_number2
              "
            >
              <span class="grey--text font-italic">No Fabric</span>
            </div>
          </template>

          <!-- Check Boxes -->
          <template v-slot:[`item.action`]="{ item }">
            <div class="d-flex align-center">
              <v-simple-checkbox
                v-model="item.action"
                color="grey darken-3"
                value
                hide-details
                :ripple="false"
                @click="selectItem(item, 'Checkbox')"
              ></v-simple-checkbox>
            </div>
          </template>
        </v-data-table>
      </v-card-text>
      <div>
        <v-card-text
          class="pt-0 pb-2 text-center grey--text"
          :class="selectedCount == 0 ? 'text--lighten-1' : 'text--darken-3'"
          ><span class="font-weight-bold"
            >{{ selectedCount }} out of {{ submitOrderData.length }}</span
          >
          garments selected</v-card-text
        >
      </div>
      <v-card-actions class="pt-0 pb-7">
        <v-btn
          class="px-3 submit-button"
          :class="$vuetify.breakpoint.xsOnly ? 'mobile' : ''"
          @click="markForReview()"
          :disabled="!selectedCount"
          block
          large
          depressed
          color="success"
        >
          <div
            :class="
              $vuetify.breakpoint.xsOnly
                ? 'd-flex flex-column'
                : 'd-flex flex-row'
            "
          >
            <!-- :disabled="disableBtn" -->
            <div
              class="d-flex align-center"
              :class="$vuetify.breakpoint.xsOnly ? 'justify-center' : ''"
            >
              Mark for Review
              <!-- <span class="item-count d-flex">{{ selectedCount }}</span> -->
            </div>
          </div>
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapGetters } from "vuex";
import { filters } from "@/utils/utils";

export default {
  props: {
    activator: String,
    orderId: Number,
    submitOrderData: {
      type: Array,
      default: () => [],
    },
    customer: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      isOpen: false,
      isLoading: false,
      disableBtn: true,
      users: [],
      reviewers: [],
      headers: [
        // {
        //   text: "",
        //   value: "fabricImage",
        //   sortable: false,
        // },
        {
          text: "",
          value: "action",
          sortable: false,
          width: "1%",
        },
        {
          text: "",
          value: "garmentTypeName",
          sortable: false,
          width: "30%",
        },
        {
          text: "",
          value: "fabricDetails",
          sortable: false,
          width: "300px",
        },
        {
          text: "",
          value: "garmentNumber",
          sortable: false,
          width: "30%",
        },
      ],
      headerCheckbox: [],
      booleanForHeaderWatch: true,
      storeName: localStorage.getItem("storeName") || "",
    };
  },
  methods: {
    async open() {
      await this.getStoreUsers();
      await this.getReviewers();
      this.isOpen = true;
      this.headerCheckbox = [];
      this.booleanForHeaderWatch = true;
    },
    cancel() {
      this.isOpen = false;
    },
    Image(val) {
      let img = require("../../../assets/imgs/fabric_bg.png");
      if (val) {
        img = val;
      }
      return img;
    },
    selectItem(param, call) {
      if (call === "Table") {
        this.submitOrderData.forEach((el) => {
          if (el.id === param.id) {
            el.action = !param.action;
            this.checkHeaderBox(el);
          }
        });
      } else {
        this.checkHeaderBox(param);
      }
    },
    async markForReview() {
      const vm = this;
      if (!vm.selectedCount) {
        return;
      }
      try {
        const garmentIds = vm.submitOrderData
          .filter((el) => el.action)
          .map((el) => el.id);
        await vm.$http.post("/garment/mark-for-review", {
          storeId: vm.storeId,
          orderId: vm.orderId,
          garmentIds,
          createdBy: this.$auth.user.picture,
        });
        setTimeout(() => {
          const obj = {
            message: "Selected garments statuses change to 'READY FOR REVIEW'",
            color: "info",
          };
          vm.$root.openSnackbar(obj);
          vm.$emit("updateCard");
          vm.cancel();
        }, 500);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    checkHeaderBox(param) {
      this.booleanForHeaderWatch = false;
      if (param.action) {
        const filteredArray = this.submitOrderData.filter(
          (el) => param.manufacturer.id === el.manufacturer.id && !el.action
        );
        if (!filteredArray.length) {
          this.headerCheckbox.push(param.manufacturer.name);
        }
      } else {
        const filteredArray = this.headerCheckbox.filter(
          (el) => param.manufacturer.name === el
        );
        if (filteredArray.length) {
          const resultArray = this.headerCheckbox.filter(
            (el) => param.manufacturer.name !== el
          );
          this.headerCheckbox = resultArray;
        }
      }
      setTimeout(() => {
        this.booleanForHeaderWatch = true;
      }, 1000);
    },
    async getStoreUsers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/stores/users/${vm.storeId}`);
        let filteredData = [];

        resp.data.forEach((el) => {
          let obj = {};
          obj["name"] =
            el.user_metadata.firstName + " " + el.user_metadata.lastName;
          obj["id"] = el.user_id;
          obj["avatar"] = el.picture;
          obj["noAvatar"] = el.user_metadata.firstName
            .substring(0, 2)
            .toUpperCase();
          obj["type"] = "";
          if (
            el.app_metadata.roles &&
            (el.app_metadata.roles[0] === "mtmproStoreAdmin" ||
              el.app_metadata.roles[0] === "mtmproGlobalAdmin")
          ) {
            obj.type = "Admin";
          } else if (
            el.app_metadata.roles &&
            el.app_metadata.roles[0] === "mtmproStoreOwner"
          ) {
            obj.type = "Account Owner";
          } else if (
            el.app_metadata.roles &&
            el.app_metadata.roles[0] === "mtmproStoreUser"
          ) {
            obj.type = "Associate";
          } else {
            obj.type = "Other";
          }
          obj["isActive"] =
            obj.type !== "Associate" ? true : el.isActive ? true : false;
          obj.isOrderSubmission = el.isOrderSubmission;
          obj.blocked = el.blocked ? true : false;
          filteredData.push(obj);
        });

        vm.users = filteredData.filter((el) => !el.blocked);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getReviewers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/stores/reviewer/${this.storeId}`);
        vm.reviewers = resp.data.map((reviewer) => {
          const user = vm.users.find((el) => el.id === reviewer.userId);
          if (user) {
            reviewer.name = user.name;
            reviewer.avatar = user.avatar;
            reviewer.noAvatar = user.noAvatar;
            reviewer.type = user.type;
          } else {
            reviewer.name = "";
            reviewer.avatar = "";
            reviewer.noAvatar = "";
            reviewer.type = "";
          }
          return reviewer;
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
  watch: {
    headerCheckbox(newVal, oldVal) {
      if (newVal.length < oldVal.length && this.booleanForHeaderWatch) {
        const removedManuf = oldVal.filter((i) => !newVal.includes(i));
        this.submitOrderData.forEach((el) => {
          if (el.manufacturer.name === removedManuf[0]) {
            el.action = false;
          }
        });
      } else if (newVal.length > oldVal.length && this.booleanForHeaderWatch) {
        const addedManuf = newVal.filter((i) => !oldVal.includes(i));
        this.submitOrderData.forEach((el) => {
          if (el.manufacturer.name === addedManuf[0]) {
            el.action = true;
          }
        });
      }
    },
  },
  computed: {
    ...mapGetters(["storeId", "store"]),
    selectedCount() {
      let filteredArray = [];
      if (this.submitOrderData && this.submitOrderData.length) {
        filteredArray = this.submitOrderData.filter((el) => el.action);
      }
      return filteredArray.length;
    },
  },
  filters,
};
</script>

<style scoped lang="scss">
// .swatch {
//   outline: 3px solid white;
// }
.bottom-swatch {
  z-index: 1;
  &:hover {
    z-index: 3;
  }
}
.submit-button::v-deep {
  border: none !important;

  &:not(.v-btn--disabled) * {
    color: white !important;
  }
  &.mobile {
    height: fit-content;
    padding: 9px 0 10px;
  }
  .v-btn__content {
    z-index: 1;
  }
  &:not(.v-btn--disabled)::before,
  &:not(.v-btn--disabled):hover::before {
    content: "";
    position: absolute;
    background-image: linear-gradient(
      325deg,
      rgb(220, 182, 84) 0%,
      rgb(163, 125, 29) 100%
    ) !important;
    opacity: 1;
    // transition: opacity 0.3s linear;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;

    border-radius: $btn-border-radius;
    // animation: gradient 5s ease infinite;
    // background-size: 400% 100%;
  }
  &:hover::after {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    background: white;
    opacity: 0.08 !important;
  }

  &.success {
    background-color: transparent !important;
    &::after {
      opacity: 1;
    }
  }
}
// @keyframes gradient {
// 	0% {
// 		background-position: 0% 50%;
// 	}
// 	50% {
// 		background-position: 100% 50%;
// 	}
// 	100% {
// 		background-position: 0% 50%;
// 	}
// }
.notice-info i {
  margin: auto;
}

.img_placeholder {
  right: 0px;
  position: absolute;
  width: 100%;
  image-rendering: -webkit-optimize-contrast;
}

.no-image::v-deep {
  position: absolute;
  left: 2px;
  opacity: 0.3;
}
.confirm-checkbox::v-deep .v-icon {
  &::before,
  &::after {
    font-size: 20px;
  }
}
// .v-simple-checkbox::v-deep .mdi-checkbox-blank-outline {
//   opacity: 0.6;
// }
.v-data-table::v-deep {
  table {
    // table-layout: fixed;
    width: 100%;
    border-collapse: collapse;

    tbody > tr > td:not(.v-data-table__mobile-row) {
      border-bottom: thin solid rgba(0, 0, 0, 0.06);
    }
  }

  .v-data-table-header__sort-badge {
    display: none;
  }
  tbody tr:not(.v-row-group__header) {
    cursor: pointer;
  }
  .v-row-group__header {
    background: none !important;
    td {
      height: 64px !important;
    }
    &:first-of-type {
      td {
        height: 56px !important;
      }
    }
  }
  // td,
  // th,
  // tr {
  //   padding: 0px !important;
  // }
  td:first-of-type {
    width: 1%;
  }
  td:nth-of-type(2) {
    width: 22%;
  }
  td:nth-of-type(3) {
    width: 50%;
    // max-width: 300px;
  }
  // td:last-of-type {
  //   width: 1% !important;
  // }
}
.v-input::v-deep {
  margin-top: 0px;
  padding-top: 0px;
}
.reviewer-item {
  display: flex;
  gap: 5px;
  align-items: center;
  justify-content: center;
}
</style>
