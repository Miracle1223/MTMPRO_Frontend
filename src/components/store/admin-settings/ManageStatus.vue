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
        where the garment is in the production lifecycle.
        <b>System Statuses</b>
        have automation or special functionality built in to help track garments
        more easily in MTMPRO.
        <b>Dividers</b>
        can be added to visually break up your list.&nbsp;
        <help-link path="garment-statuses" content="statuses"></help-link>
        <div v-if="!isCustomStatusEnabled" class="mt-6 mb-6">
          <upgrade-banner
            title="Custom Garment Statuses"
            description="Customize statuses to match your production workflow. Add, rename,
          reorder, and color-code any status, and add dividers to better
          organize your list."
            loomId="79e3fcdb507049b9816f488ec04c9999"
          />
        </div>
      </v-card-text>
      <v-card-text>
        <!-- Custom Statuses -->
        <div
          class="d-flex justify-space-between align-center mb-6"
          style="max-width: 650px"
        >
          <div class="d-flex gap-3">
            <v-btn
              color="primary mr-1"
              :disabled="!isCustomStatusEnabled"
              @click="openAddDrawer"
            >
              <v-icon size="17" left>mdi-plus</v-icon>
              Add Status
            </v-btn>
            <v-btn
              class="ml-2"
              :disabled="!isCustomStatusEnabled"
              @click="addDivider"
            >
              <v-icon size="17" left>mdi-line-scan</v-icon>
              Add Divider
            </v-btn>
          </div>

          <v-menu offset-y>
            <template v-slot:activator="{ on, attrs }">
              <v-btn v-bind="attrs" v-on="on">
                <v-icon size="17" left>mdi-eye-outline</v-icon>
                Preview List
              </v-btn>
            </template>

            <v-card style="max-width: 500px" flat>
              <v-card-text class="py-2 px-2">
                <v-list dense class="py-0">
                  <template v-for="(status, i) in previewStatuses">
                    <v-list-item
                      v-if="!status.isDivider"
                      :key="`status-${i}`"
                      class="px-0 py-0 status-list-item"
                      dark
                      style="min-height: 30px; height: 30px"
                      :color="status.color"
                      :class="[
                        hasDividerAfter(i) ? 'mb-3 last-before-divider' : '',
                        hasDividerBefore(i) ? 'next-after-divider' : '',
                      ]"
                    >
                      <v-list-item-content class="py-0">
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
              </v-card-text>
            </v-card>
          </v-menu>
        </div>
        <v-card max-width="650" class="status-list-container">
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
                  class="status-item d-flex align-center"
                >
                  <!-- Drag Handle -->
                  <v-icon
                    color="grey"
                    class="drag-handle handle-move"
                    :class="{ 'opacity-30': !isCustomStatusEnabled }"
                    style="flex-shrink: 0; margin-right: 16px"
                  >
                    mdi-drag-vertical
                  </v-icon>

                  <!-- Divider Label -->
                  <!-- <span class="caption text--disabled mr-2"></span> -->

                  <!-- Divider Line -->
                  <div class="divider-line flex-grow-1"></div>

                  <!-- Remove Button -->

                  <v-tooltip bottom>
                    <template v-slot:activator="{ on, attrs }">
                      <div class="ml-2">
                        <v-btn
                          class="error--text"
                          small
                          icon
                          @click="
                            deleteStatus(
                              status.id,
                              status.name,
                              status.isDivider
                            )
                          "
                          :disabled="!isCustomStatusEnabled"
                          v-bind="attrs"
                          v-on="on"
                        >
                          <v-icon color="error" size="16">
                            mdi-trash-can-outline
                          </v-icon>
                        </v-btn>
                      </div>
                    </template>
                    Delete Divider
                  </v-tooltip>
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
                    class="mr-3 status-chip"
                    style="flex-shrink: 0"
                    :disabled="!status.isVisible"
                  >
                    {{ status.name }}

                    <v-icon size="17" v-if="!status.isVisible" class="ml-2">
                      mdi-eye-off
                    </v-icon>
                  </v-chip>

                  <!-- Description + Timer -->
                  <div class="flex-grow-1 d-flex">
                    <div style="width: 126px" class="d-flex align-center">
                      <div
                        v-if="status.isSystemDefined"
                        class="caption mr-1 d-flex align-center"
                        style="
                          white-space: normal;
                          word-break: break-word;
                          max-width: 300px;
                        "
                      >
                        <v-icon
                          size="16"
                          color="warning"
                          class="mr-1"
                          style="flex-shrink: 0"
                        >
                          mdi-lightning-bolt
                        </v-icon>
                        <span v-if="status.description">
                          <!-- {{ status.description }} -->
                        </span>
                        <span>System Status</span>
                      </div>
                    </div>
                    <!-- Timers -->
                    <div v-if="status.isGlobalTimer">
                      <v-chip label color="grey lighten-5">
                        <v-icon size="16" class="mr-1" color="grey darken-1">
                          mdi-timer-outline
                        </v-icon>
                        <span class="grey--text text--darken-1">
                          <span>All Garments: {{ status.timer }} days</span>
                        </span>
                      </v-chip>
                    </div>
                    <div
                      v-else-if="status.timers && status.timers.length > 0"
                      class="d-flex align-center"
                    >
                      <v-chip label color="grey lighten-5">
                        <v-icon size="16" class="mr-1" color="grey darken-1">
                          mdi-timer-outline
                        </v-icon>
                        <span class="grey--text text--darken-1">
                          {{ status.timers.length }} timer{{
                            status.timers.length !== 1 ? 's' : ''
                          }}
                        </span>
                      </v-chip>
                    </div>
                  </div>

                  <!-- Settings Button -->
                  <v-btn small @click="openEditDrawer(status)">
                    <!-- :disabled="!isCustomStatusEnabled" -->

                    <v-icon left size="15">mdi-cog</v-icon>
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
      width="500"
      class="elevation-10"
    >
      <v-card flat>
        <!-- <v-card-title class="headline pb-2">
          {{ editingStatus ? 'Manage Status' : 'Add Status' }}
        </v-card-title> -->
        <v-card-text class="pt-0 mb-8">
          <!-- Status Info Messages -->
          <v-card-text
            v-if="!isCustomStatusEnabled"
            class="upgrade-banner d-flex align-start mt-4 px-4 py-2 white--text"
          >
            <v-icon color="white" class="mr-1 mt-1">mdi-lock-outline</v-icon>

            <div>Some features on this page require an upgraded account</div>
          </v-card-text>

          <v-card flat tile :disabled="!isCustomStatusEnabled">
            <v-card-text
              v-if="form.isSystemDefined"
              class="d-flex align-start notice-info notice-info-text mt-4 px-4 py-2"
            >
              <v-icon size="18" color="warning" class="mr-1 mt-1">
                mdi-lightning-bolt
              </v-icon>
              <div>System Statuses cannot be renamed or deleted</div>
            </v-card-text>
            <v-card-title class="px-0">Status Name</v-card-title>
            <!-- Name -->
            <div class="mb-4">
              <v-text-field
                v-model="form.name"
                required
                hide-details
                outlined
                :disabled="form.isSystemDefined || !isCustomStatusEnabled"
                @input="form.name = $event.trim()"
                :autofocus="!editingStatus"
              />
            </div>
          </v-card>

          <!-- Timer Section -->
          <div class="d-flex align-end justify-space-between">
            <v-card-title class="px-0">Timers</v-card-title>
            <help-link
              path="garment-statuses#status-timers"
              content="timers"
              class="pb-3"
            />
          </div>
          <!-- Display global timer message -->
          <v-card v-if="form.isGlobalTimer" class="mb-4 light-shadow">
            <v-list class="py-0 list-table">
              <v-list-item
                class="d-flex align-center justify-space-between px-4"
              >
                <v-list-item-content>All Garment</v-list-item-content>

                <v-list-item-content>{{ form.timer }} days</v-list-item-content>
                <v-list-item-action>
                  <v-tooltip bottom>
                    <template v-slot:activator="{ on, attrs }">
                      <v-btn
                        small
                        icon
                        color="error"
                        @click="clearGlobalTimer()"
                        :disabled="loading"
                        v-bind="attrs"
                        v-on="on"
                      >
                        <v-icon size="15" color="error">
                          mdi-trash-can-outline
                        </v-icon>
                      </v-btn>
                    </template>
                    Remove Timer
                  </v-tooltip>
                </v-list-item-action>
              </v-list-item>
            </v-list>
          </v-card>

          <!-- Display existing timers -->
          <v-card
            v-else-if="form.timers && form.timers.length > 0"
            class="mb-4 py-2 light-shadow"
          >
            <v-list class="py-0 list-table">
              <v-list-item
                v-for="(timer, index) in form.timers"
                :key="`timer-${timer.id || index}`"
                class="d-flex align-center justify-space-between px-4"
              >
                <v-list-item-content>
                  <div class="caption">
                    {{ getTimerScope(timer).manufacturer }}
                  </div>
                  <div style="margin-top: -2px">
                    {{ getTimerScope(timer).garmentType }}
                  </div>
                </v-list-item-content>

                <v-list-item-content>
                  {{ timer.timer }} days
                </v-list-item-content>

                <v-list-item-action>
                  <v-tooltip bottom>
                    <template v-slot:activator="{ on, attrs }">
                      <v-btn
                        small
                        icon
                        color="error"
                        @click="deleteTimer(index)"
                        :disabled="loading"
                        v-bind="attrs"
                        v-on="on"
                      >
                        <v-icon size="15" color="error">
                          mdi-trash-can-outline
                        </v-icon>
                      </v-btn>
                    </template>
                    Remove Timer
                  </v-tooltip>
                </v-list-item-action>
              </v-list-item>
            </v-list>
          </v-card>

          <v-btn @click="openTimerModal()">
            <v-icon left size="16">mdi-clock-plus-outline</v-icon>
            Add Timer
          </v-btn>

          <!-- Color -->
          <v-card flat tile :disabled="!isCustomStatusEnabled">
            <v-card-title class="px-0 mt-6">Status Color</v-card-title>
            <v-color-picker
              v-model="form.color"
              hide-inputs
              class="mt-2 fixed-width-picker"
              width="436"
              :disabled="!isCustomStatusEnabled"
            />
            <div class="d-flex align-center mt-3" style="max-width: 436px">
              <v-text-field
                v-model="hexInput"
                outlined
                dense
                hide-details="auto"
                label="Hex Color"
                prefix="#"
                placeholder="e.g. 1976D2"
                :error-messages="
                  hexInputError ? 'Enter a valid 3 or 6 digit hex color' : ''
                "
                :disabled="!isCustomStatusEnabled"
                style="max-width: 220px"
                @input="onHexInput"
              />
              <div
                class="ml-3 rounded hex-preview"
                :style="{ backgroundColor: form.color }"
              />
              <v-btn
                v-if="form.color.slice(0, 7).toUpperCase() !== originalColor"
                small
                text
                class="ml-2"
                @click="undoColorChange"
              >
                <v-icon left size="15">mdi-undo</v-icon>
                Undo change
              </v-btn>
            </div>
          </v-card>
        </v-card-text>

        <v-card flat :disabled="!isCustomStatusEnabled">
          <v-card-text>
            <!-- Status Activation -->
            <div>
              <v-switch
                v-model="form.isVisible"
                label="Active"
                inset
                color="success"
                class="mt-0 mb-2"
                dense
                hide-details
                :disabled="!isCustomStatusEnabled"
              />
              <div>
                Making this status inactive will hide it from your status list
              </div>
            </div>
            <!-- Applied to garments warning -->
            <v-card-text
              v-if="
                editingStatus &&
                editingStatus.garmentCount > 0 &&
                !form.isSystemDefined
              "
              class="d-flex align-start mb-4 notice-error error--text mt-6 px-4"
            >
              <v-icon
                size="18"
                color="error"
                class="mr-2"
                style="margin-top: 6px"
              >
                mdi-alert
              </v-icon>
              <div>
                This status is currently applied to
                {{ editingStatus.garmentCount }} garment{{
                  editingStatus.garmentCount !== 1 ? 's' : ''
                }}. The status must be removed from all garments before it can
                be deleted.
              </div>
            </v-card-text>
          </v-card-text>
        </v-card>
      </v-card>
      <template v-slot:append v-if="!showInputTypes">
        <v-sheet
          class="w-100 py-2"
          style="z-index: 1"
          :class="$vuetify.breakpoint.xs ? 'px-6' : ''"
        >
          <v-card-actions
            :class="$vuetify.breakpoint.xs ? 'd-flex' : 'd-flex px-6'"
          >
            <v-btn
              color="primary"
              @click="saveStatus"
              :disabled="!form.name.trim()"
            >
              Save
            </v-btn>
            <v-btn text @click="closeDrawer">Cancel</v-btn>
            <v-spacer />
            <!-- Remove Button - Only show if not system defined AND garment count is 0 -->
            <v-btn
              outlined
              color="error"
              @click="deleteStatus(editingStatus.id, form.name)"
              :disabled="
                form.isSystemDefined ||
                (editingStatus && editingStatus.garmentCount > 0) ||
                !editingStatus ||
                !isCustomStatusEnabled
              "
            >
              <v-icon left color="error" size="17">
                mdi-trash-can-outline
              </v-icon>
              Delete Status
            </v-btn>
          </v-card-actions>
        </v-sheet>
      </template>
    </v-navigation-drawer>
  </div>
</template>

<script>
  import { filters } from '@/utils/filters';
  import { mapGetters } from 'vuex';
  import draggable from 'vuedraggable';
  import AddTimerModal from './status/AddTimerModal.vue';
  import UpgradeBanner from '@/components/store/UpgradeBanner.vue';

  // import GarmentStatusList from '@/components/store/status/GarmentStatusList.vue';
  // Import status service
  import * as statusService from '@/plugins/statusService';

  export default {
    name: 'ManageStatus',
    components: {
      draggable,
      AddTimerModal,
      UpgradeBanner,
      // GarmentStatusList,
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
        hexInput: '',
        hexInputError: false,
        originalColor: '',
      };
    },
    computed: {
      ...mapGetters(['storeId', 'isCustomStatusEnabled']),
      previewStatuses() {
        return this.statuses.filter((a) => a.isVisible == true) || [];
      },
    },
    watch: {
      'form.color'(val) {
        if (typeof val !== 'string' || !val.startsWith('#')) return;
        // Strip alpha channel if the picker added it (#RRGGBBAA → #RRGGBB)
        if (val.length > 7) {
          this.form.color = val.slice(0, 7).toUpperCase();
          return;
        }
        const digits = val.replace('#', '').toUpperCase();
        if (digits !== this.hexInput) {
          this.hexInput = digits;
          this.hexInputError = false;
        }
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
        const color = status.color || '#1976D2';
        this.form = {
          name: status.name,
          isVisible: status.isVisible,
          isTimer: status.isTimer,
          isGlobalTimer: status.isGlobalTimer || false,
          timer: status.timer || 5,
          color,
          description: status.description || '',
          displayOrder: status.displayOrder,
          isSystemDefined: status.isSystemDefined || false,
          timers: (status.timers || []).map((timer) => ({
            ...timer,
            statusId: status.id,
          })),
        };
        this.hexInput = color.replace('#', '').toUpperCase();
        this.hexInputError = false;
        this.originalColor = color.slice(0, 7).toUpperCase();
        this.drawerVisible = true;
      },

      // Determine scope based on which IDs are set
      getTimerScope(timer) {
        // Case 1: All Garments
        if (!timer.manufacturerId && !timer.garmentTypeId) {
          return {
            manufacturer: 'All garments',
            garmentType: '',
          };
        }

        // Case 2: Manufacturer Only
        if (timer.manufacturerId && !timer.garmentTypeId) {
          return {
            manufacturer: timer.manufacturerName || 'Unknown Manufacturer',
            garmentType: '',
          };
        }

        // Case 3: Garment Type Only
        if (!timer.manufacturerId && timer.garmentTypeId) {
          return {
            manufacturer: timer.garmentTypeName || 'Unknown Garment Type',
            garmentType: '',
          };
        }

        // Case 4: Both Set
        return {
          manufacturer: timer.manufacturerName || 'Unknown',
          garmentType: timer.garmentTypeName || 'Unknown',
        };
      },

      hasDividerAfter(index) {
        if (index + 1 >= this.previewStatuses.length) return false;
        return this.previewStatuses[index + 1].isDivider;
      },

      hasDividerBefore(index) {
        if (index === 0) return false;
        return this.previewStatuses[index - 1].isDivider;
      },

      deleteTimer(timerIndex) {
        this.form.timers.splice(timerIndex, 1);
      },

      clearGlobalTimer() {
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
          // Add timer duration and statusId to the new timer
          // Each specific timer has its own duration (timerDays)
          const timerWithStatusId = {
            ...timerData,
            timer: timerData.timerDays, // Include the timer duration for this specific timer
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
          timers: [],
        };
        this.hexInput = this.form.color.replace('#', '').toUpperCase();
        this.hexInputError = false;
        this.originalColor = this.form.color.slice(0, 7).toUpperCase();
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

      async deleteStatus(id, name, isDivider) {
        this.loading = true;
        try {
          // Call the API to delete the status
          await this.$http.delete(`/stores/statuses/${this.storeId}/${id}`);
          if (isDivider) {
            this.$root.openSnackbar({
              message: `Divider deleted`,
              color: 'info',
            });
          } else {
            this.$root.openSnackbar({
              message: `'${name}' deleted`,
              color: 'info',
            });
          }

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

      onHexInput(val) {
        const clean = (val || '').replace('#', '').trim().slice(0, 6);
        if (/^([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(clean)) {
          this.hexInputError = false;
          this.form.color = `#${clean.toUpperCase()}`;
        } else {
          this.hexInputError = true;
        }
      },

      undoColorChange() {
        this.form.color = this.originalColor;
        this.hexInput = this.originalColor.replace('#', '');
        this.hexInputError = false;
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
              message: 'Status sequence updated',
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
  .upgrade-banner {
    background: radial-gradient(
      circle at 20% 32%,
      #25586f,
      #174559,
      #1a3845,
      #0e2935,
      #0e1d24,
      #0c1315,
      #07090a,
      #000000
    );
    outline: 2px solid #8bb8ce;
    border-radius: $border-radius-root;
    margin-bottom: 8px;
  }
  .status-chip {
    min-width: 150px;
    height: 30px !important;
  }
  .status-list-container {
    border-radius: 6px;
    overflow: visible;
  }

  .status-drag-list {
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
    .v-chip:not(.v-chip--disabled) {
      opacity: 1 !important;
    }
  }

  /* Handle hover effect - EXACT behavior from FormBuilder */
  .handle-move {
    cursor: ns-resize;
    -moz-cursor: ns-resize;
    -webkit-cursor: ns-resize;
    transition: none;
    flex-shrink: 0;

    &:hover {
      color: black !important;
    }
  }

  /* Show handle on item hover - FormBuilder pattern with visibility toggle */
  .handle-move {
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
    border-radius: 0;

    // &:hover {
    //   background: rgba(0, 0, 0, 0.03);
    // }

    // &.drag-active {
    //   background: rgba(0, 0, 0, 0.05);
    // }
  }

  /* Hide elements during drag - FormBuilder pattern */
  .sortable-drag {
    .v-btn {
      opacity: 0;
      pointer-events: none;
    }
  }

  .divider-line {
    height: 1px;
    background: rgba(0, 0, 0, 0.2);
  }
  .list-table .v-list-item {
    height: 48px;
    min-height: 48px;
    &:last-of-type {
      border-bottom: none;
    }
  }
  /* 1. Target the main container and kill the 300px limit */
  .fixed-width-picker {
    width: 436px !important;
    max-width: none !important; /* This is the missing piece from your screenshot */
  }

  /* 2. Force the internal canvas container to match */
  .fixed-width-picker::v-deep {
    .v-color-picker__canvas {
      max-width: none !important;
      width: 436px !important;
      border-radius: $border-radius-root !important;
      canvas {
        width: 436px !important;
      }
    }
    .v-color-picker__dot {
      display: none !important;
    }
    .v-color-picker__controls {
      padding: 16px 0 14px 0;
    }
  }

  .status-list-preview {
    pointer-events: none !important;
    cursor: default !important;
  }

  .status-list-preview::v-deep .v-list-item {
    cursor: default !important;
    pointer-events: none !important;

    &:hover {
      background-color: transparent !important;
    }
  }

  .v-list-item__content::v-deep {
    padding: 0 !important;
  }
  .v-list.v-list--dense .v-list-item.status-list-item::v-deep {
    min-height: 30px;
    height: auto;

    .status-list-chip:after {
      content: '';
      width: 100%;
      bottom: 0;
      left: 0;
      right: 0;
      position: absolute;
      height: 1px;
      background-color: rgba(255, 255, 255, 0.38);
    }
    // border-bottom: 1px solid rgba(255, 255, 255, 0.5;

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

  .hex-preview {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    border: 1px solid rgba(0, 0, 0, 0.15);
    transition: background-color 150ms ease;
  }
</style>
