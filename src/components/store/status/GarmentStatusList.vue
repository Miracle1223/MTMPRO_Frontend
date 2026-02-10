<template>
  <v-card class="pa-2" flat>
    <!-- Mfr Portal -->
    <template>
      <v-list dense class="py-0">
        <template v-for="(status, i) in visibleStatuses">
          <v-list-item
            :key="`status-${i}`"
            @click="handleClickStatus(status)"
            class="px-0 py-0 status-list-item"
            dark
            :color="status.color"
            :class="[
              hasDividerAfter(i) ? 'mb-3 last-before-divider' : '',
              hasDividerBefore(i) ? 'next-after-divider' : '',
            ]"
          >
            <v-list-item-content>
              <v-chip
                label
                dark
                :color="status.color"
                class="pointer px-3 status-list-chip"
              >
                {{
                  (status.name || '').toLowerCase() === 'new'
                    ? 'New'
                    : $options.filters.status(status.name)
                }}
              </v-chip>
            </v-list-item-content>
          </v-list-item>
        </template>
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
      isSelectorOnly: {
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
      sortedStatuses() {
        // Sort by displayOrder (dividers included)
        // Create a copy to avoid mutating Vuex store state
        const sorted = [...this.storeStatuses].sort(
          (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        return sorted;
      },
      visibleStatuses() {
        // Return items for display: exclude dividers but track them for spacing
        const visible = this.sortedStatuses.filter(
          (status) => !status.isDivider
        );
        return visible;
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
        // Update internal state
        this.status = status;

        // Notify the parent (This makes the Chip appear in your dialog)
        this.$emit('select', status);

        // If this is a selector, STOP EVERYTHING HERE.
        // This prevents the child from calling the API, showing snackbars,
        // or triggering its own prompts.
        if (this.isSelectorOnly) {
          return;
        }

        // --- The logic below is ONLY for other parts of the app where it auto-saves ---
        if (
          status.name == 'Production' ||
          status.name == 'Submitted' ||
          status.name == 'Rush Production'
        ) {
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
      hasDividerAfter(index) {
        // Check if there's a divider after this status item in the sorted list
        const currentStatus = this.visibleStatuses[index];

        if (!currentStatus) {
          return false;
        }

        // Find the position of current status in sorted list (which includes dividers)
        const currentStatusIndex = this.sortedStatuses.findIndex(
          (s) => s && s.id === currentStatus.id
        );

        // Check if there's a next item and if it's a divider
        if (
          currentStatusIndex !== -1 &&
          currentStatusIndex < this.sortedStatuses.length - 1
        ) {
          const nextItem = this.sortedStatuses[currentStatusIndex + 1];
          return nextItem && nextItem.isDivider;
        }

        return false;
      },
      hasDividerBefore(index) {
        const currentStatus = this.visibleStatuses[index];
        if (!currentStatus) return false;

        // Find the position of current status in sorted list
        const currentStatusIndex = this.sortedStatuses.findIndex(
          (s) => s && s.id === currentStatus.id
        );

        // Check if the previous item in the master list is a divider
        if (currentStatusIndex > 0) {
          const prevItem = this.sortedStatuses[currentStatusIndex - 1];
          return prevItem && prevItem.isDivider;
        }

        return false;
      },
      reset() {
        this.showAll = false;
      },
    },
  };
</script>
<style scoped lang="scss">
  .v-list-item__content::v-deep {
    padding: 0 !important;
  }
  .v-list.v-list--dense .v-list-item.status-list-item::v-deep {
    min-height: 30px;
    height: auto;
    border-bottom: 1px solid rgba(255, 255, 255, 1);
    // .status-list-chip:after {
    //   content: '';
    //   width: 100%;
    //   bottom: 0;
    //   left: 0;
    //   right: 0;
    //   position: absolute;
    //   height: 1px;
    //   background-color: rgba(255, 255, 255, 0.38);
    // }
    //

    .status-list-chip {
      min-width: 150px;
      border-radius: 0 !important;
      cursor: pointer;
    }

    &:first-of-type .status-list-chip,
    &.next-after-divider .status-list-chip {
      border-top-left-radius: $border-radius-root !important;
      border-top-right-radius: $border-radius-root !important;
    }
    &:last-of-type .status-list-chip,
    &.last-before-divider .status-list-chip {
      border-bottom-left-radius: $border-radius-root !important;
      border-bottom-right-radius: $border-radius-root !important;
    }
  }
  .theme--dark.v-chip:hover::before {
    opacity: 0.2;
    transition: 170ms all ease;
  }
</style>
