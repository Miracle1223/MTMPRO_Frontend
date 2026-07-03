<template>
  <v-dialog :value="value" max-width="450" @input="$emit('input', $event)">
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
  import { ticketStatus } from '@/utils/supportTickets';

  export default {
    name: 'DialogConfirmStatus',
    props: {
      value: { type: Boolean, default: false },
      statusKey: { type: String, default: '' },
      statusLabel: { type: String, default: '' },
      authorName: { type: String, default: '' },
    },
    computed: {
      status() {
        return ticketStatus(this.statusKey);
      },
    },
  };
</script>
