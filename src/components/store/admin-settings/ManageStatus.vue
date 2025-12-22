<template>
  <div>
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
        <v-subheader>System Statuses</v-subheader>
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
        </v-card>

        <!-- Custom Statuses -->
        <v-subheader>Custom Statuses</v-subheader>
        <v-btn
          color="primary"
          class="mb-6"
          :disabled="!isCustomStatusEnabled"
          @click="openAddDrawer"
        >
          <v-icon>mdi-plus</v-icon>
          Add Status
        </v-btn>
        <v-card width="600">
          <draggable
            v-model="customStatusesForDrag"
            :disabled="!isCustomStatusEnabled"
            handle=".drag-handle"
            class="pa-0"
            @end="onDragEnd"
            :clone="cloneItem"
            :ghost-class="'drag-placeholder'"
            :chosen-class="'drag-chosen'"
          >
            <div
              v-for="status in customStatusesForDrag"
              :key="`cus-${status.id}`"
              class="d-flex align-center py-3 px-4 my-1"
              style="border-bottom: 1px solid rgba(0, 0, 0, 0.05); cursor: grab"
            >
              <!-- Drag Handle -->
              <v-icon
                color="grey"
                class="drag-handle mr-3"
                :class="{ 'opacity-30': !isCustomStatusEnabled }"
                style="cursor: grab; flex-shrink: 0"
              >
                mdi-drag-vertical
              </v-icon>

              <!-- Chip -->
              <v-chip
                label
                :dark="status.isVisible"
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
                  class="caption text--secondary"
                  v-if="status.description"
                  style="
                    white-space: normal;
                    word-break: break-word;
                    max-width: 300px;
                  "
                >
                  {{ status.description }}
                </div>
                <div
                  v-if="status.isTimer"
                  class="caption text--secondary d-flex align-center mt-1"
                >
                  <v-icon size="16" color="primary" class="mr-1">
                    mdi-timer-outline
                  </v-icon>
                  <span>{{ status.timer }} days</span>
                </div>
              </div>

              <!-- Settings Button -->
              <v-btn small @click="openEditDrawer(status)">
                <v-icon left size="16">mdi-cog</v-icon>
                Settings
              </v-btn>
            </div>
          </draggable>
        </v-card>
      </v-card-text>
    </v-card>

    <!-- Settings Drawer -->
    <v-navigation-drawer
      v-model="drawerOpen"
      app
      right
      temporary
      width="400"
      class="pa-4"
    >
      <v-card flat>
        <v-card-title class="headline">
          {{ editingStatus ? 'Edit Status' : 'Add Status' }}
        </v-card-title>

        <v-card-text>
          <!-- Name -->
          <v-text-field
            v-model="form.name"
            label="Status Name"
            required
            outlined
            dense
            @input="form.name = $event.trim()"
          />

          <!-- Visibility -->
          <v-switch
            v-model="form.isVisible"
            label="Visible"
            inset
            dense
            class="mt-4"
          />

          <!-- Timer -->
          <v-switch
            v-model="form.isTimer"
            label="Calendar Timer"
            inset
            dense
            class="mt-4"
          />
          <v-text-field
            v-if="form.isTimer"
            v-model.number="form.timer"
            type="number"
            label="Timer Duration (days)"
            min="1"
            outlined
            dense
            class="mt-2"
            hide-details
          />

          <!-- Color -->
          <v-subheader class="px-0 mt-6">Status Color</v-subheader>
          <v-color-picker
            v-model="form.color"
            mode="hexa"
            flat
            width="100%"
            class="mt-2"
          />

          <!-- Description -->
          <v-textarea
            v-model="form.description"
            label="Description (optional)"
            outlined
            dense
            class="mt-4"
            :rows="3"
          />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn text @click="closeDrawer">Cancel</v-btn>
          <v-btn color="primary" @click="saveStatus">Save</v-btn>
        </v-card-actions>
      </v-card>
    </v-navigation-drawer>
  </div>
</template>

<script>
  import { filters } from '@/utils/filters';
  import { mapGetters } from 'vuex';
  import draggable from 'vuedraggable';
  // Import status service
  import * as statusService from '@/plugins/statusService';

  export default {
    name: 'ManageStatus',
    components: {
      draggable,
    },
    filters,
    data() {
      return {
        statuses: [],
        drawerOpen: false,
        editingStatus: null,
        form: {
          name: '',
          isVisible: true,
          isTimer: false,
          timer: 5,
          color: '#1976D2',
          description: '',
          displayOrder: 0,
        },
        loading: false,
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

      systemStatuses() {
        return this.statuses
          .filter((s) => s.isSystemDefined)
          .sort((a, b) => a.displayOrder - b.displayOrder);
      },

      customStatuses() {
        return this.statuses
          .filter((s) => !s.isSystemDefined)
          .sort((a, b) => a.displayOrder - b.displayOrder);
      },

      customStatusesForDrag: {
        get() {
          return this.customStatuses;
        },
        set(newOrder) {
          newOrder.forEach((status, index) => {
            status.displayOrder = index;
          });
          this.statuses = [...this.statuses];
        },
      },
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
        this.editingStatus = status;
        this.form = {
          name: status.name,
          isVisible: status.isVisible,
          isTimer: status.isTimer,
          timer: status.timer || 5,
          color: status.color || '#1976D2',
          description: status.description || '',
          displayOrder: status.displayOrder,
        };
        this.drawerOpen = true;
      },

      openAddDrawer() {
        this.editingStatus = null;
        this.form = {
          name: '',
          isVisible: true,
          isTimer: false,
          timer: 5,
          color: '#1976D2',
          description: '',
          displayOrder: this.customStatuses.length,
        };
        this.drawerOpen = true;
      },

      closeDrawer() {
        this.drawerOpen = false;
        this.editingStatus = null;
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
            // Update existing
            const updatedStatus = await this.updateStatus(this.storeId, {
              ...this.editingStatus,
              name: this.form.name,
              isVisible: this.form.isVisible,
              isTimer: this.form.isTimer,
              timer: this.form.timer,
              color: this.form.color,
              description: this.form.description,
            });
            Object.assign(this.editingStatus, updatedStatus);
            this.$root.openSnackbar({
              message: `'${this.form.name}' updated`,
              color: 'info',
            });
          } else {
            // Create new
            const newStatus = await this.createStatus(this.storeId, {
              name: this.form.name.trim(),
              isVisible: this.form.isVisible,
              isTimer: this.form.isTimer,
              timer: this.form.timer,
              color: this.form.color,
              description: this.form.description,
              isSystemDefined: false,
              displayOrder: this.form.displayOrder,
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

      async onDragEnd(event) {
        // Only sync order if there are custom statuses
        if (this.customStatuses.length > 0) {
          try {
            this.customStatuses.forEach((status, index) => {
              this.updateStatusOrder(this.storeId, status);
            });
          } catch (error) {
            this.$root.openSnackbar({
              message: 'Failed to update status order',
              color: 'error',
            });
            // Revert UI? Optional
            await this.loadStatuses();
          }
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .list-table {
    border-radius: 8px;
    overflow: hidden;
  }

  .opacity-30 {
    opacity: 0.3 !important;
  }

  /* Drag placeholder: gray striped */
  .drag-placeholder {
    background: repeating-linear-gradient(
      45deg,
      #f0f0f0,
      #f0f0f0 10px,
      #e0e0e0 10px,
      #e0e0e0 20px
    ) !important;
    border: 2px dashed #ccc !important;
    opacity: 0.8 !important;
    box-shadow: none !important;
  }

  /* Original item while dragging */
  .drag-chosen {
    opacity: 0.5 !important;
  }

  /* Hover effect */
  div[dusk='custom-status-row'] {
    transition: background-color 0.2s ease;
  }
</style>
