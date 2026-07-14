<template>
  <v-container>
    <v-card flat>
      <v-card-title class="pt-2 headline">
        Support
        <v-chip small label class="ml-3 body-2 hdr-chip">Owners</v-chip>
        <v-chip small label class="ml-2 body-2 hdr-chip">Admins</v-chip>
      </v-card-title>

      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-0 pt-2"
      >
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          placeholder="Search tickets"
          outlined
          dense
          hide-details
          clearable
          class="mr-3"
          :class="{ 'mt-3': $vuetify.breakpoint.xsOnly }"
          :style="
            $vuetify.breakpoint.smAndUp ? 'max-width:280px' : 'min-width:100%'
          "
        />
        <v-select
          v-model="statusFilter"
          :items="statusItems"
          prepend-inner-icon="mdi-filter-variant"
          outlined
          dense
          hide-details
          class="mr-3"
          :class="{ 'mt-3': $vuetify.breakpoint.xsOnly }"
          :style="
            $vuetify.breakpoint.smAndUp ? 'max-width:220px' : 'min-width:100%'
          "
        />
        <v-spacer />
        <v-btn
          color="primary"
          depressed
          :class="{ 'mt-3': $vuetify.breakpoint.xsOnly }"
          @click="showNew = true"
        >
          <v-icon left>mdi-plus</v-icon>
          New Ticket
        </v-btn>
      </v-card-text>

      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="filtered"
          :loading="loadingSupportTickets"
          :items-per-page="15"
          sort-by="updatedDate"
          sort-desc
          class="elevation-0"
          no-data-text="No tickets yet. Click 'New Ticket' to create one."
          @click:row="openTicket"
        >
          <template v-slot:[`item.ref`]="{ item }">
            <span class="ticket-ref">#{{ item.ref }}</span>
          </template>
          <template v-slot:[`item.subject`]="{ item }">
            <span class="font-weight-medium">{{ item.subject }}</span>
            <v-icon v-if="attachCount(item)" size="17" class="ml-1">
              mdi-paperclip
            </v-icon>
          </template>
          <template v-slot:[`item.category`]="{ item }">
            <span class="d-inline-flex align-center">
              <v-icon size="17" class="mr-1">
                {{ ticketCategory(item.category).icon }}
              </v-icon>
              {{ ticketCategory(item.category).label }}
            </span>
          </template>
          <template v-slot:[`item.customer`]="{ item }">
            {{ customerName(item) }}
          </template>
          <template v-slot:[`item.refs`]="{ item }">
            <span v-if="refCount(item)" class="grey--text">
              <v-icon size="17">mdi-folder-open</v-icon>
              {{ refCount(item) }}
            </span>
            <span v-else class="grey--text">—</span>
          </template>
          <template v-slot:[`item.status`]="{ item }">
            <v-chip small dark :color="ticketStatus(item.status).color">
              <v-icon size="17" left>
                {{ ticketStatus(item.status).icon }}
              </v-icon>
              {{ ticketStatusLabel(item.status) }}
            </v-chip>
          </template>
          <template v-slot:[`item.updatedDate`]="{ item }">
            <span class="grey--text">
              <date-span :date="item.updatedDate" />
            </span>
          </template>
          <template v-slot:[`item.chevron`]>
            <v-icon small color="grey">mdi-chevron-right</v-icon>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <new-ticket-dialog v-model="showNew" @created="onCreated" />
    <ticket-detail-dialog
      v-model="showDetail"
      :ticket-id="openId"
      role="store"
      @updated="refresh"
    />
  </v-container>
</template>

<script lang="ts">
  import { mapGetters, mapActions } from 'vuex';
  import {
    ticketStatus,
    ticketStatusLabel,
    ticketCategory,
    TICKET_STATUSES,
  } from '@/utils/supportTickets';
  import NewTicketDialog from '@/components/store/support/NewTicketDialog.vue';
  import TicketDetailDialog from '@/components/store/support/TicketDetailDialog.vue';

  export default {
    name: 'SupportTickets',
    components: { NewTicketDialog, TicketDetailDialog },
    data() {
      return {
        search: '',
        statusFilter: 'all',
        showNew: false,
        showDetail: false,
        openId: null,
        headers: [
          { text: 'Ticket', value: 'ref', width: 96 },
          { text: 'Subject', value: 'subject' },
          { text: 'Category', value: 'category' },
          { text: 'Customer', value: 'customer', sortable: false },
          { text: 'Refs', value: 'refs', sortable: false },
          { text: 'Status', value: 'status' },
          { text: 'Updated', value: 'updatedDate', align: 'end' },
          { text: '', value: 'chevron', sortable: false, width: 30 },
        ],
      };
    },
    computed: {
      ...mapGetters('supportTickets', [
        'supportTickets',
        'loadingSupportTickets',
        'ticketRealtimeEvent',
      ]),
      statusItems() {
        return [
          { text: 'All Statuses', value: 'all' },
          ...TICKET_STATUSES.map((s) => ({
            text: ticketStatusLabel(s.key),
            value: s.key,
          })),
        ];
      },
      filtered() {
        const s = (this.search || '').toLowerCase();
        return this.supportTickets.filter((t) => {
          if (t.archived) return false;
          if (this.statusFilter !== 'all' && t.status !== this.statusFilter)
            return false;
          if (!s) return true;
          return (
            (t.subject || '').toLowerCase().includes(s) ||
            (t.ref || '').toLowerCase().includes(s) ||
            this.customerName(t).toLowerCase().includes(s)
          );
        });
      },
    },
    watch: {
      // Live updates: refresh when a ticket for this store is created/updated.
      ticketRealtimeEvent(evt) {
        if (!evt) return;
        if (evt.event === 'ticket_message') return;
        const storeId = this.$store.state.storeId;
        if (evt.data && Number(evt.data.storeId) === Number(storeId)) {
          this.refresh();
        }
      },
    },
    created() {
      this.refresh();
    },
    mounted() {
      // Email deeplink: /support?ticket=<id> auto-opens that ticket's detail.
      const tid = this.$route.query.ticket;
      if (tid) {
        this.openId = Number(tid);
        this.showDetail = true;
      }
    },
    methods: {
      ...mapActions('supportTickets', ['fetchStoreTickets']),
      ticketStatus,
      ticketStatusLabel,
      ticketCategory,
      refresh() {
        this.fetchStoreTickets();
      },
      customerName(t) {
        return t.customer
          ? `${t.customer.firstName} ${t.customer.lastName}`
          : '—';
      },
      // Lists return mapped counts; fall back to array length for full tickets.
      refCount(t) {
        return t.referenceCount || (t.references ? t.references.length : 0);
      },
      attachCount(t) {
        return t.attachmentCount || (t.attachments ? t.attachments.length : 0);
      },
      openTicket(item) {
        this.openId = item.id;
        this.showDetail = true;
      },
      onCreated() {
        this.refresh();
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
  // The .headline title these chips sit in forces uppercase + wide letter
  // spacing on its contents; reset that so the chips read as normal labels.
  .hdr-chip {
    text-transform: none;
    letter-spacing: normal;
  }
  ::v-deep tbody tr {
    cursor: pointer;
  }
</style>
