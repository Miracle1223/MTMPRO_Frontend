<template>
  <v-card
    outlined
    class="kcard mb-2"
    :class="{ 'kcard--dragging': dragging }"
    draggable="true"
    @dragstart="$emit('dragstart', $event)"
    @dragend="$emit('dragend', $event)"
    @click="$emit('open', ticket.id)"
  >
    <v-card-text class="pa-3">
      <div class="d-flex align-center mb-1">
        <span>#{{ ticket.ref }}</span>
        <v-spacer />
        <v-chip
          label
          v-if="daysAgo !== ''"
          class="mr-2"
          color="grey lighten-4"
          small
        >
          {{ daysAgo }} days
        </v-chip>
        <v-chip
          v-if="emailCountdown"
          label
          small
          outlined
          color="primary"
          class="mr-2"
          title="Retailer email sends after 5 min with no further changes"
        >
          <v-icon size="14" left>mdi-email-clock-outline</v-icon>
          {{ emailCountdown }}
        </v-chip>
        <v-menu offset-y left>
          <template #activator="{ on, attrs }">
            <v-btn
              icon
              x-small
              title="More"
              v-bind="attrs"
              v-on="on"
              @click.stop
            >
              <v-icon size="16">mdi-dots-vertical</v-icon>
            </v-btn>
          </template>
          <v-list dense>
            <v-list-item @click.stop="$emit('archive', ticket.id)">
              <v-list-item-icon class="mr-2">
                <v-icon size="18">mdi-archive-arrow-down</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Archive</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </div>
      <div :class="{ 'error--text': isBug }">
        <v-icon size="16" :color="isBug ? 'error' : undefined">
          {{ category.icon }}
        </v-icon>
        {{ category.label }}
      </div>
      <div class="mb-2 subject">{{ ticket.subject }}</div>

      <div class="d-flex align-center mb-2">
        <span v-if="referenceCount" class="grey--text mr-2">
          <v-icon size="16" class="mr-1">mdi-folder-open</v-icon>
          {{ referenceCount }}
        </span>
        <span v-if="attachmentCount" class="grey--text">
          <v-icon size="16" class="mr-1">mdi-image-outline</v-icon>
          {{ attachmentCount }}
        </span>
      </div>

      <div>
        <v-icon size="16" class="mr-1">mdi-storefront-outline</v-icon>
        <span class="text-truncate">{{ retailer }}</span>
      </div>

      <div>
        <v-avatar size="20" color="grey lighten-2" class="mr-1">
          <v-img v-if="author.avatar" :src="author.avatar" />
          <span v-else class="kcard__initials">{{ author.initials }}</span>
        </v-avatar>
        <span class="text-truncate">{{ author.name }}</span>
      </div>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
  import { ticketCategory } from '@/utils/supportTickets';

  export default {
    name: 'KanbanCard',
    props: {
      ticket: { type: Object, required: true },
      dragging: { type: Boolean, default: false },
      now: { type: Number, default: 0 },
    },
    computed: {
      category() {
        return ticketCategory(this.ticket.category);
      },
      isBug() {
        return this.ticket.category === 'bug';
      },
      // Lists return mapped counts; fall back to array length for full tickets.
      referenceCount() {
        const t = this.ticket;
        return t.referenceCount || (t.references ? t.references.length : 0);
      },
      attachmentCount() {
        const t = this.ticket;
        return t.attachmentCount || (t.attachments ? t.attachments.length : 0);
      },
      retailer() {
        const s = this.ticket.store;
        return s ? `${s.name} #${s.id}` : '—';
      },
      author() {
        const t = this.ticket;
        const name = t.authorName || t.storeUserName || 'Unknown user';
        const avatar = t.authorAvatar || t.storeUserPicture || null;
        const initials = name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0].toUpperCase())
          .join('');
        return { name, avatar, initials: initials || '?' };
      },
      daysAgo() {
        const iso = this.ticket.createdDate;
        if (!iso) return '';
        const then = new Date(iso);
        if (isNaN(then.getTime())) return '';
        const days = Math.floor(
          (new Date().getTime() - then.getTime()) / 86400000
        );
        return days < 0 ? 0 : days;
      },
      // Countdown (M:SS) to the debounced retailer email; '' when none pending.
      emailCountdown() {
        if (!this.ticket.notifyDueAt) return '';
        const due = new Date(this.ticket.notifyDueAt).getTime();
        const remaining = due - (this.now || Date.now());
        if (remaining <= 0) return '';
        const total = Math.floor(remaining / 1000);
        const m = Math.floor(total / 60);
        const s = total % 60;
        return `${m}:${String(s).padStart(2, '0')}`;
      },
    },
  };
</script>

<style scoped lang="scss">
  .subject {
    font-size: 0.94rem;
    font-weight: 500;
    line-height: 1.3;
  }
  .kcard {
    cursor: pointer;
    transition: box-shadow 0.15s ease;
  }
  .kcard:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  }
  .kcard--dragging {
    opacity: 0.5;
  }
</style>
