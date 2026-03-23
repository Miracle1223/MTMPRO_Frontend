<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Review Process</v-card-title>
      <v-card-text class="pb-3">
        The review process adds a button on the order screen that allows users
        to mark place garments in the 'Ready for Review' status. Team members
        selected below are then notified that garments are ready to be reviewed.
      </v-card-text>
      <v-card-text v-if="!isReviewProcess">
        <div class="mt-6 mb-6">
          <upgrade-banner
            title="Review Process"
            description="Save time by updating all garments in 'Ready for Review' status with one click, and  automatically sending a notification to key members of your team."
          />
        </div>
      </v-card-text>
    </v-card>
    <v-card flat tile :disabled="!isReviewProcess">
      <v-card-text class="pt-4 pb-10">
        <v-switch
          v-model="isUse"
          @click="toggleReviewProcess"
          dense
          inset
          color="success"
          label="Enable review process"
          class="pt-0"
          hide-details
        ></v-switch>
      </v-card-text>
      <v-divider class="ml-6"></v-divider>
      <v-card :disabled="!isUse" flat>
        <v-card-title class="pt-10 pb-2">Notifications</v-card-title>
        <v-card-text>
          The following team members will be notified when orders are marked for
          review.
        </v-card-text>
        <v-card-text>
          <v-form ref="form" autocomplete="off" lazy-validation>
            <v-autocomplete
              :items="filteredUsers"
              item-text="name"
              item-value="id"
              placeholder="Add Reviewer"
              v-model="userId"
              outlined
              @keydown.enter.prevent="handleEnter"
              ref="reviewerInput"
              @change="addReviewer()"
              style="max-width: 350px"
            >
              <template v-slot:item="{ props, on, item }">
                <v-list-item v-bind="props" v-on="on">
                  <v-list-item-icon class="mr-4 my-2">
                    <v-avatar size="24">
                      <img :src="item.avatar" />
                    </v-avatar>
                  </v-list-item-icon>
                  <v-list-item-title>{{ item.name }}</v-list-item-title>
                  <v-list-item-subtitle class="text-right pr-4">
                    {{ item.type }}
                  </v-list-item-subtitle>
                </v-list-item>
              </template>
            </v-autocomplete>
          </v-form>
          <v-card outlined class="pa-5" width="600">
            <v-data-table
              class="mt-n10"
              :headers="headers"
              :items="reviewers ? reviewers : []"
              :items-per-page="-1"
              sort-by="name"
              :loading="reviewers === null"
              no-data-text="Click 'Add Reviewer' to add a reviewer for this account"
              :mobile-breakpoint="200"
              :search="search"
              hide-default-footer
            >
              <template v-slot:[`item.avatar`]="{ item }">
                <v-avatar size="30px" v-if="item.avatar">
                  <img alt="Avatar" :src="item.avatar" class="img-optimize" />
                </v-avatar>
                <v-avatar color="purple lighten-5" size="30" v-else>
                  {{ item.noAvatar }}
                </v-avatar>
              </template>
              <template v-slot:[`item.action`]="{ item }">
                <v-btn
                  small
                  @click="handleRemoveReviewer(item)"
                  color="error"
                  icon
                >
                  <v-icon size="16">mdi-trash-can-outline</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </v-card>
        </v-card-text>
      </v-card>
      <!-- <add-reviewer-modal
        ref="reviewerModal"
        :users="filteredUsers"
        @added="getReviewers"
      ></add-reviewer-modal> -->
      <!-- <dialog-delete-item
        :item="'reviewer'"
        :isLoading="loadingRemove"
        @remove="doRemoveReviewer()"
        ref="removeModal"
      /> -->
    </v-card>
  </div>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import UpgradeBanner from '@/components/store/UpgradeBanner.vue';
  // import AddReviewerModal from "@/components/store/admin-settings/review/AddReviewerModal";
  // import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";

  export default {
    components: {
      // AddReviewerModal,
      // DialogDeleteItem,
      UpgradeBanner,
    },
    data() {
      return {
        // h,
        isUse: false,
        loadingRemove: false,
        reviewers: null,
        users: [],
        search: '',
        headers: [
          { value: 'avatar', align: 'left', sortable: false, width: '30px' },
          { text: 'Name', value: 'name' },
          // { text: "Account Type", value: "type" },
          { value: 'action', align: 'right', sortable: false },
        ],
        curReviewer: null,
        userId: null,
      };
    },
    async mounted() {
      this.isUse = this.isUseReviewProcess;
      await this.getStoreUsers();
      await this.getReviewers();
    },
    computed: {
      ...mapGetters(['storeId', 'isReviewProcess', 'isUseReviewProcess']),
      filteredUsers() {
        return this.users.filter((user) => {
          return !(this.reviewers || []).some(
            (reviewer) => reviewer.userId == user.id
          );
        });
      },
    },
    watch: {
      isUseReviewProcess(v) {
        this.isUse = v;
      },
    },
    methods: {
      ...mapActions(['setStore']),
      async addReviewer(enterKey = false) {
        if (!this.userId) {
          return;
        }
        if (
          enterKey &&
          this.$refs.reviewerInput.$el.contains(window.document.activeElement)
        ) {
          return;
        }
        const vm = this;
        try {
          const resp = await vm.$http.post(`/stores/reviewer/${vm.storeId}`, {
            userId: vm.userId,
          });
          const obj = {
            message: 'Reviewer added',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.userId = null;
          vm.getReviewers();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async toggleReviewProcess() {
        const vm = this;
        try {
          await vm.$http.put(`/stores/use-review/${vm.storeId}`, {
            isUseReviewProcess: vm.isUse,
          });
          vm.setStore(await vm.fetchStore());
          const obj = {
            message: vm.isUse
              ? 'Review Process enabled'
              : 'Review Process disabled',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchStore() {
        try {
          const resp = await this.$http.get('/stores/' + this.storeId);
          return resp.data;
        } catch (error) {
          return null;
        }
      },
      async getStoreUsers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/users/${vm.storeId}`);
          let filteredData = [];

          resp.data.forEach((el) => {
            let obj = {};
            obj['name'] =
              el.user_metadata.firstName + ' ' + el.user_metadata.lastName;
            obj['id'] = el.user_id;
            obj['avatar'] = el.picture;
            obj['noAvatar'] = el.user_metadata.firstName
              .substring(0, 2)
              .toUpperCase();
            obj['type'] = '';
            if (
              el.app_metadata.roles &&
              (el.app_metadata.roles[0] === 'mtmproStoreAdmin' ||
                el.app_metadata.roles[0] === 'mtmproGlobalAdmin')
            ) {
              obj.type = 'Admin';
            } else if (
              el.app_metadata.roles &&
              el.app_metadata.roles[0] === 'mtmproStoreOwner'
            ) {
              obj.type = 'Account Owner';
            } else if (
              el.app_metadata.roles &&
              el.app_metadata.roles[0] === 'mtmproStoreUser'
            ) {
              obj.type = 'Associate';
            } else {
              obj.type = 'Other';
            }
            obj['isActive'] =
              obj.type !== 'Associate' ? true : el.isActive ? true : false;
            obj.isOrderSubmission = el.isOrderSubmission;
            obj.blocked = el.blocked ? true : false;
            filteredData.push(obj);
          });

          vm.users = filteredData.filter((el) => !el.blocked);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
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
              reviewer.name = '';
              reviewer.avatar = '';
              reviewer.noAvatar = '';
              reviewer.type = '';
            }
            return reviewer;
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      handleRemoveReviewer(reviewer) {
        this.curReviewer = reviewer;
        this.doRemoveReviewer();
        // this.$refs.removeModal.open();
      },
      async doRemoveReviewer() {
        const vm = this;
        if (!vm.curReviewer) {
          return;
        }
        vm.loadingRemove = true;
        try {
          await vm.$http.delete(
            `/stores/reviewer/${vm.storeId}/${vm.curReviewer.id}`
          );
          const obj = {
            message: 'Reviewer deleted',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.loadingRemove = false;
        // vm.$refs.removeModal.cancel();
        await vm.getReviewers();
      },
    },
  };
</script>
<style lang="scss" scoped>
  .v-data-table::v-deep {
    background: transparent !important;

    * {
      background: transparent !important;
    }
    th {
      visibility: hidden;
    }
  }
</style>
