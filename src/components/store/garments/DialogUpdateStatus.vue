<template>
  <v-dialog v-model="isOpen" :activator="activator" max-width="450">
    <v-card class="pa-1">
      <v-card-title class="pb-0">Update Status</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-6">
          {{ selectedGarments.length }} garments are selected
        </div>

        <v-menu
          v-model="statusMenuOpen"
          :close-on-content-click="true"
          offset-y
          max-width="190"
        >
          <template v-slot:activator="{ on, attrs }">
            <div v-bind="attrs" v-on="on" class="status-dropdown-trigger">
              <v-card
                outlined
                class="pa-2 pointer hover-card-outline custom-selector mb-4"
              >
                <div v-if="status" class="d-flex align-center">
                  <v-chip
                    small
                    label
                    dark
                    :color="status.color"
                    class="status-chip"
                  >
                    {{
                      (status.name || '').toLowerCase() === 'new'
                        ? 'New'
                        : status.name | status
                    }}
                  </v-chip>
                  <v-icon size="17" class="ml-auto">mdi-menu-down</v-icon>
                </div>
                <span v-else class="text--secondary d-flex align-center">
                  Select Status
                  <v-icon size="17" class="ml-auto">mdi-menu-down</v-icon>
                </span>
              </v-card>
            </div>
          </template>

          <garment-status-list
            :statuses="statuses"
            :is-selector-only="true"
            @select="selectStatus"
          />
        </v-menu>

        <tiptap-vuetify
          placeholder="Add a note to the updated status..."
          :extensions="extensions"
          class="custom-selector hover-card-outline"
          v-model="note"
          @focus="isTiptapFocused = true"
          @blur="isTiptapFocused = false"
          :class="{ 'tiptap-focus': isTiptapFocused }"
        />
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          :disabled="!status"
          @click="updateStatus"
        >
          Update Status
        </v-btn>
        <v-btn text @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import {
    TiptapVuetify,
    Bold,
    Underline,
    BulletList,
    OrderedList,
    ListItem,
    Link,
  } from 'tiptap-vuetify';
  import { garmentStatuses, importantStatuses } from '@/utils/statusUtils';
  import { mapGetters } from 'vuex';
  import { filters } from '@/utils/filters';
  import GarmentStatusList from '@/components/store/status/GarmentStatusList.vue';

  export default {
    components: { TiptapVuetify, GarmentStatusList },
    props: {
      activator: String,
      selectedGarments: Array,
    },
    filters,
    data() {
      return {
        isOpen: false,
        statusMenuOpen: false,
        extensions: [Link, Bold, Underline, ListItem, BulletList, OrderedList],
        note: '',
        status: null,
        statuses: [],
        garmentStatuses,
        importantStatuses,
        isTiptapFocused: false,
      };
    },
    computed: {
      ...mapGetters(['storeStatuses', 'isPOEnabled', 'isAltsEnabled']),
      visibleStatuses() {
        return this.storeStatuses.filter((s) => !s.isDivider);
      },
    },
    methods: {
      open() {
        this.isOpen = true;
        this.status = null;
        this.note = '';
        this.fetchStatuses();
      },
      cancel() {
        this.isOpen = false;
      },
      selectStatus(statusItem) {
        this.status = statusItem;
        this.statusMenuOpen = false;
      },
      // Re-added to fix the Avatar break
      getCreatedBy() {
        const user = this.$auth.user;
        const fullName = `${user['https://api.mtmpro.com/firstName']} ${user['https://api.mtmpro.com/lastName']}`;
        const picture = user.picture;
        return `${picture}|${fullName}`;
      },
      async updateStatus() {
        try {
          if (!this.status) return;

          // RESTORED: Check for special statuses that require the lock prompt
          if (
            this.status.name == 'Production' ||
            this.status.name == 'Submitted' ||
            this.status.name == 'Rush Production'
          ) {
            this.$emit('prompt-multiple', {
              items: this.selectedGarments,
              status: this.status,
              note: this.note,
            });
            this.cancel();
            return;
          }

          const ids = this.selectedGarments.map((g) => g.id);
          await this.$http.put('/garment/update', {
            ids,
            note: this.note,
            status: this.status.name,
            statusId: this.status.id || 0,
            createdBy: this.getCreatedBy(), // Fixed: Now uses picture|fullName
            submittedUser: this.$auth.user.sub,
          });

          this.$root.openSnackbar({
            message: 'Status updated',
            color: 'success',
          });
          this.cancel();
          this.$emit('update-garments', ids);
        } catch (error) {
          this.$root.openSnackbar({
            message: `${error.response?.statusText || 'Error'}`,
            color: 'error',
          });
        }
      },
      async fetchStatuses() {
        const visible = this.visibleStatuses.filter((item) => {
          if (
            this.importantStatuses.find(
              (s) => s.toUpperCase() === item.name.toUpperCase()
            )
          )
            return true;
          return item.isVisible !== false;
        });
        this.statuses = visible;
      },
    },
  };
</script>
<style scoped lang="scss">
  .custom-selector::v-deep {
    border-radius: $border-radius-root;
  }
  .status-chip {
    margin-top: -2px;
  }

  .status-dropdown-trigger {
    cursor: pointer;
  }

  .v-list--dense::v-deep .v-list-item.status-list-item {
    min-height: 30px;
    height: 34px;
  }

  .v-list.v-list--dense .v-list-item.status-list-item::v-deep {
    padding-bottom: 0 !important;
    padding-top: 0 !important;

    .status-list-chip:after {
      content: '';
      width: 100%;
      height: 100%;
      position: absolute;
      top: 0;
      left: 0;
      border-radius: inherit;
    }

    .status-list-chip {
      width: 100%;
    }

    &:first-of-type .status-list-chip,
    &.next-after-divider .status-list-chip {
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;
    }

    &:last-of-type .status-list-chip,
    &.last-before-divider .status-list-chip {
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
    }
  }

  .tiptap-vuetify-editor::v-deep {
    .ProseMirror {
      min-height: 72px;
    }
  }
</style>
