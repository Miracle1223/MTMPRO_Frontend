<template>
  <v-dialog v-model="isOpen" :activator="activator" max-width="600">
    <v-card class="pa-1">
      <v-card-title class="pb-0">Update Status</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-2">
          {{ selectedGarments.length }} garments are selected
        </div>
        <v-row>
          <v-col cols="12" md="5">
            <v-menu
              v-model="statusMenuOpen"
              :close-on-content-click="false"
              offset-y
              max-width="400"
            >
              <template v-slot:activator="{ on, attrs }">
                <div v-bind="attrs" v-on="on" class="status-dropdown-trigger">
                  <v-card outlined class="pa-2 pointer">
                    <v-chip
                      v-if="status"
                      small
                      label
                      dark
                      :color="status.color"
                      class="status-chip"
                    >
                      {{ status.name }}
                    </v-chip>
                    <span v-else class="text--secondary">
                      Select status to change
                    </span>
                  </v-card>
                </div>
              </template>

              <v-card>
                <v-list dense class="py-0 status-dropdown-list">
                  <template v-for="(item, i) in visibleStatuses">
                    <v-list-item
                      :key="`status-${i}`"
                      @click="selectStatus(item)"
                      class="px-3 py-0 status-list-item"
                      dark
                      :color="item.color"
                      :class="[
                        hasDividerAfter(i) ? 'mb-3 last-before-divider' : '',
                        hasDividerBefore(i) ? 'next-after-divider' : '',
                      ]"
                    >
                      <v-list-item-content>
                        <v-chip label dark :color="item.color" class="pointer">
                          {{
                            (item.name || '').toLowerCase() === 'new'
                              ? 'New'
                              : item.name | status
                          }}
                        </v-chip>
                      </v-list-item-content>
                    </v-list-item>
                  </template>
                </v-list>
              </v-card>
            </v-menu>
          </v-col>
          <v-col cols="12" md="7">
            <v-card outlined class="hover-card-border">
              <tiptap-vuetify
                data-private
                placeholder="Add a note to the updated status..."
                @focus="isFocused = true"
                @blur="isFocused = false"
                :extensions="extensions"
                :class="{ 'tiptap-focus': isFocused }"
                class=""
                v-model="note"
              />
            </v-card>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="updateStatus">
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

  export default {
    components: {
      TiptapVuetify,
    },
    props: {
      activator: String,
      selectedGarments: Array,
    },
    filters,
    data() {
      return {
        isOpen: false,
        isFocused: false,
        statusMenuOpen: false,
        extensions: [Link, Bold, Underline, ListItem, BulletList, OrderedList],
        note: '',
        status: '',
        garmentStatuses,
        importantStatuses,
        statuses: [],
      };
    },
    computed: {
      ...mapGetters([
        'storeId',
        'isAltsEnabled',
        'isPOEnabled',
        'storeStatuses',
      ]),
      selectedStatusObj() {
        return this.statuses.find(
          (s) => s.name.toUpperCase() === (this.status || '').toUpperCase()
        );
      },
      sortedStatuses() {
        // Sort by displayOrder (dividers included)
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
    },
    created() {
      this.importantStatuses = this.importantStatuses.filter((status) => {
        if (status == 'Fabric Ordered' && !this.isPOEnabled) {
          return false;
        }
        if (status == 'Alterations' && !this.isAltsEnabled) {
          return false;
        }
        return true;
      });
    },
    methods: {
      open() {
        this.isOpen = true;
        this.statuses = [];
        this.status = '';
        this.note = '';
        this.statusMenuOpen = false;
        this.fetchStatuses();
      },
      cancel() {
        this.isOpen = false;
      },
      clearStatus() {
        this.status = '';
      },
      selectStatus(statusItem) {
        this.status = statusItem;
        this.statusMenuOpen = false;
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
      async updateStatus() {
        try {
          if (!this.status) {
            const obj = {
              message: 'Please select a status.',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
            return;
          }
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

          const ids = this.selectedGarments.map((garment) => garment.id);

          await this.$http.put('/garment/update', {
            ids,
            note: this.note,
            status: this.status.name,
            statusId: this.status.id || 0,
            createdBy: this.$auth.user.picture,
            submittedUser: this.$auth.user.sub,
          });

          const obj = {
            message: 'Status updated',
            color: 'success',
          };
          this.$root.openSnackbar(obj);

          this.cancel();
          this.$emit('update-garments', ids);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async fetchStatuses() {
        try {
          // Use storeStatuses from Vuex which already includes dividers and visibility settings
          const visible = this.visibleStatuses.filter((item) => {
            if (
              this.importantStatuses.find(
                (status) => status.toUpperCase() == item.name.toUpperCase()
              )
            ) {
              return true;
            }

            if (item.isVisible === false) {
              return false;
            }

            return true;
          });

          this.statuses = visible;
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>
<style scoped lang="scss">
  .status-chip {
    margin-top: -2px;
  }

  .status-dropdown-trigger {
    cursor: pointer;
  }

  .status-dropdown-list {
    max-height: 400px;
    overflow-y: auto;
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
    .v-card {
      box-shadow: none;
    }

    .ProseMirror {
      min-height: 120px;
      margin-top: 10px !important;
    }
  }
</style>
