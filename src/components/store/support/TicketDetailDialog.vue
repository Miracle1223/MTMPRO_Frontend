<template>
  <v-dialog
    :value="value"
    max-width="940"
    scrollable
    :fullscreen="$vuetify.breakpoint.xsOnly"
    @input="$emit('input', $event)"
  >
    <v-card v-if="ticket" class="d-flex flex-column" style="height: 80vh">
      <div
        class="d-flex align-start px-7 py-4"
        style="border-bottom: 1px solid rgba(0, 0, 0, 0.08)"
      >
        <div class="flex-grow-1 text-truncate" style="min-width: 0">
          <div class="d-flex align-center">
            <v-card-text class="pa-0 d-flex align-center">
              <span class="font-weight-medium">#{{ ticket.ref }}</span>
              <div class="ml-1 d-flex align-center">
                <v-icon size="16" class="mr-1">{{ category.icon }}</v-icon>
                <span>{{ category.label }}</span>
              </div>
              <v-tooltip bottom>
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                    icon
                    small
                    class="ml-2"
                    v-on="on"
                    v-bind="attrs"
                    @click="copyLink"
                  >
                    <v-icon size="14" color="grey darken-1">
                      mdi-link-variant
                    </v-icon>
                  </v-btn>
                </template>
                <span>Copy ticket link</span>
              </v-tooltip>
            </v-card-text>
          </div>
          <div class="d-flex align-center">
            <v-card-title class="pa-0 text-truncate" style="min-width: 0">
              {{ ticket.subject }}
            </v-card-title>
            <v-chip
              v-if="role !== 'admin'"
              label
              dark
              :color="status.color"
              class="ml-3"
            >
              <v-icon left size="15">{{ status.icon }}</v-icon>
              {{ statusLabel(ticket.status) }}
            </v-chip>
          </div>
        </div>
        <v-chip v-if="ticket.archived" x-small label class="ml-2 mt-1">
          Archived
        </v-chip>
        <v-btn icon class="mt-n1" @click="$emit('input', false)">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </div>

      <v-card-text class="pa-0 flex-grow-1" style="overflow: hidden">
        <v-row no-gutters class="fill-height">
          <!-- Left: details -->
          <v-col cols="12" md="7" class="pa-0 fill-height">
            <v-card-text class="detail-pane custom-scroll px-7 py-5">
              <div v-if="role === 'admin'" class="mb-4">
                <div class="d-flex flex-wrap" style="gap: 6px">
                  <v-btn
                    v-for="s in statuses"
                    style="border: 1px solid rgba(0, 0, 0, 0.2)"
                    :key="s.key"
                    small
                    elevation="0"
                    :dark="ticket.status === s.key"
                    :color="ticket.status === s.key ? s.color : ''"
                    :outlined="ticket.status !== s.key"
                    @click="changeStatus(s.key)"
                  >
                    <v-icon x-small left>{{ s.icon }}</v-icon>
                    {{ statusLabel(s.key) }}
                  </v-btn>
                  <v-btn
                    v-if="ticket.archived"
                    small
                    outlined
                    style="border: 1px solid rgba(0, 0, 0, 0.2)"
                    @click="setArchived(false)"
                  >
                    <v-icon x-small left>mdi-archive-arrow-up</v-icon>
                    Unarchive
                  </v-btn>
                  <v-btn
                    v-else
                    small
                    outlined
                    style="border: 1px solid rgba(0, 0, 0, 0.2)"
                    @click="setArchived(true)"
                  >
                    <v-icon x-small left>mdi-archive-arrow-down</v-icon>
                    Archive
                  </v-btn>
                </div>
              </div>

              <v-list dense class="list-table meta-list py-0 mb-4">
                <v-list-item v-if="role === 'admin'">
                  <v-list-item-content class="font-weight-bold">
                    Retailer
                  </v-list-item-content>
                  <v-list-item-content>
                    <div v-if="ticket.store">
                      {{ ticket.store.name }}
                      <span class="grey--text ml-1">
                        #{{ ticket.store.id }}
                      </span>
                    </div>
                    <div v-else class="grey--text font-italic">
                      Not provided
                    </div>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content class="font-weight-bold">
                    Created By
                  </v-list-item-content>
                  <v-list-item-content>
                    <div class="d-flex align-center">
                      <v-avatar size="24" color="grey lighten-2" class="mr-2">
                        <v-img v-if="author.avatar" :src="author.avatar" />
                        <span v-else class="caption">
                          {{ author.initials }}
                        </span>
                      </v-avatar>
                      <span>{{ author.name }}</span>
                    </div>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content class="font-weight-bold">
                    Date
                  </v-list-item-content>
                  <v-list-item-content>
                    <div>
                      <date-span :date="ticket.createdDate" />
                      <span
                        v-if="daysAgoLabel(ticket.createdDate)"
                        class="grey--text ml-1"
                      >
                        {{ daysAgoLabel(ticket.createdDate) }}
                      </span>
                    </div>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item v-if="role === 'admin'">
                  <v-list-item-content class="font-weight-bold">
                    Jira Ticket
                  </v-list-item-content>
                  <v-list-item-content>
                    <div v-if="jiraLinked">
                      <a
                        :href="jiraUrl"
                        target="_blank"
                        rel="noopener"
                        class="d-inline-flex align-center jira-link"
                      >
                        <v-icon size="16" color="blue darken-3" class="mr-1">
                          mdi-jira
                        </v-icon>
                        {{ jiraKeyDisplay }}
                        <v-icon size="14" class="ml-1">mdi-open-in-new</v-icon>
                      </a>
                      <div v-if="jira" class="caption grey--text mt-1">
                        <span v-if="jira.status">{{ jira.status }}</span>
                        <span v-if="jira.assignee">· {{ jira.assignee }}</span>
                        <span v-if="jira.priority">· {{ jira.priority }}</span>
                      </div>
                    </div>
                    <div v-else class="d-flex align-center flex-wrap">
                      <v-btn
                        color="blue darken-3"
                        dark
                        small
                        elevation="0"
                        class="mr-2"
                        @click="showJira = true"
                      >
                        <v-icon size="16" class="mr-1">mdi-jira</v-icon>
                        Create Ticket
                      </v-btn>
                      <v-btn
                        color="blue darken-3"
                        outlined
                        small
                        elevation="0"
                        @click="showJiraComment = true"
                      >
                        <v-icon size="16" class="mr-1">
                          mdi-comment-plus-outline
                        </v-icon>
                        Append as Comment
                      </v-btn>
                    </div>
                  </v-list-item-content>
                </v-list-item>
              </v-list>

              <v-card-subtitle class="caps px-0 pt-0 pb-1">
                Reference
              </v-card-subtitle>
              <v-list dense class="list-table meta-list py-0 mb-4">
                <v-list-item>
                  <v-list-item-content class="font-weight-bold">
                    Customer
                  </v-list-item-content>
                  <v-list-item-content>
                    <div v-if="ticket.customer">{{ customerName }}</div>
                    <div v-else class="grey--text font-italic">
                      Not provided
                    </div>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content class="font-weight-bold">
                    Linked
                  </v-list-item-content>
                  <v-list-item-content>
                    <div
                      v-if="linkedRefs.length"
                      class="d-flex flex-wrap"
                      style="gap: 6px"
                    >
                      <v-chip
                        v-for="(r, i) in linkedRefs"
                        :key="i"
                        small
                        label
                        outlined
                        :class="{ 'ref-open': r.aliasId }"
                        :title="r.aliasId ? 'Open in new tab' : ''"
                        @click="openRef(r)"
                      >
                        <v-icon small left>{{ r.icon }}</v-icon>
                        {{ r.label }}
                        <v-icon v-if="r.aliasId" small right>
                          mdi-open-in-new
                        </v-icon>
                      </v-chip>
                    </div>
                    <div v-else class="grey--text font-italic">
                      Not provided
                    </div>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content class="font-weight-bold">
                    Impacted user
                  </v-list-item-content>
                  <v-list-item-content>
                    <div v-if="ticket.impactedUser">
                      {{ ticket.impactedUser }}
                    </div>
                    <div v-else class="grey--text font-italic">
                      Not provided
                    </div>
                  </v-list-item-content>
                </v-list-item>
              </v-list>

              <v-card-subtitle class="caps px-0 pt-0 pb-2">
                Description
              </v-card-subtitle>
              <div class="detail-body mb-6" v-html="ticket.body"></div>

              <div v-if="(ticket.attachments || []).length" class="mb-4">
                <v-card-subtitle class="caps px-0 pt-0 pb-2">
                  {{ ticket.attachments.length }} Attachment{{
                    ticket.attachments.length === 1 ? '' : 's'
                  }}
                </v-card-subtitle>
                <div class="d-flex flex-wrap" style="gap: 8px">
                  <v-img
                    v-for="(a, i) in ticket.attachments"
                    :key="i"
                    :src="a.url"
                    width="84"
                    height="84"
                    class="attach-thumb"
                    @click="zoom = a.url"
                  />
                </div>
              </div>
            </v-card-text>
          </v-col>

          <!-- Right: chat -->
          <v-col cols="12" md="5" class="fill-height">
            <ticket-chat-panel
              :ticket="ticket"
              :role="role"
              :sending="sending"
              @send="onSend"
              @edit="onEditMessage"
              @zoom="zoom = $event"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <v-overlay v-else :value="true" absolute>
      <v-progress-circular indeterminate />
    </v-overlay>

    <!-- Lightbox. A plain img, not v-img: VImg sizes its box from the width and
         the aspect ratio, so max-height only clipped the overflow - a tall
         screenshot lost its bottom. An img constrains on both axes and keeps
         its ratio, which is what actually fits the picture on screen. -->
    <v-dialog :value="!!zoom" max-width="900" @input="zoom = null">
      <img v-if="zoom" :src="zoom" class="lightbox-img" @click="zoom = null" />
    </v-dialog>

    <dialog-confirm-status
      v-model="showStatusConfirm"
      :status-key="pendingStatus"
      :status-label="pendingStatusLabel"
      :author-name="author.name"
      :category="ticket ? ticket.category : ''"
      @confirm="confirmStatusChange"
    />

    <dialog-create-jira
      v-model="showJira"
      :ticket="ticket"
      @created="onJiraCreated"
    />

    <dialog-append-jira-comment
      v-model="showJiraComment"
      :ticket="ticket"
      @appended="onJiraCreated"
    />
  </v-dialog>
</template>

<script lang="ts">
  import { mapActions, mapGetters } from 'vuex';
  import {
    ticketStatus,
    ticketStatusLabel,
    ticketCategory,
    TICKET_STATUSES,
  } from '@/utils/supportTickets';
  import TicketChatPanel from './TicketChatPanel.vue';
  import DialogConfirmStatus from './DialogConfirmStatus.vue';
  import DialogCreateJira from './DialogCreateJira.vue';
  import DialogAppendJiraComment from './DialogAppendJiraComment.vue';

  export default {
    name: 'TicketDetailDialog',
    components: {
      TicketChatPanel,
      DialogConfirmStatus,
      DialogCreateJira,
      DialogAppendJiraComment,
    },
    props: {
      value: { type: Boolean, default: false },
      ticketId: { type: [Number, String], default: null },
      role: { type: String, default: 'store' },
    },
    data() {
      return {
        ticket: null,
        sending: false,
        zoom: null,
        statuses: TICKET_STATUSES,
        showStatusConfirm: false,
        pendingStatus: null,
        showJira: false,
        showJiraComment: false,
        jira: null,
      };
    },
    computed: {
      status() {
        return this.ticket
          ? ticketStatus(this.ticket.status)
          : ticketStatus('new');
      },
      pendingStatusLabel() {
        return this.pendingStatus ? ticketStatusLabel(this.pendingStatus) : '';
      },
      jiraLinked() {
        return !!(
          (this.ticket && this.ticket.jiraKey) ||
          (this.jira && this.jira.key)
        );
      },
      jiraKeyDisplay() {
        return (
          (this.jira && this.jira.key) || (this.ticket && this.ticket.jiraKey)
        );
      },
      jiraUrl() {
        return (
          (this.jira && this.jira.url) || (this.ticket && this.ticket.jiraUrl)
        );
      },
      category() {
        return this.ticket
          ? ticketCategory(this.ticket.category)
          : ticketCategory('general');
      },
      customerName() {
        const c = this.ticket && this.ticket.customer;
        return c ? `${c.firstName} ${c.lastName}` : '—';
      },
      refStoreId() {
        return this.ticket && this.ticket.store
          ? this.ticket.store.id
          : this.$store.state.storeId;
      },
      author() {
        const t = this.ticket || {};
        // Prefer the name/avatar captured at creation; fall back to the Auth0
        // enrichment so it renders for older tickets too.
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
      linkedRefs() {
        if (!this.ticket || !this.ticket.references) return [];
        const sid = this.refStoreId;
        return this.ticket.references.map((r) => {
          if (r.kind === 'order') {
            const a = r.order ? r.order.aliasId : null;
            return {
              icon: 'mdi-folder-open',
              label: a ? `#${sid}${a}` : 'Order',
              aliasId: a,
            };
          }
          // Garment: show its order's number and open that order's detail page
          // (the garment lives inside the order).
          const o = r.garment && r.garment.order;
          return {
            icon: 'mdi-tshirt-v',
            label: o ? `#${sid}${o.aliasId}` : 'Garment',
            aliasId: o ? o.aliasId : null,
          };
        });
      },
      ...mapGetters('supportTickets', ['ticketRealtimeEvent']),
    },
    watch: {
      value(open) {
        if (open && this.ticketId) this.load();
        if (!open) this.ticket = null;
      },
      // Live chat: append incoming messages for the open ticket (deduped by id).
      ticketRealtimeEvent(evt) {
        if (!evt || !this.ticket) return;
        if (evt.event === 'ticket_message_updated') {
          if (Number(evt.data.ticketId) !== Number(this.ticket.id)) return;
          const edited = (this.ticket.messages || []).find(
            (m) => m.id === evt.data.messageId
          );
          if (edited) edited.text = evt.data.text;
          return;
        }
        if (evt.event !== 'ticket_message') return;
        if (Number(evt.data.ticketId) !== Number(this.ticket.id)) return;
        const msg = evt.data.message;
        const existing = this.ticket.messages || [];
        if (msg && !existing.some((m) => m.id === msg.id)) {
          this.ticket.messages = [...existing, msg];
        }
      },
    },
    methods: {
      ...mapActions('supportTickets', [
        'fetchStoreTicket',
        'fetchAdminTicket',
        'sendMessage',
        'editMessage',
        'updateTicket',
        'fetchJiraInfo',
      ]),
      statusLabel(key) {
        return ticketStatusLabel(key);
      },
      // Mirrors the backend deeplinks (/support?ticket=id for retailers,
      // /support-tickets?ticket=id for admins). $route.path is already whichever
      // surface this dialog was opened from, and both read ?ticket= on load.
      copyLink() {
        const el = document.createElement('textarea');
        const snack = {
          message: 'Ticket link copied to clipboard',
          color: 'info',
        };
        el.value = `${window.location.origin}${this.$route.path}?ticket=${this.ticket.id}`;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        const selected =
          document.getSelection().rangeCount > 0
            ? document.getSelection().getRangeAt(0)
            : false;
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        if (selected) {
          document.getSelection().removeAllRanges();
          document.getSelection().addRange(selected);
        }
        this.$root.openSnackbar(snack);
      },
      // Open the linked order in a new tab. A global admin (role 'admin') isn't
      // scoped to this retailer, so persist the store id first: the store state
      // hydrates storeId from localStorage on load, so the fresh tab boots
      // authenticated into the store (same key the "Manage" action sets).
      openRef(r) {
        if (!r.aliasId) return;
        const path = `/orders/${this.refStoreId}/${r.aliasId}`;
        if (this.role === 'admin') {
          localStorage.setItem('storeIdLocal', this.refStoreId);
        }
        window.open(this.$router.resolve(path).href, '_blank');
      },
      async load() {
        this.ticket = null;
        this.jira = null;
        const action =
          this.role === 'admin' ? this.fetchAdminTicket : this.fetchStoreTicket;
        this.ticket = await action(this.ticketId);
        // Pull live Jira state for the admin panel when an issue is linked.
        if (this.role === 'admin' && this.ticket && this.ticket.jiraKey) {
          const info = await this.fetchJiraInfo(this.ticket.id);
          if (info && info.deleted) {
            // Issue was removed in Jira: drop the link so the create button
            // returns (the backend already unlinked it).
            this.ticket = { ...this.ticket, jiraKey: null, jiraUrl: null };
            this.jira = null;
            this.$emit('updated', this.ticket);
          } else {
            this.jira = info;
          }
        }
      },
      // After linking to Jira - either a newly created issue or a comment
      // appended to an existing one - keep the live info and stamp the key/url
      // on the local ticket so the panel switches to the linked view. For an
      // appended comment result.url deep-links to that comment.
      onJiraCreated(result) {
        if (!result || !this.ticket) return;
        this.jira = result;
        this.ticket = {
          ...this.ticket,
          jiraKey: result.key,
          jiraUrl: result.url,
        };
        this.$emit('updated', this.ticket);
      },
      async onSend({ text, attachments }) {
        if (!this.ticket) return;
        this.sending = true;
        try {
          const message = await this.sendMessage({
            id: this.ticket.id,
            text,
            attachments,
          });
          if (message) {
            this.ticket.messages = [...(this.ticket.messages || []), message];
          }
        } finally {
          this.sending = false;
        }
      },
      // Patch the edited text in place. The backend also broadcasts
      // ticket_message_updated so anyone else with the ticket open follows.
      async onEditMessage({ id, text }) {
        if (!this.ticket) return;
        await this.editMessage({
          ticketId: this.ticket.id,
          messageId: id,
          text,
        });
        const msg = (this.ticket.messages || []).find((m) => m.id === id);
        if (msg) msg.text = text;
      },
      // Ask before applying: status changes email the ticket creator.
      changeStatus(status) {
        if (!this.ticket || this.ticket.status === status) return;
        this.pendingStatus = status;
        this.showStatusConfirm = true;
      },
      async confirmStatusChange() {
        const status = this.pendingStatus;
        this.showStatusConfirm = false;
        if (!this.ticket || !status) return;
        const updated = await this.updateTicket({
          id: this.ticket.id,
          changes: { status },
        });
        if (updated) {
          this.ticket = {
            ...this.ticket,
            status: updated.status,
            updatedDate: updated.updatedDate,
          };
          this.$emit('updated', this.ticket);
        }
        this.pendingStatus = null;
      },
      async setArchived(archived) {
        if (!this.ticket) return;
        const updated = await this.updateTicket({
          id: this.ticket.id,
          changes: { archived },
        });
        if (updated) {
          this.ticket.archived = archived;
          this.$emit('updated', this.ticket);
          if (archived) this.$emit('input', false);
        }
      },
      // Whole days since the given date; shown in grey next to the date once
      // it's at least a day old (nothing on day 0).
      daysAgoLabel(iso) {
        if (!iso) return '';
        const then = new Date(iso);
        if (isNaN(then.getTime())) return '';
        const days = Math.floor(
          (new Date().getTime() - then.getTime()) / 86400000
        );
        if (days < 1) return '';
        return days === 1 ? '(1 day ago)' : `(${days} days ago)`;
      },
    },
  };
</script>

<style scoped lang="scss">
  .ref-open {
    cursor: pointer;
  }
  .ref-open:hover {
    color: var(--v-primary-base);
  }
  .jira-link {
    color: inherit;
    text-decoration: none;
  }
  .jira-link:hover {
    color: var(--v-primary-base);
  }
  .detail-pane {
    overflow-y: auto;
    height: 100%;
    // border-right: 1px solid rgba(0, 0, 0, 0.08);
  }
  .cat-tag {
    display: inline-flex;
    align-items: center;
    font-size: 0.78rem;
    color: rgba(0, 0, 0, 0.6);
  }
  // Fix the bold label column width so all values line up.
  .meta-list ::v-deep .v-list-item__content.font-weight-bold {
    flex: 0 0 125px;
    max-width: 125px;
  }
  .detail-body::v-deep {
    white-space: pre-wrap;
    line-height: 1.5;
    p {
      margin-bottom: 4px;
    }
  }
  .lightbox-img {
    display: block;
    max-width: 100%;
    max-height: 85vh;
    margin: 0 auto;
    border-radius: 4px;
    cursor: pointer;
  }
  .attach-thumb {
    border-radius: 6px;
    cursor: pointer;
    border: 1px solid rgba(0, 0, 0, 0.1);
    flex: 0 0 auto;
  }
</style>
