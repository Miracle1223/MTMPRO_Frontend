<template>
  <v-dialog
    :value="value"
    max-width="920"
    persistent
    scrollable
    :fullscreen="$vuetify.breakpoint.xsOnly"
    @input="$emit('input', $event)"
  >
    <v-card class="pa-1">
      <v-card-title class="d-flex align-center">
        <v-icon color="primary" class="mr-2">mdi-lifebuoy</v-icon>
        New Support Ticket
        <v-spacer />
        <v-btn icon @click="close" small><v-icon>mdi-close</v-icon></v-btn>
      </v-card-title>

      <v-card-text class="pt-2">
        <v-form ref="form">
          <v-row>
            <!-- Left 3/5: Category, Subject, Description -->
            <v-col cols="12" md="7" class="pr-md-5">
              <v-radio-group
                v-model="category"
                row
                hide-details
                class="mt-0 pt-0"
              >
                <v-radio
                  v-for="c in categoryItems"
                  :key="c.value"
                  :label="c.text"
                  :value="c.value"
                />
              </v-radio-group>

              <v-text-field
                v-model="subject"
                label="Subject"
                placeholder="Briefly summarize the issue"
                outlined
                :rules="[(v) => !!(v && v.trim()) || 'Subject is required']"
                :counter="45"
                maxlength="45"
                class="mt-6"
              />

              <v-card-subtitle class="caps px-0 pt-4 pb-1">
                Description
              </v-card-subtitle>
              <div
                class="tiptap-wrap"
                :class="{
                  'tiptap-wrap--focused': bodyFocused,
                  'tiptap-wrap--error': bodyTouched && bodyIsEmpty,
                }"
                @paste="onPaste"
              >
                <tiptap-vuetify
                  v-model="body"
                  placeholder="Describe what happened. Paste a screenshot directly here to attach it."
                  :extensions="extensions"
                  @focus="bodyFocused = true"
                  @blur="
                    bodyFocused = false;
                    bodyTouched = true;
                  "
                />
              </div>
              <div class="d-flex align-start flex-wrap pt-4 pb-1">
                <v-card-subtitle class="caps px-0 pt-0 pb-1">
                  Attachments — {{ images.length }}/{{ MAX }}
                </v-card-subtitle>
                <v-spacer />
                <span class="caption d-inline-flex align-center">
                  <v-icon small class="mr-1">mdi-content-paste</v-icon>
                  Paste a screenshot
                  <v-chip class="keyboard-hint hint-light mx-1" x-small label>
                    {{ isMac ? '⌘' : 'CTRL' }} + V
                  </v-chip>
                  or browse
                </span>
              </div>
              <div class="d-flex" style="gap: 8px">
                <template v-for="i in MAX">
                  <!-- filled slot -->
                  <div
                    v-if="i - 1 < images.length"
                    :key="'f' + i"
                    class="thumb"
                  >
                    <v-img
                      :src="images[i - 1].url"
                      height="84"
                      class="thumb__img"
                    />
                    <v-btn
                      icon
                      x-small
                      class="thumb__rm"
                      @click="images.splice(i - 1, 1)"
                    >
                      <v-icon x-small>mdi-close</v-icon>
                    </v-btn>
                  </div>
                  <!-- next (active) or empty slot -->
                  <div
                    v-else
                    :key="'e' + i"
                    class="thumb thumb--empty d-flex flex-column align-center justify-center"
                    :class="{ 'thumb--next': i - 1 === images.length }"
                    @click="
                      i - 1 === images.length &&
                        !uploading &&
                        $refs.file.click()
                    "
                  >
                    <v-progress-circular
                      v-if="uploading && i - 1 === images.length"
                      indeterminate
                      size="20"
                      width="2"
                    />
                    <template v-else>
                      <v-icon size="17" color="grey" class="mb-1">
                        {{
                          i - 1 === images.length
                            ? 'mdi-content-paste'
                            : 'mdi-image-plus'
                        }}
                      </v-icon>
                      <span>
                        {{
                          i - 1 === images.length ? 'Paste or browse' : 'Empty'
                        }}
                      </span>
                    </template>
                  </div>
                </template>
              </div>
              <input
                ref="file"
                type="file"
                accept="image/*"
                multiple
                style="display: none"
                @change="onFilePick"
              />
            </v-col>

            <!-- Right 2/5: Reference, Attachments -->
            <v-col cols="12" md="5" class="pl-md-4">
              <!-- <v-card-subtitle class="caps px-0 pt-2 pb-1">
                Reference
              </v-card-subtitle> -->
              <v-card class="background ref-card pb-2" flat>
                <v-card-text>
                  <p class="caption mb-4">
                    If applicable, provide specific references to help us
                    resolve your issue. These are optional, but missing
                    information may add time to resolving your issue.
                  </p>
                  <v-autocomplete
                    v-model="customerId"
                    :items="customers"
                    :loading="loadingCustomers"
                    item-text="_name"
                    item-value="id"
                    label="Customer"
                    prepend-inner-icon="mdi-account-circle-outline"
                    outlined
                    clearable
                    hide-details="auto"
                    class="mb-3"
                    @change="onCustomerChange"
                  />
                  <v-autocomplete
                    v-model="refs"
                    :search-input.sync="refSearch"
                    :items="displayItems"
                    :loading="loadingRefs"
                    :disabled="!customerId"
                    :placeholder="
                      customerId
                        ? 'Search by order or garment number…'
                        : 'Select a customer first'
                    "
                    label="Orders & Garments"
                    prepend-inner-icon="mdi-link-variant"
                    item-text="primary"
                    item-value="value"
                    no-filter
                    outlined
                    multiple
                    small-chips
                    deletable-chips
                    hide-details="auto"
                    class="mb-3"
                  >
                    <template v-slot:item="{ item, attrs, on }">
                      <v-list-item v-if="item.isHeader">
                        <v-list-item-icon class="mt-2 mr-2">
                          <v-icon color="grey darken-2">{{ item.icon }}</v-icon>
                        </v-list-item-icon>

                        <v-list-item-title>
                          <span class="font-weight-bold">
                            {{ item.primary }}
                          </span>
                        </v-list-item-title>
                      </v-list-item>
                      <v-list-item
                        v-else
                        v-bind="attrs"
                        v-on="on"
                        class="py-1"
                        style="height: 42px"
                      >
                        <!-- <v-list-item-icon class="mr-3">
                          <v-icon :color="item.iconColor">
                            {{ item.icon }}
                          </v-icon>
                        </v-list-item-icon> -->
                        <v-list-item-content>
                          <v-list-item-title class="mb-0">
                            {{ item.primary }}
                          </v-list-item-title>
                          <v-list-item-subtitle v-if="item.secondary">
                            <v-card-text class="pa-0 caption grey--text">
                              {{ item.secondary }}
                            </v-card-text>
                          </v-list-item-subtitle>
                        </v-list-item-content>
                      </v-list-item>
                    </template>
                    <template v-slot:selection="{ item, parent }">
                      <v-chip
                        small
                        close
                        class="ma-1"
                        @click:close="parent.selectItem(item)"
                      >
                        <v-icon x-small left :color="item.iconColor">
                          {{ item.icon }}
                        </v-icon>
                        {{ item.primary }}
                      </v-chip>
                    </template>
                  </v-autocomplete>
                  <v-autocomplete
                    v-model="impactedUser"
                    :items="users"
                    :loading="loadingUsers"
                    item-text="name"
                    item-value="name"
                    label="Specific Impacted User"
                    placeholder="Name of the person affected"
                    prepend-inner-icon="mdi-account-alert-outline"
                    outlined
                    clearable
                    hide-details="auto"
                  />
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>

      <modal-buttons
        save-text="Submit Ticket"
        btn-color="primary"
        :loading="saving"
        :disable-btn="!valid"
        @save="submit"
        @cancel="close"
      />
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapActions } from 'vuex';
  import {
    TiptapVuetify,
    Bold,
    Underline,
    ListItem,
    BulletList,
    OrderedList,
    Link,
  } from 'tiptap-vuetify';
  import { TICKET_CATEGORIES } from '@/utils/supportTickets';
  import ModalButtons from '@/components/utility/ModalButtons.vue';
  import checkApp from '@/utils/checkApp';

  export default {
    name: 'NewTicketDialog',
    components: { ModalButtons, TiptapVuetify },
    mixins: [checkApp],
    props: {
      value: { type: Boolean, default: false },
    },
    data() {
      return {
        MAX: 4,
        category: 'general',
        subject: '',
        customerId: null,
        refs: [],
        refSearch: '',
        impactedUser: '',
        body: '',
        bodyTouched: false,
        bodyFocused: false,
        extensions: [Link, Bold, Underline, ListItem, BulletList, OrderedList],
        images: [],
        customers: [],
        refItems: [],
        users: [],
        loadingCustomers: false,
        loadingRefs: false,
        loadingUsers: false,
        uploading: false,
        saving: false,
      };
    },
    computed: {
      storeId() {
        return this.$store.state.storeId;
      },
      categoryItems() {
        return TICKET_CATEGORIES.map((c) => ({ text: c.label, value: c.key }));
      },
      // tiptap stores HTML, so an "empty" body is markup like <p></p>; strip
      // tags to decide whether real text was entered.
      bodyIsEmpty() {
        return !this.body || !this.body.replace(/<[^>]*>/g, '').trim();
      },
      valid() {
        // Only Subject + Description are required; references (incl. customer)
        // are optional.
        return !!(this.subject.trim() && !this.bodyIsEmpty);
      },
      // The picker list. No query → the full grouped list. With a query, filter
      // selectable items and only keep a group header when its group has a
      // match (drop empty headers), with a divider between surviving groups.
      displayItems() {
        const q = (this.refSearch || '').toLowerCase().trim();
        if (!q) return this.refItems;
        const result = [];
        let header = null;
        let headerAdded = false;
        for (const it of this.refItems) {
          if (it.divider) continue;
          if (it.isHeader) {
            header = it;
            headerAdded = false;
            continue;
          }
          const match =
            (it.primary || '').toLowerCase().includes(q) ||
            (it.secondary || '').toLowerCase().includes(q);
          if (!match) continue;
          if (header && !headerAdded) {
            if (result.length) result.push({ divider: true });
            result.push(header);
            headerAdded = true;
          }
          result.push(it);
        }
        return result;
      },
    },
    watch: {
      value(open) {
        if (open) this.reset();
      },
    },
    methods: {
      ...mapActions('supportTickets', ['createTicket', 'uploadAttachment']),
      async reset() {
        this.category = 'general';
        this.subject = '';
        this.customerId = null;
        this.refs = [];
        this.refSearch = '';
        this.impactedUser = '';
        this.body = '';
        this.bodyTouched = false;
        this.bodyFocused = false;
        this.images = [];
        this.refItems = [];
        if (this.$refs.form) this.$refs.form.resetValidation();
        this.loadUsers();
        await this.loadCustomers();
      },
      async loadUsers() {
        this.loadingUsers = true;
        try {
          // Default call excludes blocked users server-side, which matches the
          // ManageUsers "Active Users" tab (it splits purely on `blocked`, not
          // the associate-only isActive flag).
          const resp = await this.$http.get(`/stores/users/${this.storeId}`);
          this.users = (resp.data || []).map((u) => {
            const md = u.user_metadata || {};
            const name = `${md.firstName || ''} ${md.lastName || ''}`.trim();
            return { name: name || u.email };
          });
        } catch (e) {
          this.users = [];
        } finally {
          this.loadingUsers = false;
        }
      },
      async loadCustomers() {
        this.loadingCustomers = true;
        try {
          const resp = await this.$http.get(
            `/customers?storeId=${this.storeId}`
          );
          this.customers = (resp.data || []).map((c) => ({
            ...c,
            _name: `${c.firstName} ${c.lastName}`,
          }));
        } catch (e) {
          this.customers = [];
        } finally {
          this.loadingCustomers = false;
        }
      },
      async onCustomerChange(id) {
        this.refs = [];
        this.refSearch = '';
        this.refItems = [];
        if (!id) return;
        this.loadingRefs = true;
        // Combined picker: the customer's orders (with garment count + date) and
        // their garments (number + type), grouped into two sections. Fetched
        // independently so one failing doesn't blank out the other.
        const items = [];
        try {
          const ordersResp = await this.$http.get(
            `/orders/customer/${this.storeId}/${id}`
          );
          const orders = ordersResp.data || [];
          if (orders.length) {
            items.push({
              value: '__hdr-orders',
              isHeader: true,
              primary: 'Orders',
              icon: 'mdi-folder-open',
              disabled: true,
            });
            orders.forEach((o) => {
              const n = o.garmentCount || 0;
              items.push({
                value: 'order-' + o.id,
                kind: 'order',
                id: o.id,
                primary: `#${this.storeId}${o.aliasId}`,
                secondary: `${n} garment${
                  n === 1 ? '' : 's'
                } · ${this.fmtRefDate(o.createdDate)}`,
                icon: 'mdi-folder-open',
                iconColor: 'section',
              });
            });
          }
        } catch (e) {
          // leave orders out
        }
        try {
          const garmentsResp = await this.$http.get(
            `/garment/wardrobeGarments/${this.storeId}/${id}`
          );
          const garments = garmentsResp.data || [];
          if (garments.length) {
            // Divider between the Orders and Garments groups.
            if (items.length) items.push({ divider: true });
            items.push({
              value: '__hdr-garments',
              isHeader: true,
              primary: 'Garments',
              icon: 'mdi-tshirt-v',
              disabled: true,
            });
            // Garment number = order number + per-order sequence (e.g. #1601-1),
            // consistent with how orders display; customId is an internal uuid.
            const perOrder = {};
            garments.forEach((g) => {
              const oid = g.order ? g.order.id : 0;
              perOrder[oid] = (perOrder[oid] || 0) + 1;
              const alias = g.order ? g.order.aliasId : '';
              const type =
                (g.form && g.form.garmentType && g.form.garmentType.name) ||
                (g.form && g.form.name) ||
                '';
              items.push({
                value: 'garment-' + g.id,
                kind: 'garment',
                id: g.id,
                primary: `#${this.storeId}${alias}-${perOrder[oid]}`,
                secondary: type,
                icon: 'mdi-tshirt-v',
                iconColor: 'primary',
              });
            });
          }
        } catch (e) {
          // leave garments out
        }
        this.refItems = items;
        this.loadingRefs = false;
      },
      fmtRefDate(iso) {
        if (!iso) return '';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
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
      async uploadFiles(files) {
        const room = this.MAX - this.images.length;
        const imgs = files
          .filter((f) => f.type.startsWith('image/'))
          .slice(0, room);
        if (!imgs.length) return;
        this.uploading = true;
        try {
          for (const f of imgs) {
            const result = await this.uploadAttachment(f);
            if (result && result.url) this.images.push(result);
          }
        } finally {
          this.uploading = false;
        }
      },
      async submit() {
        if (!this.valid) return;
        this.saving = true;
        try {
          const me = (this.$auth && this.$auth.user) || {};
          const ticket = await this.createTicket({
            subject: this.subject.trim(),
            body: this.body.trim(),
            category: this.category,
            customerId: this.customerId,
            impactedUser: this.impactedUser.trim() || null,
            // Capture the creator's name/avatar now so it always renders later.
            authorName: me.name || me.nickname || me.email || null,
            authorAvatar: me.picture || null,
            references: this.refs.map((v) => {
              const idx = v.indexOf('-');
              return { kind: v.slice(0, idx), id: Number(v.slice(idx + 1)) };
            }),
            attachments: this.images.map((i) => ({ url: i.url, name: i.name })),
          });
          this.$emit('created', ticket);
          this.$emit('input', false);
        } catch (e) {
          // error snackbar already shown by the store action
        } finally {
          this.saving = false;
        }
      },
      close() {
        this.$emit('input', false);
      },
    },
  };
</script>

<style scoped lang="scss">
  // The Reference card has a tinted (background-colored) surface; match the
  // outlined fields' floating-label notch to it so the label doesn't sit on a
  // mismatched white strip.
  .ref-card::v-deep .v-text-field--outlined .v-label--active {
    background-color: var(--v-background-base);
    padding: 0 4px;
  }
  // Make the tiptap editor read like a Vuetify outlined field: the wrapper owns
  // the outline; hover darkens it, focus turns it primary (2px), error red.
  .tiptap-wrap {
    border: 1px solid rgba(0, 0, 0, 0.38);
    // Match the outlined v-text-field corner radius ($border-radius-root: 6px);
    // clip the inner toolbar/content so their square corners follow the curve.
    border-radius: 6px;
    overflow: hidden;
    transition:
      border-color 0.2s ease,
      box-shadow 0.2s ease;
  }
  // Vuetify outlined fields: 1px default, 2px (color) when focused or in error.
  // The ring must be an OUTER box-shadow, not inset: tiptap's toolbar/content
  // paint opaque backgrounds that would cover an inset ring. 1px border + 1px
  // outer ring of the same color reads as a contiguous 2px outline, no shift.
  .tiptap-wrap:hover {
    border-color: rgba(0, 0, 0, 0.86);
  }
  .tiptap-wrap--focused {
    border-color: var(--v-primary-base);
    box-shadow: 0 0 0 1px var(--v-primary-base);
  }
  // Listed after --focused so error (red) wins when both are active.
  .tiptap-wrap--error {
    border-color: var(--v-error-base);
    box-shadow: 0 0 0 1px var(--v-error-base);
  }
  // Strip tiptap's own outer border/elevation so only the wrapper outline shows.
  .tiptap-wrap::v-deep .tiptap-vuetify-editor {
    border: none !important;
    box-shadow: none !important;
    background: transparent;
  }
  .tiptap-wrap::v-deep .tiptap-vuetify-editor__toolbar .v-toolbar {
    box-shadow: none !important;
  }
  .tiptap-wrap::v-deep .ProseMirror {
    min-height: 120px;
  }
  // Tiles share the row equally (4 across).
  .thumb {
    position: relative;
    flex: 1 1 0;
    min-width: 0;
    height: 84px;
    border-radius: 6px;
    overflow: hidden;
  }
  .thumb__img {
    border-radius: 6px;
    border: 1px solid rgba(0, 0, 0, 0.1);
  }
  .thumb__rm {
    position: absolute;
    top: 2px;
    right: 2px;
    background: rgba(255, 255, 255, 0.85) !important;
  }
  // Fixed slot grid: muted "Empty" placeholders, the next slot is the active
  // "Paste or browse" target.
  .thumb--empty {
    border: 1px dashed rgba(0, 0, 0, 0.18);
    color: rgba(0, 0, 0, 0.32);
    cursor: default;
  }
  .thumb--empty span {
    font-size: 0.6rem;
    line-height: 1.15;
    text-align: center;
    margin-top: 2px;
    padding: 0 4px;
  }
  .thumb--next {
    border-color: rgba(0, 0, 0, 0.45);
    color: rgba(0, 0, 0, 0.6);
    cursor: pointer;
  }
  .thumb--next:hover {
    border-color: var(--v-primary-base);
    color: var(--v-primary-base);
  }
</style>
