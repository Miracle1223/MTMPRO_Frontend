<template>
  <!-- Group tagging for a customer. Lives on the customer profile and on the
       order screen, so it owns its own fetching rather than being fed by a
       parent that happens to have the customer loaded. -->
  <div class="customer-group-tags mx-auto">
    <div v-if="tagsActive" class="d-flex align-center" :class="rowAlign">
      <tags-input
        class="pt-0"
        :class="
          !selectedTags.length
            ? 'tag-input-active-type'
            : 'tag-input-active-add'
        "
        element-id="tags"
        v-model="selectedTags"
        :existing-tags="tags"
        :typeahead="true"
        id-field="id"
        text-field="tag_name"
        @tag-added="onTagAdded"
        @tag-removed="onTagRemoved"
        typeahead-hide-discard
        :delete-on-backspace="false"
        ref="tagsInput"
        @focusout.native="onFocusOut"
        :placeholder="
          !selectedTags.length ? 'search or create a group' : 'add to group'
        "
      ></tags-input>
      <v-icon @click="clearTags" size="16" class="group-close">
        mdi-close
      </v-icon>
    </div>
    <div v-else class="d-flex align-center" :class="rowAlign">
      <tags-input
        v-show="selectedTags.length"
        class="pt-0 tag-input-inactive"
        element-id="tags"
        v-model="selectedTags"
        :existing-tags="tags"
        :typeahead="true"
        id-field="id"
        text-field="tag_name"
        @tag-added="onTagAdded"
        @tag-removed="onTagRemoved"
        typeahead-hide-discard
        :delete-on-backspace="false"
        ref="tagsInput"
      ></tags-input>

      <!-- No colour on the icons: they take the button's, so they match the
           label at rest and darken with it on hover. -->
      <v-btn
        v-if="!selectedTags.length"
        @click="tagsActive = true"
        plain
        x-small
        class="group-btn"
      >
        <v-icon size="18" left class="mr-2">mdi-account-multiple-plus</v-icon>
        add to group
      </v-btn>
      <!-- Icon only once there are chips to sit beside: the label repeats what
           the chips already show, and the row stays short. v-else lives on the
           tooltip so it still pairs with the v-if above. -->
      <v-tooltip v-else bottom>
        <template v-slot:activator="{ on, attrs }">
          <v-btn
            icon
            plain
            x-small
            class="group-btn ml-2"
            v-on="on"
            v-bind="attrs"
            @click="tagsActive = true"
          >
            <v-icon size="18">mdi-account-multiple-plus</v-icon>
          </v-btn>
        </template>
        <span>Add to another group</span>
      </v-tooltip>
    </div>
  </div>
</template>

<script>
  import { mapGetters } from 'vuex';
  import { globalErrorShow } from '@/utils/utils';

  export default {
    name: 'CustomerGroupTags',
    props: {
      customerId: {
        type: [Number, String],
        default: null,
      },
      // The profile centres this under the avatar; the order header does not.
      centered: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        tags: [],
        selectedTags: [],
        preloadedTagIds: new Set(),
        tagsActive: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      rowAlign() {
        return this.centered ? 'justify-center' : '';
      },
    },
    mounted() {
      this.load();
    },
    watch: {
      customerId() {
        this.load();
      },
      //autoselect active tag
      tagsActive(newValue) {
        if (newValue) {
          this.$nextTick(() => {
            // Assuming the input is the first input element within the
            // tags-input component
            const input = this.$refs.tagsInput.$el.querySelector('input');
            if (input) {
              input.focus();
            }
          });
        }
      },
    },
    methods: {
      async load() {
        if (!this.customerId || !this.storeId) {
          return;
        }
        await this.fetchStoreTags();
        await this.seedSelectedTags();
      },
      async fetchStoreTags() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/stores/tags/${vm.storeId}`);
          vm.tags = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      // The customer's own tags are only carried by this endpoint; the order
      // payload's customer does not include them.
      async seedSelectedTags() {
        const vm = this;
        try {
          const resp = await this.$http.get(
            `/customers/api/${vm.customerId}/${vm.storeId}`
          );
          const data = [];
          (resp.data.tags || []).forEach((tag) => {
            const obj = vm.tags.find((t) => t.id == tag.tagId);
            if (obj) {
              data.push(obj);
            }
          });
          // Track which tag IDs are preloaded so we can ignore the tag-added
          // events the child emits when v-model is set programmatically.
          // Without this, every page load fires a spurious "Customer added to
          // group" snackbar (and POST) for each existing tag.
          vm.preloadedTagIds = new Set(data.map((t) => t.id));
          vm.selectedTags = data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      clearTags() {
        this.tagsActive = false;
      },
      // Closes the field when focus leaves it, so clicking away puts the button
      // back rather than leaving an open input behind. Deferred a tick: picking
      // a typeahead suggestion with the mouse blurs the input before the click
      // lands, and closing straight away would cancel the selection. Focus that
      // moved somewhere else inside the field (a tag's remove link) stays open.
      onFocusOut() {
        setTimeout(() => {
          const el = this.$refs.tagsInput && this.$refs.tagsInput.$el;
          if (el && el.contains(document.activeElement)) {
            return;
          }
          this.tagsActive = false;
        }, 150);
      },
      // Wraps fetch with auth headers + keepalive:true so the request survives
      // page refreshes and tab closes (unlike XHR/axios which are cancelled on
      // unload).
      keepaliveFetch(path, { body, ...options } = {}) {
        return fetch(`${process.env.VUE_APP_BASE_API_URL}/${path}`, {
          ...options,
          keepalive: true,
          headers: {
            Authorization: `Bearer ${this.$auth.accessToken}`,
            'X-Device-ID': localStorage.getItem('deviceId') || '',
            'Content-Type': 'application/json',
          },
          ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        }).then((res) => {
          if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
          return res;
        });
      },
      notify(message, color) {
        this.$root.openSnackbar({ message, color });
      },
      async onTagAdded(item) {
        this.tagsActive = false;
        // Skip the tag-added events the child emits while initializing v-model
        // from the customer's existing tags. Each preloaded tag is consumed
        // exactly once so re-adding the same tag after a removal still goes
        // through normally.
        if (item && item.id && this.preloadedTagIds.has(item.id)) {
          this.preloadedTagIds.delete(item.id);
          return;
        }
        try {
          if (item.id) {
            await this.addExistingTagToCustomer(item.id);
          } else {
            const newTagId = await this.createNewTagAndAddToCustomer(item);
            if (!newTagId) {
              this.notify('Cannot add group', 'error');
              return;
            }
            item.id = newTagId;
            await this.fetchStoreTags();
          }
          this.notify('Customer added to group', 'success');
          this.$emit('changed');
        } catch (error) {
          this.notify(error.message || 'Could not add group', 'error');
        }
      },
      async addExistingTagToCustomer(tagId) {
        await this.keepaliveFetch(`customers/tag/${this.customerId}`, {
          method: 'POST',
          body: { tagId },
        });
      },
      async createNewTagAndAddToCustomer(item) {
        const resp = await this.keepaliveFetch(`stores/tags/${this.storeId}`, {
          method: 'POST',
          body: item,
        });
        const data = await resp.json();
        if (data === 'failed') return null;
        await this.keepaliveFetch(`customers/tag/${this.customerId}`, {
          method: 'POST',
          body: { tagId: data.id },
        });
        return data.id;
      },
      async onTagRemoved(item) {
        const vm = this;
        try {
          await this.$http.delete(`/customers/tag/${vm.customerId}/${item.id}`);
          vm.$root.openSnackbar({ message: 'Tag removed', color: 'success' });
          vm.$emit('changed');
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
    },
  };
</script>

<style lang="scss" scoped>
  /* The button and the input swap places in the same slot, so they share one
     type treatment and one box height - otherwise the text jumps size and
     baseline on the way in and out of edit mode. */
  /* min-height holds the box steady across states, but the row inside is only
     20px when no chip is present, and a block child sits at the top of it -
     leaving the field 4px above centre while the chip case (a 28px margin box)
     fills the height and centres itself. Centring the row here makes both
     states land on the same line, so the parent doesn't need a margin to
     correct one of them. Column so the row still stretches full width and
     .justify-center on it keeps working for the centered variant. */
  .customer-group-tags {
    min-height: 28px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .customer-group-tags ::v-deep .group-btn,
  .customer-group-tags ::v-deep input[type='text'] {
    /* 0.78rem is the app's own button size, which the button takes anyway; the
       input is matched to it rather than the other way round. */
    font-size: 0.78rem;
    letter-spacing: 0.32px;
    line-height: 20px;
    height: 20px;
    text-transform: none;
  }
  /* Resting and hover colour for the label and its icon together. No
     transition: the colour should land at once, like the app's field icons. */
  .customer-group-tags ::v-deep .group-btn {
    color: rgba(0, 0, 0, 0.75);
    opacity: 1;
    padding: 0 4px;
    transition: none;
  }
  .customer-group-tags ::v-deep .group-btn:hover {
    color: rgba(0, 0, 0, 0.9);
  }
  /* inherit rather than a grey of its own, so it tracks the label in both
     states. Vuetify fades .v-icon colour over 0.3s by default. */
  .customer-group-tags ::v-deep .group-btn .v-icon {
    color: inherit;
    transition: none;
  }
  /* Plain buttons paint a grey overlay on hover; the colour change is enough. */
  .customer-group-tags ::v-deep .group-btn::before {
    display: none;
  }
  .customer-group-tags ::v-deep .group-close {
    color: rgba(0, 0, 0, 0.5);
    transition: none;
  }
  .customer-group-tags ::v-deep .group-close:hover {
    color: rgba(0, 0, 0, 0.9);
  }
  .tags-input-root::v-deep {
    .tags-input-wrapper-default {
      background: none;
      padding: 0;
      border: none;
      border-radius: inherit;
      box-shadow: none;
    }
    .typeahead-badges {
      margin-bottom: 0;
      position: absolute;
      width: max-content;
      max-width: 500px;
      overflow: hidden;
      white-space: nowrap;
      margin-top: 0;
      > span {
        margin-top: 0;
      }
    }
    .tags-input-badge {
      position: relative;
      /* Flex rather than inline-block: the pill has a fixed 24px height and
         the label's line box is shorter than that, so block layout parked the
         text at the top of the content box and it read as sitting low.
         Centring is done by the box now, so no vertical padding. */
      display: inline-flex;
      align-items: center;
      padding: 0 8px 0 10px !important;
      font-size: 0.82rem;
      font-weight: 400;
      border-radius: 16px;
      /* Split evenly rather than sitting all on the bottom: the same 4px ends
         up between wrapped rows, but the chip now centres in the row instead
         of riding 2px high. */
      margin: 2px 0;
      height: 24px !important;
    }
    /* The library renders the chips as adjacent siblings with no whitespace
       between them, so two groups on one customer run together. Left margin on
       the follower rather than a gap on the wrapper: the wrapper also holds the
       text input and the pill only needs separating from another pill. */
    .tags-input-badge-pill + .tags-input-badge-pill {
      margin-left: 4px;
    }

    .tags-input-badge-selected-default,
    .tags-input-typeahead-item-highlighted-default {
      background: #f2f2f9 !important; //purple 504156
      color: #2d4274 !important;
      a {
        border-bottom: none;
      }
    }
    .tags-input-typeahead-item-default {
      color: #2d4274;
      background-color: #fff;
    }
    a.tags-input-remove {
      /* Horizontal only. The vertical nudges this used to carry were
         correcting for the badge's old block layout; the flex centring above
         places it now, and keeping them would pull it back off-centre. */
      margin-left: 4px;
      margin-right: -4px;
      position: relative;
      /* The library ships top: 0.3em, which the old negative margin happened
         to cancel. Zeroed so flex centring is the only thing positioning it. */
      top: 0;
      border-bottom: none !important;
    }
    .tags-input-remove:before,
    .tags-input-remove:after {
      background: #2d4274;
      opacity: 0.5;
      height: 1px !important;
    }
    .tags-input-remove:hover::before,
    .tags-input-remove:hover::after {
      text-decoration: none !important;
      opacity: 0.8;
    }
    input[type='text'] {
      /* Size and tracking come from the shared rule at the top. */
      padding-left: 6px;
      &::placeholder {
        /* The muted grey the app uses for placeholder text elsewhere, rather
           than this library's own lighter default. */
        color: rgba(0, 0, 0, 0.5);
      }
    }
  }
  .tag-input-inactive::v-deep input {
    display: none;
  }
  .tag-input-active-type::v-deep input {
    width: 162px;
  }
  .tag-input-active-add::v-deep input {
    max-width: 120px;
  }
</style>
