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
        Append as Comment
        <v-spacer />
        <v-btn icon @click="close">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text class="pt-2">
        <p class="caption mb-4">
          Adds this ticket's details to an existing Jira issue as a comment,
          opening with an @mention so that person is notified.
        </p>
        <v-form>
          <v-autocomplete
            v-model="accountId"
            :items="userItems"
            label="Notify"
            outlined
            hide-details
            class="mb-4"
            :loading="loadingMeta"
          />
          <v-autocomplete
            v-model="issueKey"
            :items="issueItems"
            label="Ready for Dev issue"
            outlined
            hide-details
            :loading="loadingIssues"
            :no-data-text="
              loadingIssues ? 'Loading…' : 'No issues in Ready for Dev'
            "
          />
        </v-form>
      </v-card-text>

      <modal-buttons
        saveText="Append as note"
        :loading="saving"
        :disableBtn="!valid"
        @save="append"
        @cancel="close"
      />
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapActions } from 'vuex';
  import ModalButtons from '@/components/utility/ModalButtons.vue';

  export default {
    name: 'DialogAppendJiraComment',
    components: { ModalButtons },
    props: {
      value: { type: Boolean, default: false },
      ticket: { type: Object, default: null },
    },
    data() {
      return {
        accountId: null,
        issueKey: null,
        users: [],
        issues: [],
        loadingMeta: false,
        loadingIssues: false,
        saving: false,
      };
    },
    computed: {
      valid() {
        return !!(this.accountId && this.issueKey);
      },
      userItems() {
        return this.users.map((u) => ({
          text: u.displayName,
          value: u.accountId,
        }));
      },
      issueItems() {
        return this.issues.map((i) => ({
          text: `${i.key} — ${i.summary}`,
          value: i.key,
        }));
      },
      // The API needs the display name so the mention renders as @Name.
      selectedUserName() {
        const match = this.users.find((u) => u.accountId === this.accountId);
        return match ? match.displayName : '';
      },
    },
    watch: {
      value(open) {
        if (open) this.init();
      },
    },
    methods: {
      ...mapActions('supportTickets', [
        'fetchJiraMeta',
        'fetchJiraReadyIssues',
        'appendJiraComment',
      ]),
      async init() {
        this.accountId = null;
        this.issueKey = null;
        this.loadingMeta = true;
        this.loadingIssues = true;
        // Users come from the same assignable-users list the create modal uses.
        this.fetchJiraMeta()
          .then((meta) => {
            this.users = (meta && meta.users) || [];
          })
          .finally(() => {
            this.loadingMeta = false;
          });
        this.fetchJiraReadyIssues()
          .then((issues) => {
            this.issues = issues || [];
          })
          .catch(() => {
            this.issues = [];
          })
          .finally(() => {
            this.loadingIssues = false;
          });
      },
      async append() {
        if (!this.valid || !this.ticket) return;
        this.saving = true;
        try {
          const result = await this.appendJiraComment({
            id: this.ticket.id,
            payload: {
              issueKey: this.issueKey,
              accountId: this.accountId,
              displayName: this.selectedUserName,
            },
          });
          this.$emit('appended', result);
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
