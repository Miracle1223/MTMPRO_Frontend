<template>
  <div class="kanban-wrap">
    <div class="kanban d-flex">
      <div
        v-for="col in columns"
        :key="col.key"
        class="kcol"
        :class="{ 'kcol--over': overCol === col.key }"
        @dragover.prevent="overCol = col.key"
        @dragleave="onDragLeave(col.key, $event)"
        @drop="onDrop(col.key)"
      >
        <div class="kcol__hd px-2 py-2">
          <div class="d-flex align-center">
            <span class="kcol__dot" :style="{ background: dotColor(col) }" />
            <span class="kcol__title">{{ col.label }}</span>
            <v-spacer />
            <span class="kcol__count">{{ itemsFor(col.key).length }}</span>
          </div>
          <div v-if="col.hint" class="kcol__hint caption grey--text">
            {{ col.hint }}
          </div>
        </div>
        <div class="kcol__body px-2 custom-scroll">
          <kanban-card
            v-for="t in itemsFor(col.key)"
            :key="t.id"
            :ticket="t"
            :now="now"
            :dragging="dragId === t.id"
            @dragstart="onDragStart(t.id, $event)"
            @dragend="onDragEnd"
            @open="$emit('open', $event)"
            @archive="$emit('archive', $event)"
          />
          <div v-if="!itemsFor(col.key).length" class="kcol__empty">
            {{ overCol === col.key ? 'Drop here' : 'No tickets' }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
  import { TICKET_STATUSES } from '@/utils/supportTickets';
  import KanbanCard from './KanbanCard.vue';

  export default {
    name: 'KanbanBoard',
    components: { KanbanCard },
    props: {
      tickets: { type: Array, default: () => [] },
      search: { type: String, default: '' },
    },
    data() {
      return {
        columns: TICKET_STATUSES,
        dragId: null,
        overCol: null,
        now: Date.now(),
        nowTimer: null,
      };
    },
    beforeDestroy() {
      this.stopTicker();
    },
    computed: {
      activeTickets() {
        const s = (this.search || '').toLowerCase();
        return this.tickets
          .filter((t) => !t.archived)
          .filter((t) => {
            if (!s) return true;
            const cust = t.customer
              ? `${t.customer.firstName} ${t.customer.lastName}`
              : '';
            return (
              (t.subject || '').toLowerCase().includes(s) ||
              (t.ref || '').toLowerCase().includes(s) ||
              cust.toLowerCase().includes(s)
            );
          });
      },
      // Reactive to notifyDueAt changes (set/cleared by realtime patches).
      pendingNotifyCount() {
        return this.tickets.filter((t) => t.notifyDueAt).length;
      },
    },
    watch: {
      // Only tick while a card actually has a countdown to show.
      pendingNotifyCount: {
        immediate: true,
        handler(count) {
          if (count > 0) this.startTicker();
        },
      },
    },
    methods: {
      startTicker() {
        if (this.nowTimer) return;
        this.now = Date.now();
        this.nowTimer = setInterval(() => {
          this.now = Date.now();
          // Self-stop once every pending countdown has elapsed.
          const anyLeft = this.tickets.some(
            (t) => t.notifyDueAt && new Date(t.notifyDueAt).getTime() > this.now
          );
          if (!anyLeft) this.stopTicker();
        }, 1000);
      },
      stopTicker() {
        if (this.nowTimer) {
          clearInterval(this.nowTimer);
          this.nowTimer = null;
        }
      },
      // Oldest first in every column, matching the "N days" chip on the card
      // (which is also measured from createdDate).
      itemsFor(statusKey) {
        return this.activeTickets
          .filter((t) => t.status === statusKey)
          .slice()
          .sort(
            (a, b) =>
              new Date(a.createdDate).getTime() -
              new Date(b.createdDate).getTime()
          );
      },
      dotColor(col) {
        // map named theme colors to a css var; pass hex through
        if (col.color.startsWith('#')) return col.color;
        return `var(--v-${col.color}-base)`;
      },
      onDragStart(id, e) {
        this.dragId = id;
        if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
      },
      onDragEnd() {
        this.dragId = null;
        this.overCol = null;
      },
      onDragLeave(colKey, e) {
        if (
          !e.currentTarget.contains(e.relatedTarget) &&
          this.overCol === colKey
        ) {
          this.overCol = null;
        }
      },
      onDrop(colKey) {
        if (this.dragId != null) {
          this.$emit('status-change', { id: this.dragId, status: colKey });
        }
        this.dragId = null;
        this.overCol = null;
      },
    },
  };
</script>

<style scoped lang="scss">
  .kanban-wrap {
    overflow-x: auto;
  }
  .kanban {
    gap: 12px;
    min-width: 920px;
    align-items: flex-start;
  }
  .kcol {
    flex: 1 1 0;
    min-width: 220px;
    background: #f5f5f5;
    border-radius: 8px;
    border: 1px solid transparent;
  }
  .kcol--over {
    border-color: var(--v-primary-base);
    background: #eef2f5;
  }
  .kcol__hd {
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  }
  .kcol__dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-right: 8px;
  }
  .kcol__title {
    font-size: 0.8rem;
    font-weight: 600;
  }
  // Sits under the heading; tightened so it doesn't push the columns down.
  .kcol__hint {
    font-size: 0.68rem !important;
    line-height: 1.15 !important;
    padding-left: 16px;
  }
  .kcol__count {
    font-size: 0.72rem;
    background: rgba(0, 0, 0, 0.08);
    border-radius: 10px;
    padding: 0 7px;
    color: rgba(0, 0, 0, 0.6);
  }
  .kcol__body {
    min-height: 120px;
    max-height: calc(100vh - 260px);
    overflow-y: auto;
    padding-top: 8px;
    padding-bottom: 8px;
  }
  .kcol__empty {
    text-align: center;
    color: rgba(0, 0, 0, 0.35);
    font-size: 0.78rem;
    padding: 18px 0;
  }
</style>
