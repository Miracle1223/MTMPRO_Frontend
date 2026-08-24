<template>
  <!-- Paste is caught on the whole column, not just the textarea: someone who
       has just opened the ticket hits CTRL+V without clicking into the composer
       first. Non-image pastes fall through untouched. -->
  <div class="chat-pane d-flex flex-column" @paste="onPaste">
    <div class="chat-hd px-4 py-3">
      <v-icon small color="primary" class="mr-2">mdi-forum-outline</v-icon>
      <span class="font-weight-medium">Conversation</span>
      <span class="caption ml-3 grey--text">{{ counterpartLabel }}</span>
    </div>

    <div ref="thread" class="chat-thread flex-grow-1 px-4 py-3 custom-scroll">
      <div
        v-if="!messages.length"
        class="chat-empty text-center grey--text py-8"
      >
        <v-icon size="32" color="grey lighten-1">
          mdi-message-text-outline
        </v-icon>
        <div class="mt-2 caption">
          No messages yet.
          <br />
          {{
            role === 'admin'
              ? 'Reach out to the retailer below.'
              : 'Send a message to the support team.'
          }}
        </div>
      </div>

      <template v-for="(m, i) in messages">
        <div
          v-if="showDay(i)"
          :key="'day-' + i"
          class="chat-day text-center my-2"
        >
          <span class="caption grey--text">
            <date-span :date="m.createdDate" />
          </span>
        </div>
        <div :key="i" class="msg d-flex mb-3" :class="{ 'msg--me': isMine(m) }">
          <v-avatar size="28" color="grey lighten-2" class="msg__avatar">
            <v-img v-if="m.authorAvatar" :src="m.authorAvatar" />
            <span v-else class="caption">{{ initials(m) }}</span>
          </v-avatar>
          <div class="msg__body">
            <div class="msg__meta caption grey--text">
              <span class="font-weight-medium">
                {{ senderName(m) }}
              </span>
              <span class="ml-2">{{ fmtTime(m.createdDate) }}</span>
              <v-btn
                v-if="canEdit(m) && editingId !== m.id"
                icon
                x-small
                class="ml-1"
                @click="startEdit(m)"
              >
                <v-icon size="13">mdi-pencil</v-icon>
              </v-btn>
            </div>
            <template v-if="editingId === m.id">
              <v-textarea
                v-model="editDraft"
                rows="2"
                auto-grow
                no-resize
                dense
                hide-details
                outlined
                autofocus
                class="chat-input"
                @keydown.esc="cancelEdit"
                @keydown.enter.exact.prevent="saveEdit(m)"
              />
              <div class="d-flex justify-end mt-1">
                <v-btn text x-small @click="cancelEdit">Cancel</v-btn>
                <v-btn
                  text
                  x-small
                  color="primary"
                  :disabled="!editDraft.trim()"
                  @click="saveEdit(m)"
                >
                  Save
                </v-btn>
              </div>
            </template>
            <template v-else>
              <div v-if="m.text" class="msg__bubble">{{ m.text }}</div>
              <div
                v-if="(m.attachments || []).length"
                class="msg__shots d-flex flex-wrap"
              >
                <v-img
                  v-for="a in m.attachments"
                  :key="a.id || a.url"
                  :src="a.url"
                  width="120"
                  height="90"
                  class="msg__shot"
                  @click="$emit('zoom', a.url)"
                />
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>

    <div class="chat-composer px-3 py-2">
      <div
        v-if="pending.length || uploading"
        class="composer-tray d-flex flex-wrap mb-2"
      >
        <div v-for="(a, i) in pending" :key="a.url" class="tray-thumb">
          <v-img :src="a.url" height="56" width="56" />
          <v-btn
            icon
            x-small
            class="tray-thumb__rm"
            @click="pending.splice(i, 1)"
          >
            <v-icon x-small>mdi-close</v-icon>
          </v-btn>
        </div>
        <div
          v-if="uploading"
          class="tray-thumb tray-thumb--loading d-flex align-center justify-center"
        >
          <v-progress-circular indeterminate size="18" width="2" />
        </div>
      </div>

      <v-textarea
        v-model="draft"
        :placeholder="
          role === 'admin' ? 'Reply to the retailer…' : 'Message support…'
        "
        rows="1"
        auto-grow
        no-resize
        dense
        hide-details
        outlined
        class="chat-input"
        @keydown.enter.exact.prevent="send"
      >
        <!-- v-slot:append is the INNER right slot (renders into
             .v-input__append-inner); append-outer below is the send button. -->
        <template v-slot:append>
          <v-tooltip top>
            <template v-slot:activator="{ on }">
              <v-icon
                class="composer-clip"
                @click="$refs.file.click()"
                v-on="on"
              >
                mdi-image-plus-outline
              </v-icon>
            </template>
            <span>Upload or paste a screenshot</span>
          </v-tooltip>
        </template>
        <template v-slot:append-outer>
          <v-btn
            icon
            color="primary"
            :disabled="!canSend"
            :loading="sending"
            @click="send"
          >
            <v-icon>mdi-send</v-icon>
          </v-btn>
        </template>
      </v-textarea>
      <input
        ref="file"
        type="file"
        accept="image/*"
        multiple
        style="display: none"
        @change="onFilePick"
      />
    </div>
  </div>
</template>

<script lang="ts">
  import { mapActions } from 'vuex';

  export default {
    name: 'TicketChatPanel',
    props: {
      ticket: { type: Object, required: true },
      // 'store' (retailer) or 'admin' (support)
      role: { type: String, default: 'store' },
      sending: { type: Boolean, default: false },
    },
    data() {
      return {
        MAX: 4,
        draft: '',
        pending: [],
        uploading: false,
        editingId: null,
        editDraft: '',
      };
    },
    computed: {
      messages() {
        return this.ticket.messages || [];
      },
      myUserId() {
        return (this.$auth && this.$auth.user && this.$auth.user.sub) || null;
      },
      mySide() {
        return this.role === 'admin' ? 'support' : 'store';
      },
      // A screenshot on its own is a message, so text isn't required as long
      // as something is attached.
      canSend() {
        return (
          !!(this.draft.trim() || this.pending.length) &&
          !this.sending &&
          !this.uploading
        );
      },
      counterpartLabel() {
        if (this.role === 'admin') {
          const c = this.ticket.customer;
          return c ? `with ${c.firstName} ${c.lastName}` : '';
        }
        return 'with Support';
      },
    },
    watch: {
      'messages.length'() {
        this.scrollToBottom();
      },
    },
    mounted() {
      this.scrollToBottom();
    },
    methods: {
      ...mapActions('supportTickets', ['uploadAttachment']),
      isMine(m) {
        return m.fromSide === this.mySide;
      },
      // Support messages always name the sender from their My Support Profile,
      // never "You" - otherwise every admin sees their own name on a colleague's
      // reply, and the admin view stops matching what the retailer sees.
      senderName(m) {
        if (m.fromSide === 'support') return m.authorName || 'Support';
        return this.isMine(m) ? 'You' : m.authorName;
      },
      initials(m) {
        const name =
          m.authorName || (m.fromSide === 'support' ? 'Support' : 'Store');
        return name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0].toUpperCase())
          .join('');
      },
      fmtTime(iso) {
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      },
      fmtDay(iso) {
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
      },
      showDay(i) {
        if (i === 0) return true;
        return (
          this.fmtDay(this.messages[i].createdDate) !==
          this.fmtDay(this.messages[i - 1].createdDate)
        );
      },
      // Mirrors isMessageEditable() on the backend: your own support reply,
      // still editable until the retailer has been emailed about it. The
      // backend re-checks all of this, so this only governs what's shown.
      canEdit(m) {
        if (this.role !== 'admin' || m.fromSide !== 'support') return false;
        if (!m.authorUserId || m.authorUserId !== this.myUserId) return false;
        if (!this.ticket.lastNotifiedAt) return true;
        return new Date(m.createdDate) > new Date(this.ticket.lastNotifiedAt);
      },
      startEdit(m) {
        this.editingId = m.id;
        this.editDraft = m.text;
      },
      cancelEdit() {
        this.editingId = null;
        this.editDraft = '';
      },
      saveEdit(m) {
        const text = this.editDraft.trim();
        if (text && text !== m.text) this.$emit('edit', { id: m.id, text });
        this.cancelEdit();
      },
      onPaste(e) {
        const items = (e.clipboardData && e.clipboardData.items) || [];
        const files = [];
        for (const it of items) {
          if (it.kind === 'file' && it.type.startsWith('image/')) {
            const f = it.getAsFile();
            if (f) files.push(f);
          }
        }
        if (files.length) {
          e.preventDefault();
          this.uploadFiles(files);
        }
      },
      onFilePick(e) {
        this.uploadFiles([...e.target.files]);
        e.target.value = '';
      },
      // Uploads go straight to Cloudinary; the message then just carries the
      // returned urls, same as the New Ticket dialog does.
      async uploadFiles(files) {
        const room = this.MAX - this.pending.length;
        const imgs = files
          .filter((f) => f.type.startsWith('image/'))
          .slice(0, room);
        if (!imgs.length) return;
        this.uploading = true;
        try {
          for (const f of imgs) {
            const result = await this.uploadAttachment(f);
            if (result && result.url) this.pending.push(result);
          }
        } catch (e) {
          // error snackbar already shown by the store action
        } finally {
          this.uploading = false;
        }
      },
      send() {
        if (!this.canSend) return;
        this.$emit('send', {
          text: this.draft.trim(),
          attachments: this.pending.map((a) => ({ url: a.url, name: a.name })),
        });
        this.draft = '';
        this.pending = [];
      },
      scrollToBottom() {
        this.$nextTick(() => {
          const el = this.$refs.thread;
          if (el) el.scrollTop = el.scrollHeight;
        });
      },
    },
  };
</script>

<style scoped lang="scss">
  .chat-pane {
    height: 100%;
    background: #fafafa;
    border-left: 1px solid rgba(0, 0, 0, 0.08);
  }
  .chat-hd {
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
    background: #fff;
  }
  .chat-thread {
    overflow-y: auto;
    min-height: 240px;
  }
  .msg {
    align-items: flex-start;
  }
  .msg__avatar {
    margin-right: 8px;
  }
  .msg__body {
    max-width: 78%;
  }
  .msg__bubble {
    margin-top: 2px;
    padding: 8px 12px;
    border-radius: 10px;
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.08);
    font-size: 0.85rem;
    white-space: pre-wrap;
    word-break: break-word;
  }
  .msg--me {
    flex-direction: row-reverse;
  }
  .msg--me .msg__avatar {
    margin-right: 0;
    margin-left: 8px;
  }
  .msg--me .msg__meta {
    text-align: right;
  }
  .msg--me .msg__bubble {
    background: var(--v-primary-base);
    border-color: var(--v-primary-base);
    color: #fff;
  }
  .msg__shots {
    gap: 6px;
    margin-top: 4px;
  }
  .msg--me .msg__shots {
    justify-content: flex-end;
  }
  .msg__shot {
    flex: 0 0 auto;
    border-radius: 10px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    cursor: pointer;
  }
  .chat-composer {
    border-top: 1px solid rgba(0, 0, 0, 0.08);
    background: #fff;
  }
  .composer-tray {
    gap: 6px;
  }
  .tray-thumb {
    position: relative;
    width: 56px;
    height: 56px;
    border-radius: 6px;
    overflow: hidden;
    border: 1px solid rgba(0, 0, 0, 0.12);
  }
  .tray-thumb--loading {
    border-style: dashed;
  }
  .tray-thumb__rm {
    position: absolute;
    top: 0;
    right: 0;
    background: rgba(255, 255, 255, 0.85) !important;
  }
  .chat-input {
    font-size: 0.85rem;
  }
  // A global rule pins dense outlined fields to height:36px, which blocks
  // auto-grow. Let the slot grow with content (the global min-height keeps the
  // single-line size).
  .chat-input::v-deep .v-input__slot {
    height: auto !important;
  }
  // Keep the send button aligned to the bottom as the textarea auto-grows.
  .chat-input::v-deep .v-input__append-outer {
    align-self: flex-end;
    margin: 0 0 2px 8px;
  }
  // Without this the clip sits 8px above the centre of the placeholder's line:
  // append-inner is flex-start aligned while the textarea's line box is 28px
  // tall, so the 19px icon starts well above the text. Offset the icon rather
  // than .v-input__append-inner, which style.scss pins to margin-top: 6px
  // !important through a six-class selector that a scoped override cannot
  // outrank. Relative, so the field's own box is untouched.
  .composer-clip {
    position: relative;
    top: 8px;
    cursor: pointer;
  }
</style>
