<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="750"
    scrollable
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-card class="pa-1 pb-3">
      <v-card-title class="justify-space-between">
        Select Garments for Review
        <v-btn icon @click="cancel" small>
          <v-icon size="22">mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <!-- Reviewing Info Notice -->
      <v-card flat class="mx-6 py-2 mb-2 notice-info">
        <v-card-text class="py-2 text-center">
          <template v-if="reviewers.length">
            <div>
              The following team members will be notified when garments are
              marked for review:
            </div>
            <div
              class="d-flex align-center justify-center mt-3"
              style="gap: 24px"
            >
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
                <span>{{ reviewer.name }}</span>
              </div>
            </div>
          </template>
          <template v-else>
            <div
              v-if="
                $auth.isStoreOwner || $auth.isStoreAdmin || $auth.isGlobalAdmin
              "
            >
              Add users to be notified when garments are marked for review.
              <div class="mt-2">
                <router-link target="_blank" to="/settings?tab=review">
                  Go to review settings
                </router-link>
                <v-icon size="16" color="grey" class="ml-1">
                  mdi-open-in-new
                </v-icon>
              </div>
            </div>
            <div v-else>
              An administrator must update the settings to notify users when
              garments are marked for review.
              <div class="mt-2">
                <router-link target="_blank" to="/settings?tab=review">
                  Review Process settings
                </router-link>
                <v-icon size="16" color="grey" class="ml-1">
                  mdi-open-in-new
                </v-icon>
              </div>
            </div>
          </template>
        </v-card-text>
      </v-card>
      <v-card-text
        class="scrollable pl-6 custom-scroll"
        style="max-width: calc(100% - 4px)"
        ref="scrolldiv"
        tabindex="-1"
      >
        <div style="max-width: 116px" class="mb-n2">
          <v-btn block @click="selectAll">Select All</v-btn>
        </div>
        <v-data-table
          hide-default-header
          :mobile-breakpoint="200"
          class="pb-6"
          :headers="headers"
          :items="submitOrderData"
          :sort-desc="[false, false]"
          :sort-by="['manufacturer.name', 'garmentTypeName']"
          multi-sort
          no-data-text="There are no garments on this order. To get started, click 'Add Garments' on the order."
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          @click:row="selectItem"
        >
          <!-- Table Headers -->

          <template v-slot:[`group.header`]="{ group, items }">
            <td colspan="7" style="padding: 0 !important">
              <div class="d-flex flex-row group-header">
                <div
                  id="selector"
                  class="row-selector d-flex flex-row align-end lighten-3 w-100"
                >
                  <v-card-title class="pa-0 mb-1 group-title">
                    <span v-if="items[0].manufacturer.showDisplayName">
                      {{ items[0].manufacturer.showDisplayName }}
                    </span>
                    <span v-else>{{ group }}</span>
                  </v-card-title>
                </div>
              </div>
            </td>
          </template>
          <!-- Check Boxes -->
          <template v-slot:[`item.action`]="{ item }">
            <v-simple-checkbox
              v-model="item.action"
              color="primary"
              hide-details
              :ripple="false"
            ></v-simple-checkbox>
          </template>
          <!-- Garment Number -->
          <template v-slot:[`item.garmentNumber`]="{ item }">
            <div v-if="item.garmentNumber">#{{ item.garmentNumber }}</div>
            <div v-else class="grey--text font-italic">No Garment #</div>
          </template>
          <!-- Fabric Image -->
          <template v-slot:[`item.fabricImage`]="{ item }">
            <div class="d-flex flex-row justify-end">
              <v-avatar
                tile
                size="33"
                color="grey"
                class="my-2 swatch rounded"
                :class="{ 'top-swatch': item.fabric_image2 }"
                style="z-index: 2"
                v-if="item.garmentImage"
              >
                <img :src="Image(item.garmentImage)" />
              </v-avatar>
              <v-avatar
                tile
                v-if="item.fabric_image2"
                size="33"
                color="grey"
                class="my-2 swatch rounded"
              >
                <img :src="Image(item.fabric_image2)" />
              </v-avatar>
            </div>
          </template>
          <!-- Fabrics Info -->
          <template v-slot:[`item.fabricDetails`]="{ item }">
            <div class="d-flex flex-column">
              <div class="w-100">
                <span>{{ item.fabric_source }}</span>
                <span
                  v-if="item.fabric_number"
                  :class="{ 'ml-1': item.fabric_source }"
                >
                  {{ item.fabric_number }}
                </span>
                <span>{{ item.fabric_quantity }}</span>
              </div>
              <div class="w-100">
                <span>{{ item.fabric_source2 }}</span>
                <span v-if="item.fabric_number2" class="ml-1">
                  {{ item.fabric_number2 }}
                </span>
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
        </v-data-table>
      </v-card-text>
      <!-- Counters -->
      <v-card-actions class="pt-0">
        <v-card-text class="fit-content d-flex flex-column pa-0">
          <div class="pr-2">
            <!-- Count Garments -->
            <div class="d-flex align-center">
              <v-icon :color="getIconColor" size="18" class="mr-2">
                {{ getIconName }}
              </v-icon>
              <div :class="getIconTextClass">
                {{ selectedCount }} out of {{ totalGarmentCount }} garments
              </div>
            </div>
          </div>
          <div>
            <v-btn
              large
              @click="markForReview"
              :disabled="!selectedCount"
              color="primary"
              class="mt-4 px-4"
              block
            >
              <v-icon left class="mr-2">mdi-clipboard-check-outline</v-icon>
              Mark for Review
            </v-btn>
          </div>
        </v-card-text>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { getErrorMessage } from '@/utils/utils';
  import { mapGetters } from 'vuex';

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
          { text: '', value: 'action', sortable: false, width: '1%' },
          { text: '', value: 'garmentTypeName', sortable: false, width: '30%' },
          { text: '', value: 'fabricImage', sortable: false, width: '1%' },
          { text: '', value: 'fabricDetails', sortable: false, width: '300px' },
          { text: '', value: 'garmentNumber', sortable: false, width: '30%' },
        ],
        storeName: localStorage.getItem('storeName') || '',
      };
    },
    methods: {
      async open() {
        await this.getStoreUsers();
        await this.getReviewers();
        this.isOpen = true;
        setTimeout(() => {
          this.$refs.scrolldiv.focus();
        }, 200);
      },
      cancel() {
        this.isOpen = false;
      },
      Image(val) {
        return val || require('../../../assets/imgs/fabric_bg.png');
      },
      selectItem(item) {
        const idx = this.submitOrderData.findIndex((d) => d.id === item.id);
        item.action = !item.action;
        this.submitOrderData.splice(idx, 1, item);
      },
      async markForReview() {
        if (!this.selectedCount) return;
        try {
          const garmentIds = this.submitOrderData
            .filter((el) => el.action)
            .map((el) => el.id);
          await this.$http.post('/garment/mark-for-review', {
            storeId: this.storeId,
            orderId: this.orderId,
            garmentIds,
            createdBy: this.$auth.user.picture,
          });
          this.$root.openSnackbar({
            message: "Selected garments statuses change to 'READY FOR REVIEW'",
            color: 'info',
          });
          this.$emit('updateCard');
          this.cancel();
        } catch (error) {
          this.$root.openSnackbar({
            message: getErrorMessage(error),
            color: 'error',
          });
        }
      },
      selectAll() {
        this.submitOrderData.forEach((item) => (item.action = true));
      },
      async getStoreUsers() {
        try {
          const { data } = await this.$http.get(
            `/stores/users/${this.storeId}`
          );
          this.users = data
            .filter((el) => !el.blocked)
            .map((el) => ({
              name: `${el.user_metadata.firstName} ${el.user_metadata.lastName}`,
              id: el.user_id,
              avatar: el.picture,
              noAvatar: el.user_metadata.firstName
                .substring(0, 2)
                .toUpperCase(),
              type:
                el.app_metadata.roles?.[0] === 'mtmproStoreAdmin' ||
                el.app_metadata.roles?.[0] === 'mtmproGlobalAdmin'
                  ? 'Admin'
                  : el.app_metadata.roles?.[0] === 'mtmproStoreOwner'
                  ? 'Account Owner'
                  : el.app_metadata.roles?.[0] === 'mtmproStoreUser'
                  ? 'Associate'
                  : 'Other',
              isActive:
                el.app_metadata.roles?.[0] !== 'Associate' || el.isActive,
            }));
        } catch (error) {
          this.$root.openSnackbar({
            message: getErrorMessage(error),
            color: 'error',
          });
        }
      },
      async getReviewers() {
        try {
          const { data } = await this.$http.get(
            `/stores/reviewer/${this.storeId}`
          );
          this.reviewers = data.map((reviewer) => {
            const user = this.users.find((el) => el.id === reviewer.userId);
            return {
              name: user?.name || '',
              avatar: user?.avatar || '',
              noAvatar: user?.noAvatar || '',
              type: user?.type || '',
            };
          });
        } catch (error) {
          this.$root.openSnackbar({
            message: getErrorMessage(error),
            color: 'error',
          });
        }
      },
    },
    computed: {
      ...mapGetters(['storeId']),
      selectedCount() {
        return this.submitOrderData.filter((el) => el.action).length;
      },
      totalGarmentCount() {
        return this.submitOrderData.length;
      },
      getIconColor() {
        if (this.selectedCount === 0) return 'grey lighten-2';
        if (this.selectedCount < this.totalGarmentCount) return 'warning';
        return 'success';
      },
      getIconName() {
        if (this.selectedCount === 0) return 'mdi-checkbox-blank-outline';
        if (this.selectedCount < this.totalGarmentCount)
          return 'mdi-checkbox-intermediate-variant';
        return 'mdi-checkbox-marked-outline';
      },
      getIconTextClass() {
        if (this.selectedCount === 0) return 'grey--text text--lighten-1';
        if (this.selectedCount < this.totalGarmentCount) return 'warning--text';
        return 'success--text';
      },
    },
  };
</script>

<style scoped lang="scss">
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
      content: '';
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
      content: '';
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

  // adjust height of check all
  .select-all::v-deep .v-input--selection-controls__input {
    margin-top: 12px;
  }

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
        height: 68px !important;

        .v-input:hover {
          background: $hover-row-background-color !important;
        }
      }
      &:first-of-type {
        td {
          height: 60px !important;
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
      width: 20%;
    }
    td:nth-of-type(3) {
      width: fit-content;
      max-width: 82px;
    }
    td:nth-of-type(4) {
      width: 36%;
    }
    td:last-of-type {
      width: 25% !important;
    }
  }
  .v-input::v-deep {
    margin-top: 0px;
    padding-top: 0px;
  }
  .reviewer-item {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: center;
  }
  .v-row-group__header {
    background: none !important;
    td {
      height: 72px !important;
      .group-header {
        height: 72px !important;
        .group-title {
          margin-left: 50px;
          font-size: 1.04rem !important;
        }
      }
    }
  }
</style>
