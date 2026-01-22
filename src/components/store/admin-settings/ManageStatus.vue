<template>
  <div>
    <!-- Timer Modal -->
    <add-timer-modal
      ref="timerModal"
      :timers="form.timers || []"
      @timer-added="onTimerAdded"
      @modal-opened="timerModalOpen = true"
      @modal-closed="onTimerModalClosed"
    />

    <v-card flat>
      <v-card-title class="headline pb-2">Garment Statuses</v-card-title>
      <v-card-text class="pb-3">
        Every garment in MTMPRO can be managed using statuses, which indicate
        where the garment is in the production cycle. Some statuses have
        automation or special functionality to help track garments more easily.
        Statuses without special functionality can be disabled, so you only use
        what you need.
      </v-card-text>

      <v-card-text class="pt-8">
        <!-- System Statuses -->
        <!-- <v-subheader>System Statuses</v-subheader>
        <v-card width="600" class="mb-6">
          <v-list class="list-table">
            <v-list-item
              v-for="status in systemStatuses"
              :key="`sys-${status.id}`"
              class="py-8 px-6"
            >
              <v-list-item-action>
                <v-icon color="grey lighten-1">mdi-drag-horizontal</v-icon>
              </v-list-item-action>
              <v-list-item-content style="max-width: 160px">
                <v-chip label dark :color="status.color">
                  {{ status.name }}
                </v-chip>
              </v-list-item-content>
              <v-list-item-content class="ml-5 py-0">
                <div class="caption d-flex align-center">
                  <v-icon size="18" color="warning" class="mr-2">
                    mdi-lightning-bolt
                  </v-icon>
                  {{ status.description }}
                </div>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-card> -->

        <!-- Custom Statuses -->
        <v-subheader>Custom Statuses</v-subheader>
        <div class="d-flex gap-3">
          <v-btn
            color="primary"
            class="mb-6"
            :disabled="!isCustomStatusEnabled"
            @click="openAddDrawer"
          >
            <v-icon>mdi-plus</v-icon>
            Add Status
          </v-btn>
          <v-btn
            outlined
            color="primary"
            class="mb-6 ml-2"
            :disabled="!isCustomStatusEnabled"
            @click="addDivider"
          >
            <v-icon>mdi-minus</v-icon>
            Add Divider
          </v-btn>
        </div>
        <v-card width="600" class="status-list-container">
          <draggable
            :list="statuses"
            :disabled="!isCustomStatusEnabled"
            handle=".drag-handle"
            class="pa-0 status-drag-list"
            :class="{ 'drag-cursor': dragActive }"
            animation="200"
            v-bind="{ animation: 200, scroll: true }"
            force-fallback="true"
            move-class=""
            @start="dragActive = true"
            @end="
              dragActive = false;
              updateStatusOrderOnChange();
              onDragEnd();
            "
          >
            <transition-group name="status" tag="div">
              <div v-for="status in statuses" :key="status.id">
                <!-- Divider Item -->
                <div
                  v-if="status.isDivider"
                  class="divider-row d-flex align-center"
                >
                  <!-- Drag Handle -->
                  <v-icon
                    color="grey"
                    class="drag-handle handle-move"
                    :class="{ 'opacity-30': !isCustomStatusEnabled }"
                    style="
                      flex-shrink: 0;
                      margin-right: 16px;
                      font-size: 18px;
                      transition: color 200ms ease;
                    "
                  >
                    mdi-drag-vertical
                  </v-icon>

                  <!-- Divider Label -->
                  <span
                    class="divider-label text--disabled"
                    style="flex-shrink: 0; margin-right: 16px"
                  >
                    Divider
                  </span>

                  <!-- Divider Line -->
                  <div class="divider-line flex-grow-1"></div>

                  <!-- Remove Button -->

                  <v-btn
                    class="ml-2"
                    small
                    @click="deleteStatus(status.id, status.name)"
                    :disabled="!isCustomStatusEnabled"
                  >
                    <v-icon left size="16">mdi-trash-can-outline</v-icon>
                    Remove
                  </v-btn>
                </div>

                <!-- Regular Status Item -->
                <div
                  v-else
                  class="status-item d-flex align-center"
                  :class="{ 'drag-active': dragActive }"
                >
                  <!-- Drag Handle -->
                  <v-icon
                    color="grey"
                    class="drag-handle handle-move mr-3"
                    :class="{ 'opacity-30': !isCustomStatusEnabled }"
                    style="flex-shrink: 0; transition: color 200ms ease"
                  >
                    mdi-drag-vertical
                  </v-icon>

                  <!-- Chip -->
                  <v-chip
                    label
                    :dark="status.isVisible == 1"
                    :color="status.isVisible ? status.color : 'bg--dark'"
                    class="mr-3"
                    style="flex-shrink: 0"
                  >
                    {{ status.name }}
                    <span v-if="!status.isVisible" class="ml-1">(Hidden)</span>
                  </v-chip>

                  <!-- Description + Timer -->
                  <div class="flex-grow-1 ml-3">
                    <div
                      v-if="status.isSystemDefined"
                      class="caption text--secondary ml-1 mr-1 d-flex align-center"
                      style="
                        white-space: normal;
                        word-break: break-word;
                        max-width: 300px;
                      "
                    >
                      <v-icon
                        size="18"
                        color="warning"
                        class="mr-1"
                        style="flex-shrink: 0"
                      >
                        mdi-lightning-bolt
                      </v-icon>
                      <span v-if="status.description">
                        {{ status.description }}
                      </span>
                    </div>
                    <div
                      v-if="status.isGlobalTimer"
                      class="caption text--secondary d-flex align-center mt-1"
                    >
                      <v-icon size="16" color="primary" class="mr-1">
                        mdi-timer-outline
                      </v-icon>
                      <span>All Garments - {{ status.timer }} days</span>
                    </div>
                    <div
                      v-else-if="status.timers && status.timers.length > 0"
                      class="caption text--secondary d-flex align-center mt-1"
                    >
                      <v-icon size="16" color="primary" class="mr-1">
                        mdi-timer-outline
                      </v-icon>
                      <span>
                        {{ status.timers.length }} timer{{
                          status.timers.length !== 1 ? 's' : ''
                        }}
                      </span>
                      <span v-if="status.timers.length > 0" class="ml-1">
                        - {{ status.timer }} days
                      </span>
                    </div>
                  </div>

                  <!-- Settings Button -->
                  <v-btn
                    small
                    @click="openEditDrawer(status)"
                    :disabled="!isCustomStatusEnabled"
                  >
                    <v-icon left size="16">mdi-cog</v-icon>
                    Settings
                  </v-btn>
                </div>
              </div>
            </transition-group>
          </draggable>
        </v-card>
      </v-card-text>
    </v-card>

    <!-- Settings Drawer -->
    <v-navigation-drawer
      v-model="drawerVisible"
      app
      right
      temporary
      persistent
      width="400"
      class="pa-4"
    >
      <v-card flat>
        <v-card-title class="headline">
          {{ editingStatus ? 'Edit Status' : 'Add Status' }}
        </v-card-title>

        <v-card-text>
          <!-- Status Info Messages -->
          <div v-if="form.isSystemDefined" class="mb-4">
            <div>
              This name cannot be edited because this is a system status.
            </div>
          </div>
          <!-- Name -->
          <v-text-field
            v-model="form.name"
            label="Status Name"
            required
            outlined
            dense
            :disabled="form.isSystemDefined"
            @input="form.name = $event.trim()"
          />

          <!-- Timer Section -->
          <v-subheader class="px-0 mt-6 mb-3">Timer Configuration</v-subheader>

          <!-- Display global timer message -->
          <v-card
            v-if="form.isGlobalTimer"
            flat
            outlined
            class="mb-4 pa-3 bg-lighten"
          >
            <div class="d-flex align-center justify-space-between">
              <div class="flex-grow-1">
                <div class="caption">
                  <span class="font-weight-medium">
                    All Garments - {{ form.timer }} days
                  </span>
                </div>
              </div>
              <v-btn
                small
                text
                icon
                color="error"
                @click="clearGlobalTimer()"
                :disabled="loading"
              >
                <v-icon size="18">mdi-trash-can-outline</v-icon>
              </v-btn>
            </div>
          </v-card>

          <!-- Display existing timers -->
          <v-card
            v-else-if="form.timers && form.timers.length > 0"
            flat
            outlined
            class="mb-4 pa-3 bg-lighten"
          >
            <div class="d-flex align-center justify-space-between mb-3">
              <span class="font-weight-medium">Active Timers:</span>
            </div>
            <div
              v-for="(timer, index) in form.timers"
              :key="`timer-${timer.id || index}`"
              class="d-flex align-center justify-space-between py-2 border-top"
            >
              <div class="flex-grow-1">
                <div class="caption">
                  <span class="font-weight-medium">
                    {{ getTimerScopeLabel(timer) }}
                  </span>
                  <span class="text--secondary ml-2">
                    {{ form.timer }} days
                  </span>
                </div>
              </div>
              <v-btn
                small
                text
                icon
                color="error"
                @click="deleteTimer(index)"
                :disabled="loading"
              >
                <v-icon size="18">mdi-trash-can-outline</v-icon>
              </v-btn>
            </div>
          </v-card>

          <v-btn
            outlined
            color="primary"
            small
            @click="openTimerModal()"
            :disabled="!form.name.trim()"
          >
            <v-icon left size="16">mdi-plus</v-icon>
            Add Timer
          </v-btn>

          <!-- Color -->
          <v-subheader class="px-0 mt-6">Status Color</v-subheader>
          <v-color-picker v-model="form.color" hide-inputs class="mt-2" />
        </v-card-text>

        <v-card-actions>
          <!-- Remove Button - Only show if not system defined AND garment count is 0 -->
          <v-btn
            text
            color="error"
            @click="deleteStatus(editingStatus.id, form.name)"
            :disabled="
              form.isSystemDefined ||
              (editingStatus && editingStatus.garmentCount > 0)
            "
          >
            <v-icon left color="error" size="18">mdi-trash-can-outline</v-icon>
            Remove
          </v-btn>
          <v-spacer />
          <v-btn text @click="toggleVisibility">
            <v-icon left size="18">
              {{ form.isVisible ? 'mdi-eye-off' : 'mdi-eye' }}
            </v-icon>
            {{ form.isVisible ? 'Hide' : 'Show' }}
          </v-btn>
          <v-btn text @click="closeDrawer">Cancel</v-btn>
          <v-btn color="primary" @click="saveStatus">Save</v-btn>
        </v-card-actions>
        <v-card-text>
          <div v-if="form.isSystemDefined" class="mb-4">
            <div>
              This status cannot be deleted because it is a system status.
            </div>
          </div>
          <div
            v-else-if="editingStatus && editingStatus.garmentCount > 0"
            class="mb-4"
          >
            <div>
              This status is applied to
              {{ editingStatus.garmentCount }} garment{{
                editingStatus.garmentCount !== 1 ? 's' : ''
              }}
              and cannot be deleted. A status can only be deleted if it is not
              applied to any garments.
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-navigation-drawer>
  </div>
</template>

<script>
  import { filters } from '@/utils/filters';
  import { mapGetters } from 'vuex';
  import draggable from 'vuedraggable';
  import AddTimerModal from './status/AddTimerModal.vue';
  // Import status service
  import * as statusService from '@/plugins/statusService';

  export default {
    name: 'ManageStatus',
    components: {
      draggable,
      AddTimerModal,
    },
    filters,
    data() {
      return {
        statuses: [],
        drawerVisible: false,
        timerModalOpen: false,
        editingStatus: null,
        form: {
          name: '',
          isVisible: true,
          isTimer: false,
          isGlobalTimer: false,
          timer: 5,
          color: '#1976D2',
          description: '',
          displayOrder: 0,
          isSystemDefined: false,
          timers: [],
        },
        loading: false,
        dragActive: false,
      };
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isAltsEnabled',
        'isPOEnabled',
        'isCalendarEnabled',
        'isUseReviewProcess',
        'isAutoUpdateFabricPO',
        'isCustomStatusEnabled',
      ]),
    },
    async created() {
      await this.loadStatuses();
    },
    methods: {
      // Bind service functions to component context
      fetchStatuses(storeId) {
        return statusService.fetchStatuses.call(this, storeId);
      },
      createStatus(storeId, data) {
        return statusService.createStatus.call(this, storeId, data);
      },
      updateStatus(storeId, data) {
        return statusService.updateStatus.call(this, storeId, data);
      },
      updateStatusOrder(storeId, data) {
        return statusService.updateStatusOrder.call(this, storeId, data);
      },

      updateStatusOrderBatch(storeId, orderUpdates) {
        return statusService.updateStatusOrderBatch.call(
          this,
          storeId,
          orderUpdates
        );
      },

      async loadStatuses() {
        try {
          this.statuses = await this.fetchStatuses(this.storeId);
        } catch (error) {
          this.$root.openSnackbar({
            message: 'Failed to load statuses',
            color: 'error',
          });
        }
      },

      cloneItem(item) {
        return { ...item };
      },

      openEditDrawer(status) {
        // Prevent editing dividers
        if (status.isDivider) {
          return;
        }
        this.editingStatus = status;
        // Initialize form with status data
        this.form = {
          name: status.name,
          isVisible: status.isVisible,
          isTimer: status.isTimer,
          isGlobalTimer: status.isGlobalTimer || false,
          timer: status.timer || 5,
          color: status.color || '#1976D2',
          description: status.description || '',
          displayOrder: status.displayOrder,
          isSystemDefined: status.isSystemDefined || false,
          timers: (status.timers || []).map((timer) => ({
            ...timer,
            statusId: status.id,
          })),
        };
        this.drawerVisible = true;
      },

      getTimerScopeLabel(timer) {
        // Determine scope based on which IDs are set
        if (!timer.manufacturerId && !timer.garmentTypeId) {
          return 'All garments';
        } else if (timer.manufacturerId && !timer.garmentTypeId) {
          return timer.manufacturerName || 'Unknown Manufacturer';
        } else if (!timer.manufacturerId && timer.garmentTypeId) {
          return timer.garmentTypeName || 'Unknown Garment Type';
        } else {
          // Both set
          return `${timer.manufacturerName || 'Unknown'} - ${
            timer.garmentTypeName || 'Unknown'
          }`;
        }
      },

      deleteTimer(timerIndex) {
        if (!confirm('Are you sure you want to delete this timer?')) {
          return;
        }
        // Remove timer from local array
        this.form.timers.splice(timerIndex, 1);
      },

      clearGlobalTimer() {
        if (!confirm('Are you sure you want to remove the global timer?')) {
          return;
        }
        this.form.isGlobalTimer = false;
        this.form.timer = 5;
      },

      onTimerAdded(timerData) {
        // Handle isGlobalTimer
        if (timerData.isGlobalTimer) {
          this.form.isGlobalTimer = true;
          this.form.isTimer = true;
          this.form.timer = timerData.timerDays;
          // Clear specific timers array when setting global timer
          this.form.timers = [];
        } else {
          // Handle specific timers
          this.form.isGlobalTimer = false;
          this.form.isTimer = true;
          // Initialize timers array if it doesn't exist
          if (!this.form.timers) {
            this.form.timers = [];
          }
          // Add statusId to the new timer so it knows which status it belongs to
          // If creating new status, statusId will be set after status is saved
          const timerWithStatusId = {
            ...timerData,
            statusId: this.editingStatus ? this.editingStatus.id : null, // null for new status, will be set on save
          };
          this.form.timers.push(timerWithStatusId);
        }
      },
      openAddDrawer() {
        this.editingStatus = null;
        this.form = {
          name: '',
          isVisible: true,
          isTimer: false,
          isGlobalTimer: false,
          timer: 5,
          color: '#1976D2',
          description: '',
          displayOrder: 0,
          isSystemDefined: false,
          timers: [], // Initialize empty timers array for new status
        };
        this.drawerVisible = true;
      },

      async addDivider() {
        this.loading = true;
        try {
          const newDivider = await this.createStatus(this.storeId, {
            name: 'Divider',
            isDivider: true,
            isVisible: true,
            isTimer: false,
            timer: 0,
            color: '',
            description: '',
            isSystemDefined: false,
            displayOrder: this.statuses.length,
          });
          await this.loadStatuses();
          this.$root.openSnackbar({
            message: 'Divider added',
            color: 'success',
          });
        } catch (error) {
          this.$root.openSnackbar({
            message: error.response?.data?.message || 'Failed to add divider',
            color: 'error',
          });
        } finally {
          this.loading = false;
        }
      },

      closeDrawer() {
        console.log('============closeDrawer');
        this.drawerVisible = false;
        this.editingStatus = null;
      },

      openTimerModal() {
        // Hide drawer temporarily while showing timer modal
        this.drawerVisible = false;
        // Open the timer modal
        this.$refs.timerModal.open();
      },

      onTimerModalClosed() {
        // When timer modal closes, restore the drawer
        this.timerModalOpen = false;
        this.drawerVisible = true;
      },

      toggleVisibility() {
        this.form.isVisible = !this.form.isVisible;
      },

      async deleteStatus(id, name) {
        this.loading = true;
        try {
          // Call the API to delete the status
          await this.$http.delete(`/stores/statuses/${this.storeId}/${id}`);

          this.$root.openSnackbar({
            message: `'${this.form.name}' deleted`,
            color: 'info',
          });

          this.closeDrawer();
          await this.loadStatuses();
        } catch (error) {
          console.error(error);
          this.$root.openSnackbar({
            message: error.response?.data?.message || 'Failed to delete status',
            color: 'error',
          });
        } finally {
          this.loading = false;
        }
      },
      async saveStatus() {
        if (!this.form.name.trim()) {
          this.$root.openSnackbar({
            message: 'Status name is required',
            color: 'error',
          });
          return;
        }

        if (this.form.isTimer && (!this.form.timer || this.form.timer < 1)) {
          this.$root.openSnackbar({
            message: 'Timer must be at least 1 day',
            color: 'error',
          });
          return;
        }

        this.loading = true;
        try {
          if (this.editingStatus) {
            // Update existing status with all changes including timers
            const updatedStatus = await this.updateStatus(this.storeId, {
              ...this.editingStatus,
              name: this.form.name,
              isVisible: this.form.isVisible,
              isTimer: this.form.isTimer,
              isGlobalTimer: this.form.isGlobalTimer,
              timer: this.form.timer,
              color: this.form.color,
              description: this.form.description,
              timers: this.form.timers || [], // Include timers in batch update
            });
            Object.assign(this.editingStatus, updatedStatus);
            this.$root.openSnackbar({
              message: `'${this.form.name}' updated`,
              color: 'info',
            });
          } else {
            // Create new status with timers
            const newStatus = await this.createStatus(this.storeId, {
              name: this.form.name.trim(),
              isVisible: this.form.isVisible,
              isTimer: this.form.isTimer,
              isGlobalTimer: this.form.isGlobalTimer,
              timer: this.form.timer,
              color: this.form.color,
              description: this.form.description,
              isSystemDefined: false,
              displayOrder: this.form.displayOrder,
              timers: this.form.timers || [], // Include timers in batch update for new status
            });
            this.statuses.push(newStatus);
            this.$root.openSnackbar({
              message: `'${this.form.name.trim()}' added`,
              color: 'info',
            });
          }
          this.closeDrawer();
        } catch (error) {
          this.$root.openSnackbar({
            message: error.response?.data?.message || 'Failed to save status',
            color: 'error',
          });
        } finally {
          this.loading = false;
          await this.loadStatuses();
        }
      },

      updateStatusOrderOnChange() {
        // Update displayOrder for each status based on current position
        this.statuses.forEach((status, index) => {
          status.displayOrder = index;
        });
      },

      async onDragEnd() {
        // Only sync order if there are custom statuses
        if (this.statuses.length > 0) {
          try {
            // Create a lean payload with only id and displayOrder
            const statusOrderUpdates = this.statuses.map((status) => ({
              id: status.id,
              displayOrder: status.displayOrder,
            }));

            // Send batch update with minimal data
            await this.updateStatusOrderBatch(this.storeId, statusOrderUpdates);

            this.$root.openSnackbar({
              message: 'Status order updated',
              color: 'success',
            });
          } catch (error) {
            this.$root.openSnackbar({
              message: 'Failed to update status order',
              color: 'error',
            });
            // Revert UI by reloading
            await this.loadStatuses();
          }
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .status-list-container {
    border-radius: 8px;
    overflow: hidden;
  }

  .status-drag-list {
    cursor: grab;
    transition: cursor 0.2s ease;
  }

  .status-drag-list.drag-cursor {
    cursor: ns-resize !important;
  }

  /* List container cursor feedback - FormBuilder pattern */
  .v-list.drag-cursor {
    cursor: ns-resize !important;
  }

  /* Drag placeholder: gray striped pattern - EXACT match from FormBuilder */
  .sortable-ghost {
    border-radius: 0;
    box-shadow: none !important;
    border: none !important;
    background: linear-gradient(
      135deg,
      #ddd 7.14%,
      #fcfcfc 7.14%,
      #fcfcfc 50%,
      #ddd 50%,
      #ddd 57.14%,
      #fcfcfc 57.14%,
      #fcfcfc 100%
    ) !important;
    background-size: 9.9px 9.9px !important;

    /* Hide all children content in placeholder */
    * {
      opacity: 0 !important;
      pointer-events: none !important;
    }
  }

  /* Item being dragged - EXACT match from FormBuilder */
  .sortable-chosen::v-deep {
    opacity: 1 !important;
    background-color: #fff !important;
    border-radius: 4px;
    z-index: 999;
    -webkit-box-shadow:
      0 0 0 2px var(--v-primary-base),
      rgba(50, 50, 93, 0.15) 0px 13px 27px -5px,
      rgba(0, 0, 0, 0.2) 0px 8px 16px -8px;
    box-shadow:
      0 0 0 2px var(--v-primary-base),
      rgba(50, 50, 93, 0.15) 0px 13px 27px -5px,
      rgba(0, 0, 0, 0.2) 0px 8px 16px -8px;

    /* Hide other interactive elements, keep handle visible */
    .v-btn {
      opacity: 0;
      pointer-events: none;
      transition: opacity 200ms ease;
    }

    .handle-move {
      opacity: 1 !important;
      visibility: visible;
      color: black !important;
    }

    /* Maintain chip visibility during drag */
    .v-chip {
      opacity: 1 !important;
    }
  }

  /* Handle hover effect - EXACT behavior from FormBuilder */
  .handle-move {
    cursor: ns-resize;
    -moz-cursor: ns-resize;
    -webkit-cursor: ns-resize;
    transition: none;
    visibility: hidden;
    flex-shrink: 0;

    &:hover {
      color: black !important;
    }
  }

  /* Show handle on item hover - FormBuilder pattern with visibility toggle */
  .status-item:hover .handle-move,
  .divider-row:hover .handle-move {
    visibility: visible;
    color: grey !important;
  }

  /* Handle visibility in disabled state */
  .handle-move.opacity-30 {
    opacity: 0.3 !important;
  }

  /* Status item - FormBuilder card styling */
  .status-item {
    padding: 12px 16px;
    min-height: 48px;
    height: auto;
    border-bottom: 1px solid rgba(0, 0, 0, 0.07);
    cursor: grab;
    border-radius: 0;

    &:hover {
      background: rgba(0, 0, 0, 0.03);
    }

    &.drag-active {
      background: rgba(0, 0, 0, 0.05);
    }
  }

  /* Hide elements during drag - FormBuilder pattern */
  .sortable-drag {
    .v-btn {
      opacity: 0;
      pointer-events: none;
    }
  }

  /* Divider Row Styles - FormBuilder pattern */
  .divider-row {
    padding: 12px 16px;
    background-color: transparent;
    border: none;
    margin: 6px 0;
    min-height: 48px;
    display: flex;
    align-items: center;
    cursor: grab;
    transition: all 200ms ease;

    &:hover {
      background: rgba(0, 0, 0, 0.03);
    }
  }

  .divider-label {
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.5px;
    color: rgba(0, 0, 0, 0.54);
  }

  .divider-line {
    height: 1px;
    background: linear-gradient(
      to right,
      rgba(0, 0, 0, 0.08),
      rgba(0, 0, 0, 0.16),
      rgba(0, 0, 0, 0.08)
    );
    min-width: 50px;
  }

  /* Transition animations - EXACT match from FormBuilder */
  .status-enter-active {
    transition: all 1.5s ease;
    transition-delay: 0.1s;
  }

  .status-leave-active {
    transition: none;
  }

  .status-enter {
    opacity: 1;
    background-color: var(--v-primary-base);
  }

  /* Keep the existing timing from .status-enter-active */
  .status-enter-active .status-item {
    transition: background-color 1.5s ease;
    transition-delay: 0.1s;
  }

  /* Start new rows with a filled background on the actual card row */
  .status-enter .status-item {
    background-color: var(--v-primary-base);
  }

  /* Fade back to the normal card color (white) - FormBuilder pattern */
  .status-enter-to .status-item {
    background-color: #fff !important;
  }

  .status-enter-to {
    opacity: 1;
    background-color: transparent;
  }

  .status-leave-to {
    opacity: 0;
    transform: scaleY(0);
    transform-origin: top;
  }
</style>
