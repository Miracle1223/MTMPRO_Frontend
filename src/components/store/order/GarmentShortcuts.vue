<template>
  <div class="garment-shortcuts-root">
    <div
      v-if="isEditMode"
      class="garment-shortcuts-backdrop"
      aria-hidden="true"
      @click="toggleEditMode"
    />
    <div
      v-if="isEditMode && expandedRect"
      class="garment-shortcuts-placeholder"
      :style="placeholderStyle"
      aria-hidden="true"
    />
    <div
      ref="panelRef"
      class="garment-shortcuts-panel"
      :class="{ 'garment-shortcuts-expanded': isEditMode }"
      :style="expandedStyle"
      @click.self="toggleEditMode"
    >
      <v-card
        outlined
        class="mx-2 mt-2 px-2 garment-shortcuts-card"
        min-height="284"
        :class="{
          'card-disabled': isDisabled,
          'garment-shortcuts-card-expanded': isEditMode,
          'garment-shortcuts-card--saving': isSavingShortcuts,
        }"
      >
        <v-progress-linear
          v-if="isSavingShortcuts"
          indeterminate
          color="primary"
          absolute
          top
        />
        <v-card-subtitle
          class="caps pb-1 garment-shortcuts-header"
          :class="hasShortcuts ? 'pt-3' : 'pt-6'"
        >
          <span class="garment-shortcuts-title">Garments Shortcuts</span>
          <v-btn
            v-if="!isDisabled && hasShortcuts"
            text
            x-small
            class="edit-done-btn"
            :disabled="isSavingShortcuts"
            :loading="isSavingShortcuts"
            @click="toggleEditMode"
          >
            {{ isEditMode ? 'Done' : 'Edit' }}
          </v-btn>
        </v-card-subtitle>
        <v-card-text class="pa-1 garment-shortcuts-body">
          <template v-if="hasShortcuts">
            <div class="garment-shortcuts-list">
              <v-list class="padded py-0 mx-1">
                <draggable
                  :list="draggablePinnedGarments"
                  tag="div"
                  animation="200"
                  v-bind="{ animation: 200, scroll: true }"
                  handle=".handle"
                  force-fallback="true"
                  chosen-class="sortable-chosen"
                  ghost-class="sortable-ghost"
                  drag-class="sortable-drag"
                  @end="onDragEnd"
                >
                  <v-list-item
                    v-for="(item, index) in draggablePinnedGarments"
                    :key="
                      item.id != null
                        ? item.id
                        : item._localId || `shortcut-${index}`
                    "
                    class="garment-shortcut"
                    :class="{ disabled: isAdding }"
                    @click="onShortcutClick(item)"
                  >
                    <v-icon
                      v-if="isEditMode"
                      class="handle move"
                      color="grey"
                      size="20"
                      @click.stop
                    >
                      mdi-drag-vertical
                    </v-icon>

                    <v-list-item-content>
                      <div
                        v-if="!isThisShortcutAdding(item)"
                        class="d-flex flex-column mt-n1"
                      >
                        <div class="caption grey--text">
                          {{ item.manufacturer }}
                        </div>
                        <div class="pinned-garment-type">
                          {{ item.garmentType }}
                        </div>
                        <div
                          v-if="hasTemplateChip(item)"
                          class="shortcut-template-chips mt-1"
                        >
                          <v-chip
                            v-for="(name, i) in getResolvedTemplateNames(item)"
                            :key="`${item.formId}-${i}-${name}`"
                            class="text-capitalize grey--text px-2"
                            color="grey lighten-4"
                            label
                            small
                          >
                            {{ name || '…' }}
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
                    <v-btn
                      v-if="isEditMode"
                      icon
                      small
                      class="ml-1"
                      @click.stop="removeShortcut(item)"
                    >
                      <v-icon size="15" color="error">
                        mdi-trash-can-outline
                      </v-icon>
                    </v-btn>
                  </v-list-item>
                </draggable>
              </v-list>
            </div>
          </template>
          <template v-else>
            <v-card-text
              class="garment-shortcuts-empty-state pt-4 pb-4"
              @click="openAddShortcutModalIfAllowed"
            >
              <div class="empty-state-plus-circle">
                <v-icon color="white" size="70" class="empty-state-plus-icon">
                  mdi-plus
                </v-icon>
              </div>
              <div class="empty-state-label mt-2">
                Create your first shortcut
              </div>
            </v-card-text>
          </template>
        </v-card-text>
        <v-card-actions
          v-if="isEditMode && !isDisabled"
          class="add-shortcut-actions px-2 pb-2 pt-0"
        >
          <v-spacer />
          <v-btn
            small
            color="primary"
            depressed
            class="add-shortcut-btn"
            @click="openAddShortcutModal"
          >
            Add shortcut
          </v-btn>
        </v-card-actions>
      </v-card>
      <AddGarmentShortcutModal
        ref="addGarmentShortcutModal"
        :store-id="storeId"
        :existing-shortcuts="existingShortcuts"
        @add="onAddShortcut"
      />
    </div>
  </div>
</template>

<script>
  import draggable from 'vuedraggable';
  import AddGarmentShortcutModal from '@/components/store/order/AddGarmentShortcutModal.vue';

  export default {
    name: 'GarmentShortcuts',
    components: { draggable, AddGarmentShortcutModal },
    props: {
      storeId: {
        type: [Number, String],
        required: true,
      },
      pinnedGarments: {
        type: Array,
        default: () => [],
      },
      /** The shortcut item currently being added (garment creation in progress). */
      addingShortcut: {
        type: Object,
        default: null,
      },
      isFreeTier: {
        type: Boolean,
        default: false,
      },
      garmentsCount: {
        type: Number,
        default: 0,
      },
      isIos: {
        type: Boolean,
        default: false,
      },
      isMobile: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        isEditMode: false,
        expandedRect: null,
        draggablePinnedGarments: [],
        /** formIds in list when edit mode was opened (for unpin on remove) */
        formIdsWhenEditOpened: null,
        /** Snapshot when edit opened: for comparing so we only call API when something changed */
        snapshotWhenEditOpened: null,
        isSavingShortcuts: false,
        /** Map template id -> name from GET /template/details (for chip labels) */
        templateNameById: {},
        loadingTemplateNames: false,
      };
    },
    computed: {
      expandedStyle() {
        if (!this.isEditMode || !this.expandedRect) return {};
        const { left, width, height } = this.expandedRect;
        return {
          position: 'fixed',
          top: 0,
          left: `${left}px`,
          width: `${width}px`,
          height: `${height}px`,
          zIndex: 100,
        };
      },
      placeholderStyle() {
        if (!this.expandedRect) return {};
        const { width, placeholderHeight } = this.expandedRect;
        return {
          width: `${width}px`,
          minHeight: `${placeholderHeight}px`,
        };
      },
      hasShortcuts() {
        return this.pinnedGarments.length > 0;
      },
      isDisabled() {
        return this.isFreeTier && this.garmentsCount >= 10;
      },
      isAdding() {
        return !!this.addingShortcut;
      },
      showKeyboardHint() {
        return (
          this.$vuetify.breakpoint.mdAndUp && !this.isIos && !this.isMobile
        );
      },
      existingShortcuts() {
        return (this.draggablePinnedGarments || []).map((i) => ({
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
      async toggleEditMode() {
        if (this.isEditMode) {
          if (this.isSavingShortcuts) return;
          if (this.hasShortcutsChanged()) {
            await this.saveShortcutsAndClose();
          } else {
            this.formIdsWhenEditOpened = null;
            this.snapshotWhenEditOpened = null;
            this.isEditMode = false;
            this.expandedRect = null;
          }
          return;
        }
        this.formIdsWhenEditOpened = new Set(
          this.draggablePinnedGarments.map((i) => i.formId)
        );
        this.snapshotWhenEditOpened = this.getShortcutsSnapshot();
        const el = this.$refs.panelRef;
        if (el) {
          const rect = el.getBoundingClientRect();
          this.expandedRect = {
            left: rect.left,
            width: rect.width,
            height: rect.bottom,
            placeholderHeight: rect.height,
          };
        }
        this.isEditMode = true;
      },
      getShortcutsSnapshot() {
        return this.draggablePinnedGarments.map((i) => ({
          id: i.id,
          formId: i.formId,
          templateId: i.templateId,
          templateIdsByGarmentType: Array.isArray(i.templateIdsByGarmentType)
            ? [...i.templateIdsByGarmentType]
            : undefined,
        }));
      },
      hasShortcutsChanged() {
        if (!this.snapshotWhenEditOpened) return true;
        const current = this.getShortcutsSnapshot();
        if (current.length !== this.snapshotWhenEditOpened.length) return true;
        for (let i = 0; i < current.length; i++) {
          const a = current[i];
          const b = this.snapshotWhenEditOpened[i];
          if (a.id !== b.id) return true;
          if (a.formId !== b.formId) return true;
          if (a.templateId !== b.templateId) return true;
          const ta = a.templateIdsByGarmentType || [];
          const tb = b.templateIdsByGarmentType || [];
          if (ta.length !== tb.length) return true;
          if (ta.some((id, j) => id !== tb[j])) return true;
        }
        return false;
      },
      async saveShortcutsAndClose() {
        if (this.isSavingShortcuts) return;
        this.isSavingShortcuts = true;
        const currentIds = this.draggablePinnedGarments
          .map((i) => i.id)
          .filter((id) => id != null);
        const snapshotIds = (this.snapshotWhenEditOpened || [])
          .map((s) => s.id)
          .filter((id) => id != null);
        const toDeleteIds = snapshotIds.filter(
          (id) => !currentIds.includes(id)
        );
        const newItems = this.draggablePinnedGarments.filter((i) => !i.id);
        try {
          const created = [];
          for (const item of newItems) {
            const body = {
              formId: item.formId,
              templateId: item.templateId ?? undefined,
              templateIds: item.templateIdsByGarmentType?.length
                ? item.templateIdsByGarmentType
                : undefined,
            };
            const res = await this.$http.post(
              `/garment-shortcuts/${this.storeId}`,
              body
            );
            created.push(res.data);
          }
          for (const id of toDeleteIds) {
            await this.$http.delete(`/garment-shortcuts/${this.storeId}/${id}`);
          }
          let createdIndex = 0;
          const orderedIds = this.draggablePinnedGarments.map((item) => {
            if (item.id) return item.id;
            return created[createdIndex++].id;
          });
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
        } catch (error) {
          this.$root.openSnackbar({
            message:
              error.response?.data?.message ||
              error.response?.statusText ||
              'Failed to save shortcuts',
            color: 'error',
          });
        } finally {
          this.isSavingShortcuts = false;
          this.formIdsWhenEditOpened = null;
          this.snapshotWhenEditOpened = null;
          this.isEditMode = false;
          this.expandedRect = null;
        }
      },
      hasTemplateChip(item) {
        return (
          (item.templateName && item.templateName.length > 0) ||
          (item.templateNames && item.templateNames.length > 0) ||
          item.templateId != null ||
          (item.templateIdsByGarmentType &&
            item.templateIdsByGarmentType.length > 0)
        );
      },
      getResolvedTemplateNames(item) {
        if (item.templateName && item.templateName.length > 0) {
          return [item.templateName];
        }
        if (item.templateNames && item.templateNames.length > 0) {
          return item.templateNames;
        }
        const names = [];
        if (item.templateId != null) {
          names.push(
            this.templateNameById[item.templateId] != null
              ? this.templateNameById[item.templateId]
              : ''
          );
        }
        if (
          item.templateIdsByGarmentType &&
          item.templateIdsByGarmentType.length
        ) {
          item.templateIdsByGarmentType.forEach((id) => {
            names.push(
              this.templateNameById[id] != null ? this.templateNameById[id] : ''
            );
          });
        }
        return names.length ? names : [];
      },
      getUniqueTemplateIdsFromShortcuts() {
        const ids = new Set();
        this.draggablePinnedGarments.forEach((item) => {
          if (item.templateId != null) ids.add(item.templateId);
          if (item.templateIdsByGarmentType?.length) {
            item.templateIdsByGarmentType.forEach((id) => ids.add(id));
          }
        });
        return [...ids];
      },
      async fetchTemplateNamesIfNeeded() {
        const ids = this.getUniqueTemplateIdsFromShortcuts();
        if (!ids.length || !this.storeId || this.loadingTemplateNames) return;
        const missing = ids.filter((id) => this.templateNameById[id] == null);
        if (!missing.length) return;
        this.loadingTemplateNames = true;
        try {
          const resp = await this.$http.get(
            `/template/details/${this.storeId}`
          );
          const list = Array.isArray(resp.data) ? resp.data : [];
          const map = { ...this.templateNameById };
          list.forEach((t) => {
            if (t && t.id != null && t.name != null) {
              map[t.id] = t.name;
            }
          });
          this.templateNameById = map;
        } catch (_) {
          // Non-blocking: chips will show "…" until next fetch
        } finally {
          this.loadingTemplateNames = false;
        }
      },
      removeShortcut(item) {
        // Prefer reference equality (the clicked row is the exact array element)
        let idx = this.draggablePinnedGarments.indexOf(item);
        if (idx === -1) {
          // Fallback: match by server id or by unique _localId for new items
          idx = this.draggablePinnedGarments.findIndex((i) => {
            if (i.id != null && item.id != null && i.id === item.id)
              return true;
            if (
              i._localId != null &&
              item._localId != null &&
              i._localId === item._localId
            )
              return true;
            return false;
          });
        }
        if (idx === -1) return;
        this.draggablePinnedGarments.splice(idx, 1);
        this.$emit('reorder', [...this.draggablePinnedGarments]);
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
        if (wasEmpty) {
          await this.saveFirstShortcut(item);
        } else {
          this.$emit('reorder', [...this.draggablePinnedGarments]);
        }
      },
      async saveFirstShortcut(item) {
        if (!this.storeId) return;
        this.isSavingShortcuts = true;
        try {
          const body = {
            formId: item.formId,
            templateId: item.templateId ?? undefined,
            templateIds: item.templateIdsByGarmentType?.length
              ? item.templateIdsByGarmentType
              : undefined,
          };
          await this.$http.post(`/garment-shortcuts/${this.storeId}`, body);
          this.$root.openSnackbar({
            message: 'Shortcut created',
            color: 'success',
          });
          this.$emit('shortcut-added');
        } catch (error) {
          this.$root.openSnackbar({
            message:
              error.response?.data?.message ||
              error.response?.statusText ||
              'Failed to create shortcut',
            color: 'error',
          });
          const idx = this.draggablePinnedGarments.indexOf(item);
          if (idx !== -1) {
            this.draggablePinnedGarments.splice(idx, 1);
            this.$emit('reorder', [...this.draggablePinnedGarments]);
          }
        } finally {
          this.isSavingShortcuts = false;
        }
      },
      onDragEnd() {
        this.$emit('reorder', [...this.draggablePinnedGarments]);
      },
      isThisShortcutAdding(item) {
        if (!this.addingShortcut) return false;
        if (this.addingShortcut === item) return true;
        if (
          this.addingShortcut.id != null &&
          item.id != null &&
          this.addingShortcut.id === item.id
        )
          return true;
        if (
          this.addingShortcut._localId != null &&
          item._localId != null &&
          this.addingShortcut._localId === item._localId
        )
          return true;
        return false;
      },
      onShortcutClick(item) {
        if (!this.isAdding && !this.isDisabled) {
          this.$emit('add-pinned-garment', item);
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .garment-shortcuts-root {
    position: relative;
  }

  .garment-shortcuts-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 99;
    background: rgba(0, 0, 0, 0.35);
  }

  .garment-shortcuts-placeholder {
    flex-shrink: 0;
    pointer-events: none;
  }

  .garment-shortcuts-panel {
    display: flex;
    flex-direction: column;
  }

  .garment-shortcuts-expanded {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .garment-shortcuts-expanded .garment-shortcuts-card {
    margin: 0;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  .garment-shortcuts-card-expanded {
    min-height: 0 !important;
  }

  .garment-shortcuts-card--saving {
    position: relative;
  }

  .garment-shortcuts-card-expanded .garment-shortcuts-body {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .garment-shortcuts-card-expanded .garment-shortcuts-list {
    max-height: none;
    flex: 1;
    min-height: 0;
  }

  .garment-shortcuts-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .garment-shortcuts-title {
    flex: 1;
    text-align: center;
  }

  .edit-done-btn {
    flex-shrink: 0;
  }

  .add-shortcut-actions {
    flex-shrink: 0;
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

    .empty-state-plus-icon {
      opacity: 1;
    }

    .empty-state-label {
      font-size: 0.875rem;
      color: rgba(0, 0, 0, 0.6);
      text-align: center;
      text-transform: none;
    }
  }

  .card-disabled {
    opacity: 0.5;
    pointer-events: none;
  }

  .garment-shortcuts-list {
    max-height: 240px;
    overflow-y: auto;
    overflow-x: hidden;
  }

  .garment-shortcut {
    min-height: 56px;

    &.disabled {
      cursor: initial;
    }
  }

  .shortcut-template-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .handle {
    &:after {
      opacity: 0 !important;
      position: relative;
    }
  }

  .handle.move:hover,
  .handle.move.v-icon:hover,
  .v-icon.handle.move:hover {
    cursor: ns-resize !important;
  }

  .sortable-chosen {
    opacity: 1 !important;
    background-color: #fff !important;
    border-radius: 4px;
    z-index: 999;
    outline: 1px solid var(--v-primary-base);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }

  .sortable-ghost {
    outline: 1px solid var(--v-primary-base);
  }
</style>
