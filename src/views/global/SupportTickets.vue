<template>
  <v-container>
    <v-card flat>
      <v-card-title class="pt-2 headline">Support Tickets</v-card-title>

      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-0 pt-2"
      >
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          placeholder="Search all tickets"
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
        <v-autocomplete
          v-model="storeFilter"
          :items="storeOptions"
          prepend-inner-icon="mdi-storefront-outline"
          placeholder="Filter by retailer"
          outlined
          dense
          hide-details
          clearable
          :class="{ 'mt-3': $vuetify.breakpoint.xsOnly }"
          :style="
            $vuetify.breakpoint.smAndUp ? 'max-width:260px' : 'min-width:100%'
          "
        />
        <v-spacer />
        <v-btn
          class="mr-3"
          depressed
          :class="{ 'mt-3': $vuetify.breakpoint.xsOnly }"
          @click="showProfile = true"
        >
          My Support Profile
        </v-btn>
        <v-btn-toggle
          v-model="view"
          mandatory
          color="primary"
          :class="{ 'mt-3': $vuetify.breakpoint.xsOnly }"
          dense
        >
          <v-btn value="board" outlined>
            <v-icon small left>mdi-view-column</v-icon>
            Board
            <span class="count-badge">{{ activeCount }}</span>
          </v-btn>
          <v-btn value="archived" outlined>
            <v-icon small left>mdi-archive</v-icon>
            Archived
            <span class="count-badge">{{ archivedCount }}</span>
          </v-btn>
        </v-btn-toggle>
      </v-card-text>

      <v-card-text>
        <kanban-board
          v-if="view === 'board'"
          :tickets="storeFilteredTickets"
          :search="search"
          @open="openTicket"
          @archive="archive"
          @status-change="onStatusChange"
        />
        <archived-list
          v-else
          :tickets="archivedFiltered"
          @open="openTicket"
          @restore="restore"
        />
      </v-card-text>
    </v-card>

    <ticket-detail-dialog
      v-model="showDetail"
      :ticket-id="openId"
      role="admin"
      @updated="refresh"
    />

    <dialog-confirm-status
      v-model="showStatusConfirm"
      :status-key="pendingChange ? pendingChange.status : ''"
      :status-label="pendingStatusLabel"
      :author-name="pendingAuthorName"
      :category="pendingCategory"
      @confirm="confirmStatusChange"
    />

    <dialog-support-profile v-model="showProfile" />
  </v-container>
</template>

<script lang="ts">
  import { mapGetters, mapActions } from 'vuex';
  import { ticketStatusLabel } from '@/utils/supportTickets';
  import KanbanBoard from '@/components/global/support/KanbanBoard.vue';
  import ArchivedList from '@/components/global/support/ArchivedList.vue';
  import TicketDetailDialog from '@/components/store/support/TicketDetailDialog.vue';
  import DialogConfirmStatus from '@/components/store/support/DialogConfirmStatus.vue';
  import DialogSupportProfile from '@/components/global/support/DialogSupportProfile.vue';

  export default {
    name: 'GlobalSupportTickets',
    components: {
      KanbanBoard,
      ArchivedList,
      TicketDetailDialog,
      DialogConfirmStatus,
      DialogSupportProfile,
    },
    data() {
      return {
        view: 'board',
        search: '',
        storeFilter: null,
        showDetail: false,
        openId: null,
        showStatusConfirm: false,
        pendingChange: null,
        showProfile: false,
        refreshTimer: null,
      };
    },
    computed: {
      ...mapGetters('supportTickets', [
        'supportTickets',
        'ticketRealtimeEvent',
      ]),
      // Distinct retailers that have tickets, for the filter dropdown.
      storeOptions() {
        const byId = new Map();
        this.supportTickets.forEach((t) => {
          if (t.store && !byId.has(t.store.id)) {
            byId.set(t.store.id, {
              text: `${t.store.name} #${t.store.id}`,
              value: t.store.id,
            });
          }
        });
        return Array.from(byId.values()).sort((a, b) =>
          a.text.localeCompare(b.text)
        );
      },
      // All tickets, narrowed to the selected retailer (if any).
      storeFilteredTickets() {
        if (!this.storeFilter) return this.supportTickets;
        return this.supportTickets.filter(
          (t) => t.store && t.store.id === this.storeFilter
        );
      },
      activeCount() {
        return this.storeFilteredTickets.filter((t) => !t.archived).length;
      },
      archivedCount() {
        return this.storeFilteredTickets.filter((t) => t.archived).length;
      },
      pendingStatusLabel() {
        return this.pendingChange
          ? ticketStatusLabel(this.pendingChange.status)
          : '';
      },
      pendingTicket() {
        return this.pendingChange
          ? this.supportTickets.find((x) => x.id === this.pendingChange.id)
          : null;
      },
      pendingAuthorName() {
        const t = this.pendingTicket;
        return t ? t.authorName || t.storeUserName || 'the ticket creator' : '';
      },
      pendingCategory() {
        return this.pendingTicket ? this.pendingTicket.category : '';
      },
      archivedFiltered() {
        const s = (this.search || '').toLowerCase();
        return this.storeFilteredTickets
          .filter((t) => t.archived)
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
    },
    watch: {
      // Live board: refresh on ticket create/update across stores. Countdown
      // events carry notifyDueAt and patch in place; everything else funnels
      // through a trailing debounce so bursts don't refetch per event.
      ticketRealtimeEvent(evt) {
        if (
          !evt ||
          evt.event === 'ticket_message' ||
          evt.event === 'ticket_message_updated'
        ) {
          return;
        }
        if (
          evt.event === 'ticket_updated' &&
          evt.data &&
          'notifyDueAt' in evt.data
        ) {
          this.$store.commit('supportTickets/PATCH_TICKET', {
            id: evt.data.id,
            changes: { notifyDueAt: evt.data.notifyDueAt },
          });
          return;
        }
        this.debouncedRefresh();
      },
    },
    created() {
      this.refresh();
    },
    mounted() {
      // Email/Slack deeplink: /support-tickets?ticket=<id> opens that ticket.
      const tid = this.$route.query.ticket;
      if (tid) {
        this.openId = Number(tid);
        this.showDetail = true;
      }
    },
    beforeDestroy() {
      if (this.refreshTimer) clearTimeout(this.refreshTimer);
    },
    methods: {
      ...mapActions('supportTickets', ['fetchAllTickets', 'updateTicket']),
      // Load every ticket once; Board and Archived filter client-side so both
      // count badges stay accurate without refetching on toggle.
      refresh() {
        this.fetchAllTickets({ view: 'all' });
      },
      // Trailing debounce so a burst of realtime events causes one refetch.
      debouncedRefresh() {
        if (this.refreshTimer) clearTimeout(this.refreshTimer);
        this.refreshTimer = setTimeout(() => {
          this.refreshTimer = null;
          this.refresh();
        }, 1500);
      },
      openTicket(id) {
        this.openId = id;
        this.showDetail = true;
      },
      // Confirm before applying: a status change emails the ticket creator.
      // (Archive uses its own button/handler and is intentionally excluded.)
      onStatusChange({ id, status }) {
        const t = this.supportTickets.find((x) => x.id === id);
        if (t && t.status === status) return;
        this.pendingChange = { id, status };
        this.showStatusConfirm = true;
      },
      async confirmStatusChange() {
        const change = this.pendingChange;
        this.showStatusConfirm = false;
        if (!change) return;
        await this.updateTicket({
          id: change.id,
          changes: { status: change.status },
        });
        this.refresh();
        this.pendingChange = null;
      },
      async archive(id) {
        await this.updateTicket({ id, changes: { archived: true } });
        this.refresh();
      },
      async restore(id) {
        await this.updateTicket({ id, changes: { archived: false } });
        this.refresh();
      },
    },
  };
</script>

<style scoped lang="scss">
  .count-badge {
    margin-left: 6px;
    font-size: 0.72rem;
    background: rgba(0, 0, 0, 0.08);
    border-radius: 10px;
    padding: 0 6px;
  }
</style>
