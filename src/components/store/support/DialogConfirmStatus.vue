<template>
  <v-dialog :value="value" max-width="520" @input="$emit('input', $event)">
    <v-card>
      <v-card-title>Update status</v-card-title>
      <v-card-text class="pt-0">
        Update to
        <v-chip label dark :color="status.color">
          <v-icon x-small left>{{ status.icon }}</v-icon>
          {{ statusLabel }}
        </v-chip>
        and email
        <v-chip label color="grey lighten-4">{{ authorName }}</v-chip>
        ?

        <div class="caption grey--text text--darken-1 mt-5 mb-1">
          Message they receive
          <span v-if="categoryLabel">&middot; {{ categoryLabel }} ticket</span>
        </div>
        <v-sheet color="background" rounded class="pa-3 explainer">
          <v-skeleton-loader v-if="!ticketStatusCopy" type="text@2" />
          <template v-else>{{ emailCopy }}</template>
        </v-sheet>

        <div
          class="notice-info notice-info-text d-flex align-start py-2 px-3 mt-4"
        >
          <v-icon class="mr-2" size="20">mdi-clock-outline</v-icon>
          <div class="explainer">Sends 5 minutes after your last change.</div>
        </div>
      </v-card-text>
      <v-card-actions class="px-4 pb-5 pt-4">
        <v-spacer />
        <v-btn color="primary" @click="$emit('confirm')">
          Update &amp; Email
        </v-btn>
        <v-btn text @click="$emit('input', false)">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapActions, mapGetters } from 'vuex';
  import { ticketStatus, ticketCategory } from '@/utils/supportTickets';

  export default {
    name: 'DialogConfirmStatus',
    props: {
      value: { type: Boolean, default: false },
      statusKey: { type: String, default: '' },
      statusLabel: { type: String, default: '' },
      authorName: { type: String, default: '' },
      category: { type: String, default: '' },
    },
    computed: {
      ...mapGetters('supportTickets', ['ticketStatusCopy']),
      status() {
        return ticketStatus(this.statusKey);
      },
      categoryLabel() {
        return this.category ? ticketCategory(this.category).label : '';
      },
      // Keyed the same way the backend builds it, so no fallback logic here.
      emailCopy() {
        const copy = this.ticketStatusCopy;
        return copy ? copy[`${this.statusKey}|${this.category}`] || '' : '';
      },
    },
    watch: {
      value(open) {
        if (open) this.fetchStatusCopy();
      },
    },
    methods: {
      ...mapActions('supportTickets', ['fetchStatusCopy']),
    },
  };
</script>
