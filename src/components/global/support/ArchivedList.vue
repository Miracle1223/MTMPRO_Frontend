<template>
  <v-card flat outlined>
    <v-data-table
      :headers="headers"
      :items="tickets"
      :items-per-page="15"
      sort-by="updatedDate"
      sort-desc
      no-data-text="No archived tickets."
    >
      <template v-slot:[`item.ref`]="{ item }">
        <span class="ticket-ref">#{{ item.ref }}</span>
      </template>
      <template v-slot:[`item.subject`]="{ item }">
        <span class="link" @click="$emit('open', item.id)">
          {{ item.subject }}
        </span>
      </template>
      <template v-slot:[`item.customer`]="{ item }">
        {{ customerName(item) }}
      </template>
      <template v-slot:[`item.category`]="{ item }">
        <span class="d-inline-flex align-center">
          <v-icon x-small class="mr-1">
            {{ ticketCategory(item.category).icon }}
          </v-icon>
          {{ ticketCategory(item.category).label }}
        </span>
      </template>
      <template v-slot:[`item.updatedDate`]="{ item }">
        <span class="grey--text">{{ fmtDate(item.updatedDate) }}</span>
      </template>
      <template v-slot:[`item.actions`]="{ item }">
        <v-btn small text color="primary" @click="$emit('restore', item.id)">
          <v-icon small left>mdi-archive-arrow-up</v-icon>
          Restore to board
        </v-btn>
      </template>
    </v-data-table>
  </v-card>
</template>

<script lang="ts">
  import { ticketCategory } from '@/utils/supportTickets';

  export default {
    name: 'ArchivedList',
    props: {
      tickets: { type: Array, default: () => [] },
    },
    data() {
      return {
        headers: [
          { text: 'Ticket', value: 'ref', width: 96 },
          { text: 'Subject', value: 'subject' },
          { text: 'Customer', value: 'customer', sortable: false },
          { text: 'Category', value: 'category' },
          { text: 'Resolved', value: 'updatedDate', align: 'end' },
          {
            text: '',
            value: 'actions',
            sortable: false,
            align: 'end',
            width: 200,
          },
        ],
      };
    },
    methods: {
      ticketCategory,
      customerName(t) {
        return t.customer
          ? `${t.customer.firstName} ${t.customer.lastName}`
          : '—';
      },
      fmtDate(iso) {
        if (!iso) return '—';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '—';
        return d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
      },
    },
  };
</script>

<style scoped lang="scss">
  .ticket-ref {
    font-family: ui-monospace, Menlo, monospace;
    font-size: 0.78rem;
    color: rgba(0, 0, 0, 0.55);
  }
  .link {
    color: var(--v-section-base);
    cursor: pointer;
    font-weight: 500;
  }
</style>
