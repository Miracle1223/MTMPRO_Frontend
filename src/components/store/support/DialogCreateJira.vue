<template>
  <v-dialog
    :value="value"
    max-width="500"
    persistent
    :fullscreen="$vuetify.breakpoint.xsOnly"
    @input="$emit('input', $event)"
  >
    <v-card>
      <v-card-title>
        <v-icon color="blue darken-3" class="mr-2">mdi-jira</v-icon>
        Create Jira Ticket
        <v-spacer />
        <v-btn icon @click="close">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text class="pt-2">
        <v-form>
          <v-text-field
            v-model="title"
            label="Title"
            outlined
            hide-details
            class="mb-4"
            :rules="[(v) => !!(v && v.trim()) || 'Title is required']"
          />
          <v-select
            v-model="issueType"
            :items="issueTypeItems"
            label="Issue type"
            outlined
            hide-details
            class="mb-4"
          >
            <template v-slot:item="{ item }">
              <v-icon :color="item.color" size="17" class="mr-2">
                {{ item.icon }}
              </v-icon>
              <span class="opt-label">{{ item.text }}</span>
            </template>
            <template v-slot:selection="{ item }">
              <v-icon :color="item.color" size="17" class="mr-2">
                {{ item.icon }}
              </v-icon>
              <span class="opt-label">{{ item.text }}</span>
            </template>
          </v-select>
          <v-select
            v-model="priorityId"
            :items="priorityItems"
            label="Priority"
            outlined
            hide-details
            class="mb-4"
            clearable
            :loading="loadingMeta"
          >
            <template v-slot:item="{ item }">
              <v-icon :color="item.color" size="17" class="mr-2">
                {{ item.icon }}
              </v-icon>
              <span class="opt-label">{{ item.text }}</span>
            </template>
            <template v-slot:selection="{ item }">
              <v-icon :color="item.color" size="17" class="mr-2">
                {{ item.icon }}
              </v-icon>
              <span class="opt-label">{{ item.text }}</span>
            </template>
          </v-select>
          <v-select
            v-model="assigneeId"
            :items="assigneeItems"
            label="Assignee"
            outlined
            hide-details
            class="mb-4"
            clearable
            :loading="loadingMeta"
          />
        </v-form>
      </v-card-text>

      <modal-buttons
        saveText="Create in Jira"
        :loading="creating"
        :disableBtn="!valid"
        @save="create"
        @cancel="close"
      />
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapActions } from 'vuex';
  import ModalButtons from '@/components/utility/ModalButtons.vue';

  // Approximate Jira issue-type glyphs/colors (feature maps to Jira "Story").
  const TYPE_ICONS = {
    bug: { icon: 'mdi-bug-outline', color: '#E5493A' },
    task: { icon: 'mdi-checkbox-marked-outline', color: '#4BADE8' },
    feature: { icon: 'mdi-bookmark-outline', color: '#65BA43' },
  };

  // Approximate Jira priority glyphs/colors, keyed by lowercased name.
  const PRIORITY_ICONS = {
    critical: { icon: 'mdi-fire', color: '#E5493A' },
    highest: { icon: 'mdi-chevron-double-up', color: '#CD1317' },
    high: { icon: 'mdi-chevron-up', color: '#CE5847' },
    medium: { icon: 'mdi-equal', color: '#E9A100' },
    low: { icon: 'mdi-chevron-down', color: '#4688EC' },
    lowest: { icon: 'mdi-chevron-double-down', color: '#2D6FE0' },
  };

  export default {
    name: 'DialogCreateJira',
    components: { ModalButtons },
    props: {
      value: { type: Boolean, default: false },
      ticket: { type: Object, default: null },
    },
    data() {
      return {
        title: '',
        issueType: null,
        priorityId: null,
        assigneeId: null,
        meta: { issueTypes: [], priorities: [], users: [] },
        loadingMeta: false,
        creating: false,
      };
    },
    computed: {
      valid() {
        return !!(this.title && this.title.trim() && this.issueType);
      },
      issueTypeItems() {
        const types = this.meta.issueTypes.length
          ? this.meta.issueTypes
          : [
              { key: 'bug', name: 'Bug' },
              { key: 'task', name: 'Task' },
              { key: 'feature', name: 'Feature' },
            ];
        return types.map((t) => ({
          text: t.name,
          value: t.key,
          icon: (TYPE_ICONS[t.key] || {}).icon || 'mdi-circle-small',
          color: (TYPE_ICONS[t.key] || {}).color || 'grey',
        }));
      },
      priorityItems() {
        return this.meta.priorities.map((p) => {
          const meta = PRIORITY_ICONS[(p.name || '').toLowerCase()] || {};
          return {
            text: p.name,
            value: p.id,
            icon: meta.icon || 'mdi-circle-small',
            color: meta.color || 'grey',
          };
        });
      },
      assigneeItems() {
        return this.meta.users.map((u) => ({
          text: u.displayName,
          value: u.accountId,
        }));
      },
    },
    watch: {
      value(open) {
        if (open) this.init();
      },
    },
    methods: {
      ...mapActions('supportTickets', ['fetchJiraMeta', 'createJiraIssue']),
      async init() {
        this.title = this.ticket ? this.ticket.subject : '';
        // A Bug support ticket is all but always a Jira Bug, so preselect it.
        // The other categories have no clean 1:1 Jira type, so they stay blank.
        this.issueType =
          this.ticket && this.ticket.category === 'bug' ? 'bug' : null;
        this.priorityId = null;
        this.assigneeId = null;
        this.loadingMeta = true;
        const meta = await this.fetchJiraMeta();
        if (meta) {
          this.meta = meta;
          // Default priority to Medium when present.
          const medium = (meta.priorities || []).find(
            (p) => p.name === 'Medium'
          );
          if (medium) this.priorityId = medium.id;
        }
        this.loadingMeta = false;
      },
      async create() {
        if (!this.valid || !this.ticket) return;
        this.creating = true;
        try {
          const result = await this.createJiraIssue({
            id: this.ticket.id,
            payload: {
              title: this.title.trim(),
              issueType: this.issueType,
              priorityId: this.priorityId || undefined,
              assigneeId: this.assigneeId || undefined,
            },
          });
          this.$emit('created', result);
          this.$emit('input', false);
        } catch (e) {
          // error snackbar already shown by the store action
        } finally {
          this.creating = false;
        }
      },
      close() {
        this.$emit('input', false);
      },
    },
  };
</script>

<style scoped lang="scss">
  // Keep the icon'd option/selection text in line with the field sizing.
  .opt-label {
    font-size: 0.8125rem;
  }
</style>
