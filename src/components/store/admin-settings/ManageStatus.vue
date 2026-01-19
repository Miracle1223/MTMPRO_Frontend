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
        <v-card width="600">
          <draggable
            :list="statuses"
            :disabled="!isCustomStatusEnabled"
            handle=".drag-handle"
            class="pa-0"
            animation="200"
            @start="dragActive = true"
            @end="
              dragActive = false;
              onDragEnd();
            "
            @change="updateStatusOrderOnChange"
            :clone="cloneItem"
            :ghost-class="'drag-placeholder'"
            :chosen-class="'drag-chosen'"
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
                    color="grey lighten-1"
                    class="drag-handle"
                    :class="{ 'opacity-30': !isCustomStatusEnabled }"
                    style="
                      cursor: grab;
                      flex-shrink: 0;
                      margin-right: 16px;
                      font-size: 18px;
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
                  class="status-item d-flex align-center py-3 px-4 my-1"
                  :class="{ 'drag-active': dragActive }"
                  style="
                    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
                    cursor: grab;
                    transition: all 0.2s ease;
                  "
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
                      class="caption text--secondary ml-1 mr-1"
                      v-if="status.description && status.isSystemDefined"
                      style="
                        white-space: normal;
                        word-break: break-word;
                        max-width: 300px;
                      "
                    >
                      <v-icon size="18" color="warning" class="mr-1">
                        mdi-lightning-bolt
                      </v-icon>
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
          isSystemDefined: false,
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
        this.form = {
          name: status.name,
          isVisible: status.isVisible,
          isTimer: status.isTimer,
          timer: status.timer || 5,
          color: status.color || '#1976D2',
          description: status.description || '',
          displayOrder: status.displayOrder,
          isSystemDefined: status.isSystemDefined || false,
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
          isSystemDefined: false,
        };
        this.drawerOpen = true;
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
        this.drawerOpen = false;
        this.editingStatus = null;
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
            // Send all updates to the API
            const updatePromises = this.statuses.map((status) =>
              this.updateStatusOrder(this.storeId, status)
            );
            await Promise.all(updatePromises);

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
  .list-table {
    border-radius: 8px;
    overflow: hidden;
  }

  .opacity-30 {
    opacity: 0.3 !important;
  }

  /* Drag placeholder: gray striped */
  .drag-placeholder {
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
    opacity: 1 !important;
    box-shadow: none !important;
    border: none !important;
  }

  /* Item being dragged - with shadow effect */
  .drag-chosen {
    opacity: 1 !important;
    background-color: #fff !important;
    border-radius: 4px;
    z-index: 999;
    -webkit-box-shadow:
      0 0 0 2px #1976d2,
      rgba(50, 50, 93, 0.15) 0px 13px 27px -5px,
      rgba(0, 0, 0, 0.2) 0px 8px 16px -8px;
    box-shadow:
      0 0 0 2px #1976d2,
      rgba(50, 50, 93, 0.15) 0px 13px 27px -5px,
      rgba(0, 0, 0, 0.2) 0px 8px 16px -8px;
  }

  /* Hover effect */
  div[dusk='custom-status-row'] {
    transition: background-color 0.2s ease;
  }

  /* Status item during drag */
  .status-item.drag-active {
    background-color: rgba(0, 0, 0, 0.02);
  }

  /* Divider Row Styles */
  .divider-row {
    padding: 12px 16px;
    background-color: transparent;
    border: none;
    margin: 6px 0;
    min-height: 40px;
    cursor: grab;
  }

  .divider-row:hover {
    background-color: rgba(0, 0, 0, 0.02);
  }

  .divider-label {
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.5px;
  }

  .divider-line {
    height: 1px;
    background: linear-gradient(to right, #ccc, #999, #ccc);
    min-width: 50px;
  }

  /* Transition animations for smooth reordering */
  .status-enter-active,
  .status-leave-active {
    transition: all 0.3s ease;
  }

  .status-enter,
  .status-leave-to {
    opacity: 0;
    transform: translateX(-20px);
  }

  .status-move {
    transition: transform 0.3s ease;
  }
</style>
