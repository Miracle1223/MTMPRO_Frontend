<template>
  <v-card class="pa-2" flat>
    <!-- Mfr Portal -->
    <template>
      <v-list dense class="py-0">
        <v-list-item
          v-for="(status, i) in storeStatuses"
          :key="i"
          @click="handleClickStatus(status)"
          class="px-0 py-0 status-list-item"
          dark
          :color="status.color"
          :class="status.name == 'Issue' ? 'mt-4' : ''"
        >
          <v-list-item-content>
            <v-chip
              label
              dark
              :color="status.color"
              class="pointer px-3 chip-width"
            >
              {{
                (status.name || '').toLowerCase() === 'new'
                  ? 'New'
                  : $options.filters.status(status.name)
              }}
            </v-chip>
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </template>
    <!-- Store Portal -->
    <!-- <template v-else>
      <v-list dense class="py-0">
        <v-list-item
          v-for="(status, i) in nextFiveStatuses"
          :key="i"
          @click="handleClickStatus(status)"
          class="px-0 py-0 status-list-item"
          dark
          :color="status.color"
          :class="status.name == 'Issue' ? 'mt-4' : ''"
        >
          <v-list-item-content>
            <v-chip
              label
              dark
              :color="status.color"
              class="cursor-pointer px-3 chip-width"
            >
              {{ status.name | status }}
            </v-chip>
          </v-list-item-content>
        </v-list-item>
      </v-list>
      <v-btn
        v-if="!showAll && !isNegativeStatus"
        block
        class="mt-4"
        @click="handleClickShowAll"
      >
        Show All
      </v-btn>
    </template> -->
  </v-card>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import { filters } from '@/utils/filters';
  import { garmentStatuses, convertOrderStatus } from '@/utils/statusUtils';

  export default {
    props: {
      garmentId: {
        type: Number,
        default: 0,
      },
      statuses: {
        type: Array,
        default: () => [],
      },
      isManufacturer: {
        type: Boolean,
        default: false,
      },
      curGarmentStatus: {
        type: String,
        default: '',
      },
      manuPortal: {
        type: Boolean,
        default: false,
      },
    },
    created() {},
    filters,
    data() {
      return {
        // textFocusStatus: false,
        textFocusComment: false,
        // noteAdded: false,
        isOpen: false,
        garmentType: '',
        fabricImage: '',
        manufacturer: '',
        garmentNumber: '',
        workflowStatuses: [],
        lastStatusWorkflow: '',
        currentStatus: null,
        activator: false,
        garmentStatuses,
        // statuses: [],
        status: null,
        showAll: false,
      };
    },
    mounted() {},
    computed: {
      ...mapGetters([
        'storeId',
        'isAltsEnabled',
        'isPOEnabled',
        'storeStatuses',
      ]),
      filteredStatuses() {
        return this.statuses.filter((el) => {
          return el.name !== 'Shipped';
        });
      },
      isNegativeStatus() {
        const curStatus = (this.curGarmentStatus || '').toLowerCase();
        return (
          curStatus === 'Issue'.toLowerCase() ||
          curStatus === 'Cancelled'.toLowerCase() ||
          curStatus === 'Hold'.toLowerCase()
        );
      },
      nextFiveStatuses() {
        const curStatus = (this.curGarmentStatus || '').toLowerCase();
        if (
          curStatus === 'Issue'.toLowerCase() ||
          curStatus === 'Cancelled'.toLowerCase() ||
          curStatus === 'Hold'.toLowerCase() ||
          this.showAll
        ) {
          return this.statuses;
        }
        const index = this.statuses.findIndex(
          (el) => el.name.toLowerCase() === curStatus
        );
        if (index === -1) {
          return this.statuses;
        }
        const nextStatuses = [];
        const issuePosition = this.statuses.findIndex(
          (el) => el.name.toLowerCase() === 'Issue'.toLowerCase()
        );
        if (issuePosition === -1) {
          return this.statuses;
        }
        // next 5 statuses
        for (let i = index + 1; i < issuePosition && i < index + 6; i++) {
          nextStatuses.push(this.statuses[i]);
        }
        // last 3 statuses
        for (let i = issuePosition; i < this.statuses.length; i++) {
          nextStatuses.push(this.statuses[i]);
        }
        return nextStatuses;
      },
    },
    methods: {
      focusStatusNote(workflowStatus, i) {
        workflowStatus.textFocusStatus = true;
        this.$nextTick(() => {
          const editor = this.$refs['tipTap' + i][0].editor;
          editor.focus();
        });
      },
      handleClickStatus(status) {
        this.status = status;
        if (status.name == 'Production' || status.name == 'Submitted') {
          this.$emit('prompt');
          return;
        }
        if (status.name == 'Cancelled') {
          this.$emit('prompt-cancelled');
          return;
        }
        this.selectUpdateStatus(status);
      },
      getCreatedBy() {
        const user = this.$auth.user;
        const fullName = `${user['https://api.mtmpro.com/firstName']} ${user['https://api.mtmpro.com/lastName']}`;
        const picture = user.picture;

        return `${picture}|${fullName}`; // split using `|`
      },
      async selectUpdateStatus(status) {
        // var scrollContainer = this.$el.querySelector(
        //   ".v-navigation-drawer__content"
        // );
        // scrollContainer.scrollTop = 0;
        if (!status) {
          status = this.status;
        }
        try {
          const statusName = this.manuPortal
            ? convertOrderStatus(status.name)
            : status.name;
          const resp = await this.$http.post(
            '/garment/garmentworkflowhistory/last/' + this.garmentId,
            {
              note: '',
              createdBy: this.getCreatedBy(),
              submittedUser: this.$auth.user.sub,
              historyId: 0,
              statusWorkflow: statusName,
              isManufacturer: this.isManufacturer,
              statusId: status.id,
            }
          );
          this.$emit('fetch-data', this.garmentId);
          if (
            status.isDownloadOnReceived &&
            status.name.toLowerCase() === 'received'
          ) {
            return;
          }
          const obj = {
            message: 'Status updated',
            color: 'info',
          };
          this.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      handleClickShowAll(e) {
        e.stopPropagation();
        this.showAll = true;
      },
      reset() {
        this.showAll = false;
      },
    },
  };
</script>
<style scoped lang="scss">
  .chip-width {
    min-width: 145px;
  }

  .v-list-item__content::v-deep {
    padding: 0 !important;
  }
  .v-list.v-list--dense .v-list-item.status-list-item::v-deep {
    min-height: 32px;
    height: auto;
  }
  .theme--dark.v-chip:hover::before {
    opacity: 0.2;
    transition: 170ms all ease;
  }
</style>
