<template>
  <div class="garment-shortcuts-root">
    <v-card
      outlined
      class="garment-shortcuts-card"
      :class="{ 'card-disabled': isDisabled }"
    >
      <v-card-subtitle
        class="caps d-flex align-center garment-shortcuts-header"
      >
        <span>Garment Shortcuts</span>
        <v-spacer />
        <!-- Same button in both states: editing happens in place, so this
             swaps label rather than opening anything. -->
        <v-btn
          v-if="!isDisabled && hasShortcuts"
          :text="!isEditMode"
          :depressed="isEditMode"
          small
          class="manage-btn"
          :loading="isSavingShortcuts"
          @click="toggleEditMode"
        >
          {{ isEditMode ? 'Done' : 'Manage' }}
        </v-btn>
      </v-card-subtitle>

      <v-card-text class="pt-0 garment-shortcuts-body">
        <template v-if="hasShortcuts">
          <!-- The grid itself is the drag container, so tiles reorder in place
               rather than in a separate list. Dragging is off outside edit
               mode, where the tiles are add-to-order buttons instead. -->
          <draggable
            v-model="draggablePinnedGarments"
            tag="div"
            class="shortcut-tiles"
            ref="tiles"
            animation="200"
            filter=".shortcut-tile__remove"
            :prevent-on-filter="false"
            :disabled="!isEditMode"
            force-fallback="true"
            ghost-class="sortable-ghost"
            drag-class="sortable-drag"
            @end="onDragEnd"
          >
            <!-- Every shortcut is rendered, always: vuedraggable maps rendered
                 children onto the array it is bound to by index, so handing it
                 a slice makes those two disagree. Collapsing is done by hiding
                 the overflow instead. -->
            <v-card
              v-for="(item, index) in draggablePinnedGarments"
              :key="getShortcutKey(item, index)"
              outlined
              class="shortcut-tile"
              :class="{
                disabled: isAdding,
                'shortcut-tile--loading': isThisShortcutAdding(item),
                'shortcut-tile--editing': isEditMode,
                'shortcut-tile--collapsed': isTileCollapsed(index),
              }"
              :id="`shortcut-${index}`"
              :ripple="!isEditMode"
              @click="onShortcutClick(item)"
            >
              <!-- Drag placeholder. Hidden until this tile becomes the
                   sortable ghost, then it fills the tile with the same hatch
                   the garment rows use. Pattern comes from the global
                   .ghost-bg in style.scss. -->
              <div class="ghost-bg"></div>
              <!-- Only while editing: the whole tile is the drag target, so
                   the grip is an affordance rather than the handle, and the
                   bin removes the shortcut. -->
              <template v-if="isEditMode">
                <v-icon
                  class="shortcut-tile__handle mt-1"
                  size="20"
                  title="Drag to reorder"
                >
                  mdi-drag
                </v-icon>
                <v-btn
                  icon
                  small
                  class="shortcut-tile__remove"
                  :disabled="isSavingShortcuts"
                  @click.stop="removeShortcut(item)"
                >
                  <v-icon size="15" color="error">mdi-trash-can-outline</v-icon>
                </v-btn>
              </template>
              <!-- Content stays in the DOM while adding, just hidden, so the
                   tile keeps its own height instead of collapsing to the
                   spinner. The spinner is overlaid and centred on it. -->
              <div class="shortcut-tile__content">
                <div class="caption grey--text text-truncate">
                  {{ item.manufacturer }}
                </div>
                <div
                  class="pinned-garment-type font-weight-medium text-truncate"
                >
                  {{ item.garmentType }}
                </div>

                <!-- One line per saved template. The API returns template ids
                     only, with no piece names, so these are deliberately
                     unlabelled - see getResolvedTemplateNames. Always rendered:
                     a shortcut with no template says so rather than leaving the
                     tile looking unfinished. -->
                <div class="shortcut-templates">
                  <template v-if="hasTemplateChip(item)">
                    <applied-template-line
                      v-for="(name, i) in getResolvedTemplateNames(item)"
                      :key="`${item.formId}-${i}`"
                      :name="name || '…'"
                    />
                  </template>
                  <applied-template-line v-else empty />
                </div>
              </div>
              <v-progress-circular
                v-if="isThisShortcutAdding(item)"
                class="shortcut-tile__spinner"
                size="20"
                color="grey lighten-1"
                width="2"
                indeterminate
              />
            </v-card>
          </draggable>
          <!-- Editing shows every shortcut, so the add button belongs with
               them rather than behind a "show all". -->
          <v-btn
            v-if="isEditMode"
            outlined
            class="mt-3 add-shortcut-btn"
            :disabled="isSavingShortcuts"
            @click="openAddShortcutModal"
          >
            <v-icon size="16" left>mdi-card-plus-outline</v-icon>
            Add Shortcut
          </v-btn>
          <!-- Two rows is the cap; the rest is one click away. Ten shortcuts
               render five rows otherwise, which is most of a screen. Hidden
               while editing, where the full list is already shown. -->
          <v-btn
            v-else-if="hiddenShortcutCount || isExpanded"
            text
            small
            class="mt-2 show-all-btn"
            @click="isExpanded = !isExpanded"
          >
            <v-icon size="16" left>
              {{ isExpanded ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
            </v-icon>
            {{
              isExpanded
                ? 'Show fewer'
                : `Show all (${draggablePinnedGarments.length})`
            }}
          </v-btn>
        </template>

        <template v-else>
          <div class="shortcut-empty">
            <!-- Static placeholders, not skeletons: this is an empty state,
                 and a shimmer would read as still loading. -->
            <div class="shortcut-ghosts">
              <div v-for="g in 2" :key="`ghost-${g}`" class="shortcut-ghost">
                <div class="shortcut-ghost__bar shortcut-ghost__bar--mfr"></div>
                <div
                  class="shortcut-ghost__bar shortcut-ghost__bar--name"
                ></div>
                <div class="shortcut-ghost__rule"></div>
                <div
                  v-for="t in g"
                  :key="`ghost-${g}-${t}`"
                  class="shortcut-ghost__template"
                >
                  <v-icon size="13">mdi-palette-swatch-outline</v-icon>
                  <div class="shortcut-ghost__bar"></div>
                </div>
              </div>
            </div>
            <div class="shortcut-empty__copy">
              <div class="shortcut-empty__title">
                Save a garment you write often
              </div>
              <div class="explainer">
                A shortcut remembers the manufacturer, garment type and style
                template. One click adds it to an order, and every piece of a
                suit (jacket, vest, trousers) arrives with its own unique
                template applied.
              </div>
              <!-- Sits with the pitch rather than under the box: it answers the
                   two things a first-time reader hesitates over, so it has to
                   be read before the button, not after. -->
              <div class="shortcut-note">
                <v-icon size="14" class="mr-2">mdi-information-outline</v-icon>
                <span>
                  Only you can see your shortcuts. Editing one never changes a
                  garment already on an order.
                </span>
              </div>
            </div>
            <v-btn depressed @click="openAddShortcutModalIfAllowed">
              <v-icon size="16" left>mdi-card-plus-outline</v-icon>
              Add Your First Shortcut
            </v-btn>
          </div>
        </template>
      </v-card-text>
    </v-card>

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
  import AppliedTemplateLine from '@/components/utility/AppliedTemplateLine';

  export default {
    name: 'GarmentShortcuts',
    components: { draggable, AddGarmentShortcutModal, AppliedTemplateLine },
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
        isExpanded: false,
        // Starting guess only; measureTileColumns replaces it once the grid
        // has been laid out.
        tileColumns: 2,
        tilesObserver: null,
        /** Last observed grid width, so height-only changes are ignored. */
        lastTilesWidth: null,
      };
    },
    computed: {
      // The working copy, not the prop: the grid renders from
      // draggablePinnedGarments, and deleting the last shortcut only empties
      // that (the parent is deliberately not refetched mid-edit, so the prop
      // stays stale). Reading the prop here left the card on the tile branch
      // with nothing in it instead of falling back to the empty state.
      hasShortcuts() {
        return this.draggablePinnedGarments.length > 0;
      },
      isDisabled() {
        return this.isFreeTier && this.garmentsCount >= 10;
      },
      isAdding() {
        return !!this.addingShortcut;
      },
      // The grid is auto-fill, so a row holds a different number of tiles at
      // different widths. Two rows is therefore a moving target, read off the
      // grid rather than hardcoded.
      collapsedLimit() {
        return this.tileColumns * 2;
      },
      hiddenShortcutCount() {
        return Math.max(
          0,
          this.draggablePinnedGarments.length - this.collapsedLimit
        );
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
          this.$nextTick(this.watchTileColumns);
        },
        immediate: true,
      },
    },
    beforeDestroy() {
      if (this.tilesObserver) this.tilesObserver.disconnect();
    },
    methods: {
      // The band's width changes with the viewport AND with the nav rail being
      // pinned, and only the first of those fires a window resize - hence an
      // observer on the grid itself.
      /**
       * The grid is a draggable component now, so this ref is a component
       * instance rather than a node. ResizeObserver and getComputedStyle both
       * need the element itself and throw on anything else.
       */
      tilesEl() {
        const ref = this.$refs.tiles;
        if (!ref) return null;
        return ref.$el || ref;
      },
      watchTileColumns() {
        const el = this.tilesEl();
        if (!el || typeof ResizeObserver === 'undefined') {
          this.measureTileColumns();
          return;
        }
        if (this.tilesObserver) this.tilesObserver.disconnect();
        /**
         * Width only. An auto-fill track count depends on width alone, and
         * re-measuring on height closes a loop that locks the renderer:
         * collapsing hides tiles, the page gets shorter, the window scrollbar
         * disappears, the grid gets wider, the column count changes, the
         * collapse recomputes, and around again.
         */
        this.tilesObserver = new ResizeObserver((entries) => {
          const width = Math.round(entries[0].contentRect.width);
          if (width === this.lastTilesWidth) return;
          this.lastTilesWidth = width;
          this.measureTileColumns();
        });
        this.tilesObserver.observe(el);
        this.lastTilesWidth = Math.round(el.getBoundingClientRect().width);
        this.measureTileColumns();
      },
      measureTileColumns() {
        const el = this.tilesEl();
        if (!el) return;
        const cols = window
          .getComputedStyle(el)
          .gridTemplateColumns.split(' ')
          .filter(Boolean).length;
        if (cols > 0) this.tileColumns = cols;
      },
      /**
       * Two rows is the cap outside edit mode. Hidden rather than sliced out so
       * the rendered tiles keep a 1:1 mapping with the array vuedraggable is
       * bound to. Editing always shows everything.
       */
      isTileCollapsed(index) {
        if (this.isEditMode || this.isExpanded) return false;
        return index >= this.collapsedLimit;
      },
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
            this.exitEditModeIfEmpty();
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
          this.exitEditModeIfEmpty();
          this.$emit('reorder', [...this.draggablePinnedGarments]);
        }
      },
      /* The empty state replaces the tile grid and carries no Done button, so
         edit mode has to end with the last shortcut. Otherwise it stays on
         unseen and the next shortcut added arrives with handles showing. */
      exitEditModeIfEmpty() {
        if (this.draggablePinnedGarments.length) return;
        this.isEditMode = false;
        this.snapshotWhenEditOpened = null;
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
    /* Body leading is 1.6, which on 0.842rem text is a 25.6px line box - far
       looser than these stacked lines need. 1.2rem matches what .caption
       already uses on the manufacturer line above it. */
    line-height: 1.2rem;
  }
  .garment-shortcuts-root {
    position: relative;
  }
  /* Radius and 20px inset match the Customer Photos card below it, so the two
     read as siblings rather than one being a variant of the other. */
  .garment-shortcuts-card {
    border-radius: 12px;
  }
  .garment-shortcuts-header {
    padding: 20px 20px 12px;
  }
  .garment-shortcuts-body {
    padding: 0 20px 20px;
  }
  .manage-btn,
  .show-all-btn {
    color: var(--v-anchor-base);
    text-transform: none;
    letter-spacing: normal;
  }
  .show-all-btn {
    margin-left: -8px;
  }

  /* auto-fill rather than flex: columns divide the row exactly, so there is no
     trailing gap, and the count follows the band's width on its own - two here,
     three once it clears ~752px - without a breakpoint. 244px is the floor that
     keeps the longest template names off the ellipsis. A lone tile on the last
     row stays one column wide instead of stretching across it. */
  .shortcut-tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    align-items: stretch;
    gap: 10px;
  }
  .shortcut-tile {
    position: relative;
    min-width: 0;
    padding: 12px 14px;
    cursor: pointer;
    /* Vuetify's clickable-card overlay (:before, shown on focus and press)
       ships without a radius, so on these 12px cards the grey pokes square
       past every corner. */
    &::before {
      border-radius: inherit;
    }
    &:hover {
      border-color: var(--v-primary-base);
    }
    &.disabled {
      cursor: default;
    }
  }
  /* Collapsed overflow: hidden, not removed, so the drag list and the array it
     reorders stay index-aligned. */
  .shortcut-tile--collapsed {
    display: none;
  }
  /* Editing: the tile is no longer a button, and the two controls sit in the
     padding either side of the content rather than pushing it around. */
  .shortcut-tile--editing {
    /* The whole tile is the drag target, so the move cursor belongs across all
       of it rather than just the grip. The bin opts out via Sortable's filter
       and its own cursor below. */
    cursor: move;
    /* A native text selection starts on mousedown, before Sortable's start
       event, so dragging a tile would otherwise sweep a highlight across the
       tiles it passes over. Blocked up front rather than once the drag is
       running, same as the garment rows. */
    user-select: none;
    -webkit-user-select: none;
    padding-left: 30px;
    padding-right: 34px;
    &:hover {
      border-color: rgba(0, 0, 0, 0.12);
    }
    /* Vuetify tints a clickable card on focus and active. The tile still
       carries its click handler here so view mode keeps working, but in edit
       mode the click does nothing, so the tint is feedback for a non-event. */
    &::before {
      opacity: 0 !important;
    }
  }
  /* Same move cursor the garment-card drag shows, so the two drag affordances
     read as one behaviour. */
  .shortcut-tile__handle {
    position: absolute;
    top: 8px;
    left: 6px;
    color: rgba(0, 0, 0, 0.3) !important;
    cursor: move !important;
    &:hover {
      color: rgba(0, 0, 0, 0.6) !important;
    }
  }
  .shortcut-tile__remove {
    position: absolute;
    top: 6px;
    right: 4px;
    /* Sits inside the tile's move cursor, so it has to state its own. */
    cursor: pointer;
  }
  /* visibility, not v-if: the content still occupies its space, so the tile
     holds the height it had before the click. */
  .shortcut-tile--loading .shortcut-tile__content {
    visibility: hidden;
  }
  .shortcut-tile__spinner {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
  .shortcut-templates {
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
  }

  .shortcut-empty {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 20px;
    border: 1px dashed rgba(0, 0, 0, 0.2);
    border-radius: 8px;
    padding: 18px 20px;
  }
  .shortcut-empty__copy {
    flex: 1 1 280px;
    min-width: 0;
  }
  .shortcut-empty__title {
    /* Same size and weight as a tile's garment name - both are the name of the
       thing being offered. Inherited $card-text-font-size, so no size here. */
    font-weight: 500;
    color: rgba(0, 0, 0, 0.86);
    margin-bottom: 3px;
  }
  .shortcut-ghosts {
    display: flex;
    flex: none;
    gap: 8px;
  }
  .shortcut-ghost {
    width: 148px;
    padding: 10px 12px;
    border: 1px dashed rgba(0, 0, 0, 0.14);
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.015);
    .v-icon {
      color: rgba(0, 0, 0, 0.14);
    }
  }
  .shortcut-ghost__bar {
    flex: 1;
    height: 7px;
    border-radius: 2px;
    background: rgba(0, 0, 0, 0.06);
    &--mfr {
      height: 8px;
      width: 64%;
      background: rgba(0, 0, 0, 0.07);
    }
    &--name {
      height: 11px;
      width: 82%;
      background: rgba(0, 0, 0, 0.1);
      margin-top: 6px;
    }
  }
  .shortcut-ghost__rule {
    height: 1px;
    background: rgba(0, 0, 0, 0.06);
    margin: 10px 0 8px 0;
  }
  .shortcut-ghost__template {
    display: flex;
    align-items: center;
    gap: 6px;
    & + & {
      margin-top: 5px;
    }
  }

  /* Top-aligned, not centred: inside the copy column this wraps to two lines
     on narrower screens, and a centred icon would float to the middle of them. */
  .shortcut-note {
    display: flex;
    align-items: flex-start;
    margin-top: 10px;
    font-size: 0.75rem;
    line-height: 1.4;
    color: rgba(0, 0, 0, 0.44);
    .v-icon {
      color: rgba(0, 0, 0, 0.44);
      margin-top: 1px;
    }
  }

  .card-disabled {
    opacity: 0.5;
    pointer-events: none;
  }

  /* The gap the dragged tile leaves behind: same hatched placeholder the
     garment rows use, so both drag interactions read the same way. Contents
     are hidden rather than removed, so the tile holds its real size instead of
     collapsing while it is being moved. */
  .shortcut-tile > .ghost-bg {
    display: none;
  }
  .shortcut-tile.sortable-ghost {
    position: relative;
    outline: none;
    box-shadow: none;
    border-color: rgba(0, 0, 0, 0.12);
    > .shortcut-tile__content,
    > .shortcut-tile__handle,
    > .shortcut-tile__remove,
    > .shortcut-tile__spinner {
      visibility: hidden;
    }
    > .ghost-bg {
      display: block;
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      border-radius: inherit;
    }
  }
  /* The clone that follows the cursor. It was hidden, so a drag showed only the
     placeholder moving and nothing in hand. Lifted off the page with the same
     shadow the garment rows use while dragging. */
  .sortable-drag,
  .sortable-chosen {
    opacity: 1 !important;
    z-index: 999;
  }
  .shortcut-tile.sortable-drag {
    background: #fff;
    border-color: rgba(0, 0, 0, 0.12);
    box-shadow: 0 8px 20px -1px rgba(0, 0, 0, 0.3) !important;
    /* The clone is a copy of the placeholder, so it would inherit the hatch
       and the hidden contents. It has to show the real tile instead. */
    > .ghost-bg {
      display: none;
    }
    > .shortcut-tile__content,
    > .shortcut-tile__handle,
    > .shortcut-tile__remove {
      visibility: visible;
    }
  }
</style>
