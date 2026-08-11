<template>
  <div class="garment-shortcuts-root">
    <v-card
      outlined
      class="mx-2 px-2 garment-shortcuts-card"
      height="278"
      :class="{ 'card-disabled': isDisabled }"
    >
      <v-card-subtitle
        class="caps pb-1 garment-shortcuts-header"
        :class="hasShortcuts ? 'pt-2' : 'pt-6'"
      >
        <span class="garment-shortcuts-title">Garment Shortcuts</span>
        <v-btn
          v-if="!isDisabled && hasShortcuts"
          small
          icon
          class="edit-done-btn"
          @click="toggleEditMode"
        >
          <v-icon size="17" color="grey lighten-1">mdi-pencil</v-icon>
        </v-btn>
      </v-card-subtitle>

      <v-card-text class="pa-1 garment-shortcuts-body">
        <template v-if="hasShortcuts">
          <div class="garment-shortcuts-list custom-scroll">
            <v-list class="padded py-0 mx-1">
              <v-list-item
                v-for="(item, index) in draggablePinnedGarments"
                :key="getShortcutKey(item, index)"
                class="garment-shortcut"
                :class="{ disabled: isAdding }"
                @click="onShortcutClick(item)"
                :style="
                  hasTemplateChip(item)
                    ? 'min-height: 75px;'
                    : 'min-height: 48px;'
                "
                :id="`shortcut-${index}`"
              >
                <v-list-item-content>
                  <div
                    v-if="!isThisShortcutAdding(item)"
                    class="d-flex flex-column mt-n1"
                  >
                    <div class="caption grey--text">
                      {{ item.manufacturer }}
                    </div>
                    <div class="pinned-garment-type font-weight-medium">
                      {{ item.garmentType }}
                    </div>

                    <div
                      v-if="hasTemplateChip(item)"
                      class="shortcut-template-chips mt-1"
                    >
                      <v-chip
                        v-for="(name, i) in getResolvedTemplateNames(item)"
                        :key="`${item.formId}-${i}-${name}`"
                        class="text-capitalize px-2 template-chip"
                        label
                        small
                      >
                        <v-icon size="16" class="mr-1" color="grey darken-1">
                          mdi-palette-swatch-outline
                        </v-icon>
                        <span class="grey--text text--darken-1">
                          {{ name || '…' }}
                        </span>
                      </v-chip>
                    </div>
                  </div>
                  <v-progress-circular
                    v-else
                    size="20"
                    color="grey lighten-1"
                    width="2"
                    indeterminate
                  />
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </div>
        </template>

        <template v-else>
          <v-card-text class="pt-4 pb-4 mt-6 d-flex align-center flex-column">
            <div class="explainer mb-4 text-center">
              Quick access to your most frequently used garments, with style
              templates automatically applied.
            </div>
            <v-btn @click="openAddShortcutModalIfAllowed" depressed>
              <v-icon size="17" left color="blue darken-2">
                mdi-plus-circle
              </v-icon>
              <span class="blue--text text--darken-3">
                Add Your First Shortcut
              </span>
            </v-btn>
          </v-card-text>
        </template>
      </v-card-text>
    </v-card>

    <v-dialog v-model="isEditMode" persistent scrollable max-width="500">
      <v-card>
        <v-card-title class="d-flex justify-space-between align-center pb-2">
          <span>Edit Shortcuts</span>
          <v-btn
            small
            color="primary"
            :loading="isSavingShortcuts"
            @click="toggleEditMode"
          >
            Done
          </v-btn>
        </v-card-title>

        <v-divider />

        <v-card-text class="pa-2 garment-shortcuts-list-modal">
          <v-list class="padded py-0 mx-1">
            <draggable
              v-model="draggablePinnedGarments"
              tag="div"
              animation="200"
              handle=".handle"
              force-fallback="true"
              ghost-class="sortable-ghost"
              drag-class="sortable-drag"
              @end="onDragEnd"
            >
              <v-list-item
                v-for="(item, index) in draggablePinnedGarments"
                :key="getShortcutKey(item, index)"
                class="garment-shortcut edit-item"
              >
                <v-icon class="handle move mr-3" color="grey" size="20">
                  mdi-drag-vertical
                </v-icon>

                <v-list-item-content>
                  <div class="d-flex flex-column mt-n1">
                    <div class="caption grey--text">
                      {{ item.manufacturer }}
                    </div>
                    <div class="pinned-garment-type font-weight-medium">
                      {{ item.garmentType }}
                    </div>

                    <div
                      v-if="hasTemplateChip(item)"
                      class="shortcut-template-chips"
                    >
                      <v-chip
                        v-for="(name, i) in getResolvedTemplateNames(item)"
                        :key="`${item.formId}-${i}-${name}`"
                        class="text-capitalize px-2 template-chip"
                        label
                        small
                      >
                        <v-icon size="16" class="mr-1" color="grey darken-1">
                          mdi-palette-swatch-outline
                        </v-icon>
                        <span class="grey--text text--darken-1">
                          {{ name || '…' }}
                        </span>
                      </v-chip>
                    </div>
                  </div>
                </v-list-item-content>

                <v-btn
                  icon
                  small
                  class="ml-1"
                  :disabled="isSavingShortcuts"
                  @click.stop="removeShortcut(item)"
                >
                  <v-icon size="15" color="error">mdi-trash-can-outline</v-icon>
                </v-btn>
              </v-list-item>
            </draggable>
          </v-list>
        </v-card-text>

        <v-divider />

        <v-card-actions class="px-4 py-3">
          <v-btn
            :disabled="isSavingShortcuts"
            class="add-shortcut-btn"
            @click="openAddShortcutModal"
          >
            <v-icon left size="17">mdi-plus</v-icon>
            Add Shortcut
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <AddGarmentShortcutModal
      ref="addGarmentShortcutModal"
      :store-id="storeId"
      :existing-shortcuts="existingShortcuts"
      @add="onAddShortcut"
    />
  </div>
</template>

<script>
  import draggable from 'vuedraggable';
  import AddGarmentShortcutModal from '@/components/store/order/AddGarmentShortcutModal.vue';

  export default {
    name: 'GarmentShortcuts',
    components: { draggable, AddGarmentShortcutModal },
    props: {
      storeId: { type: [Number, String], required: true },
      pinnedGarments: { type: Array, default: () => [] },
      addingShortcut: { type: Object, default: null },
      isFreeTier: { type: Boolean, default: false },
      garmentsCount: { type: Number, default: 0 },
      isIos: { type: Boolean, default: false },
      isMobile: { type: Boolean, default: false },
    },
    data() {
      return {
        isEditMode: false,
        draggablePinnedGarments: [],
        snapshotWhenEditOpened: null,
        isSavingShortcuts: false,
        templateNameById: {},
        loadingTemplateNames: false,
      };
    },
    computed: {
      hasShortcuts() {
        return this.pinnedGarments.length > 0;
      },
      isDisabled() {
        return this.isFreeTier && this.garmentsCount >= 10;
      },
      isAdding() {
        return !!this.addingShortcut;
      },
      existingShortcuts() {
        return this.draggablePinnedGarments.map((i) => ({
          formId: i.formId,
          templateId: i.templateId,
          templateIdsByGarmentType: Array.isArray(i.templateIdsByGarmentType)
            ? [...i.templateIdsByGarmentType]
            : undefined,
        }));
      },
    },
    watch: {
      pinnedGarments: {
        handler(val) {
          this.draggablePinnedGarments = (val || []).map((item) => ({
            ...item,
          }));
          this.fetchTemplateNamesIfNeeded();
        },
        immediate: true,
      },
    },
    methods: {
      getShortcutKey(item, index) {
        return item.id ?? item._localId ?? `shortcut-${index}`;
      },
      isSameShortcut(a, b) {
        if (!a || !b) return false;
        if (a.id != null && b.id != null) return a.id === b.id;
        if (a._localId != null && b._localId != null)
          return a._localId === b._localId;
        return false;
      },
      async toggleEditMode() {
        if (this.isEditMode) {
          if (this.isSavingShortcuts) return;
          if (this.hasShortcutsChanged()) await this.saveShortcutsAndClose();
          else this.isEditMode = false;
          return;
        }
        this.snapshotWhenEditOpened = this.getShortcutsSnapshot();
        this.isEditMode = true;
      },
      getShortcutsSnapshot() {
        return JSON.parse(JSON.stringify(this.draggablePinnedGarments));
      },
      hasShortcutsChanged() {
        if (!this.snapshotWhenEditOpened) return true;
        return (
          JSON.stringify(this.getShortcutsSnapshot()) !==
          JSON.stringify(this.snapshotWhenEditOpened)
        );
      },
      async saveShortcutsAndClose() {
        this.isSavingShortcuts = true;
        try {
          const currentIds = this.draggablePinnedGarments
            .map((i) => i.id)
            .filter(Boolean);
          const snapshotIds = this.snapshotWhenEditOpened
            .map((s) => s.id)
            .filter(Boolean);
          const toDeleteIds = snapshotIds.filter(
            (id) => !currentIds.includes(id)
          );
          const newItems = this.draggablePinnedGarments.filter((i) => !i.id);

          const created = [];
          for (const item of newItems) {
            const res = await this.$http.post(
              `/garment-shortcuts/${this.storeId}`,
              {
                formId: item.formId,
                templateId: item.templateId ?? undefined,
                templateIds: item.templateIdsByGarmentType?.length
                  ? item.templateIdsByGarmentType
                  : undefined,
              }
            );
            created.push(res.data);
          }

          await Promise.all(
            toDeleteIds.map((id) =>
              this.$http.delete(`/garment-shortcuts/${this.storeId}/${id}`)
            )
          );

          let createdIndex = 0;
          const orderedIds = this.draggablePinnedGarments.map(
            (item) => item.id ?? created[createdIndex++].id
          );

          if (orderedIds.length > 0) {
            await this.$http.put(`/garment-shortcuts/${this.storeId}/reorder`, {
              shortcutIds: orderedIds,
            });
          }

          this.$root.openSnackbar({
            message: 'Shortcuts saved',
            color: 'success',
          });
          this.$emit('shortcut-added');
          this.isEditMode = false;
        } catch (error) {
          this.$root.openSnackbar({
            message:
              error.response?.data?.message || 'Failed to save shortcuts',
            color: 'error',
          });
        } finally {
          this.isSavingShortcuts = false;
        }
      },
      hasTemplateChip(item) {
        return !!(
          item.templateName?.length ||
          item.templateNames?.length ||
          item.templateId != null ||
          item.templateIdsByGarmentType?.length
        );
      },
      getResolvedTemplateNames(item) {
        if (item.templateName) return [item.templateName];
        if (item.templateNames?.length) return item.templateNames;
        const ids = [
          item.templateId,
          ...(item.templateIdsByGarmentType || []),
        ].filter((id) => id != null);
        return ids.map((id) => this.templateNameById[id] ?? '');
      },
      async fetchTemplateNamesIfNeeded() {
        const ids = [
          ...new Set(
            this.draggablePinnedGarments.flatMap((i) => [
              i.templateId,
              ...(i.templateIdsByGarmentType || []),
            ])
          ),
        ].filter((id) => id != null);
        if (!ids.length || this.loadingTemplateNames) return;
        const missing = ids.filter((id) => this.templateNameById[id] == null);
        if (!missing.length) return;
        this.loadingTemplateNames = true;
        try {
          const resp = await this.$http.get(
            `/template/details/${this.storeId}`
          );
          const map = { ...this.templateNameById };
          (resp.data || []).forEach((t) => {
            if (t?.id != null) map[t.id] = t.name;
          });
          this.templateNameById = map;
        } catch (e) {
          /* ignore */
        } finally {
          this.loadingTemplateNames = false;
        }
      },
      async removeShortcut(item) {
        const idx = this.draggablePinnedGarments.findIndex((i) =>
          this.isSameShortcut(i, item)
        );
        if (idx === -1) return;

        const hasServerId = item.id != null;
        if (hasServerId) {
          this.isSavingShortcuts = true;
          try {
            await this.$http.delete(
              `/garment-shortcuts/${this.storeId}/${item.id}`
            );
            this.$root.openSnackbar({
              message: 'Shortcut deleted successfully',
              color: 'success',
            });
            this.draggablePinnedGarments.splice(idx, 1);
            this.removeFromSnapshot(item);
            // this.$emit('shortcut-added');
          } catch (error) {
            this.$root.openSnackbar({
              message:
                error.response?.data?.message || 'Failed to delete shortcut',
              color: 'error',
            });
          } finally {
            this.isSavingShortcuts = false;
          }
        } else {
          this.draggablePinnedGarments.splice(idx, 1);
          this.$emit('reorder', [...this.draggablePinnedGarments]);
        }
      },
      removeFromSnapshot(item) {
        if (!this.snapshotWhenEditOpened) return;
        const idx = this.snapshotWhenEditOpened.findIndex((s) =>
          this.isSameShortcut(s, item)
        );
        if (idx !== -1) this.snapshotWhenEditOpened.splice(idx, 1);
      },
      openAddShortcutModal() {
        this.$refs.addGarmentShortcutModal?.open();
      },
      openAddShortcutModalIfAllowed() {
        if (!this.isDisabled) this.openAddShortcutModal();
      },
      async onAddShortcut(item) {
        const wasEmpty = this.draggablePinnedGarments.length === 0;
        this.draggablePinnedGarments.push(item);
        if (wasEmpty) await this.saveFirstShortcut(item);
        else this.$emit('reorder', [...this.draggablePinnedGarments]);
      },
      async saveFirstShortcut(item) {
        this.isSavingShortcuts = true;
        try {
          await this.$http.post(`/garment-shortcuts/${this.storeId}`, {
            formId: item.formId,
            templateId: item.templateId ?? undefined,
            templateIds: item.templateIdsByGarmentType?.length
              ? item.templateIdsByGarmentType
              : undefined,
          });
          this.$root.openSnackbar({
            message: 'Shortcut created',
            color: 'success',
          });
          this.$emit('shortcut-added');
        } catch (error) {
          this.$root.openSnackbar({
            message: 'Failed to create shortcut',
            color: 'error',
          });
          this.removeShortcut(item);
        } finally {
          this.isSavingShortcuts = false;
        }
      },
      onDragEnd() {
        this.$emit('reorder', [...this.draggablePinnedGarments]);
      },
      isThisShortcutAdding(item) {
        return this.isSameShortcut(this.addingShortcut, item);
      },
      onShortcutClick(item) {
        if (this.isEditMode || this.isAdding || this.isDisabled) return;
        this.$emit('add-pinned-garment', item);
      },
    },
  };
</script>

<style scoped lang="scss">
  .pinned-garment-type {
    color: rgba(0, 0, 0, 0.68) !important;
  }
  .garment-shortcuts-root {
    position: relative;
    .garment-shortcuts-card {
      margin: 10px 0;
    }
  }
  .garment-shortcuts-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .garment-shortcuts-title {
    flex: 1;
    text-align: center;
  }
  .edit-done-btn {
    position: absolute;
    right: 8px;
    top: 8px;
  }

  .garment-shortcuts-empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    min-height: 120px;
    transition: opacity 0.15s ease;
    &:hover {
      opacity: 0.85;
    }
    .empty-state-plus-circle {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background-color: cadetblue;
    }
    .empty-state-label {
      font-size: 0.875rem;
      color: rgba(0, 0, 0, 0.6);
    }
  }

  .card-disabled {
    opacity: 0.5;
    pointer-events: none;
  }
  .garment-shortcuts-list {
    max-height: 240px;
    overflow-y: auto;
  }
  .garment-shortcuts-list-modal {
    max-height: 400px;
    overflow-y: auto;
  }

  .garment-shortcut::v-deep {
    .v-list-item__content {
      padding: 8px 0;
    }
    // min-height: 56px;
    &.disabled {
      cursor: default;
    }
    &.edit-item {
      cursor: default !important;
      user-select: none;
    }
  }

  .shortcut-template-chips {
    padding-top: 6px;
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    * {
      cursor: pointer;
    }
  }
  .template-chip::v-deep {
    background: rgba(0, 0, 0, 0.03) !important;
    &::before {
      opacity: 0 !important;
    }
  }
  /* Drag handle: force ns-resize arrow for hover and active drag */
  .handle.move,
  .handle.move.v-icon {
    cursor: ns-resize !important;
  }

  /* Original Ghost style restored */
  .sortable-ghost {
    outline: 1.5px solid var(--v-primary-base);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    background-color: white;
    z-index: 1;
  }
  .sortable-drag {
    display: none !important;
  }
  .custom-scroll::-webkit-scrollbar,
  .custom-scroll > .v-navigation-drawer__content::-webkit-scrollbar,
  .custom-scroll > .v-data-table__wrapper::-webkit-scrollbar {
    width: 16px;
  }
</style>
