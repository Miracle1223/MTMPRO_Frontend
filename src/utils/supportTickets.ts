// Shared metadata for the support ticketing UI. Mirrors the backend's
// TICKET_STATUSES / TICKET_CATEGORIES. Colors use named Vuetify theme colors
// (see plugins/vuetify.ts) where one matches, hex otherwise.

export interface TicketStatus {
  key: string;
  label: string;
  color: string;
  icon: string;
  // One-line explanation of what the status means; shown under the admin
  // board's column headings.
  hint: string;
}

// Kanban columns, in board order. Archive is a separate boolean, not a column.
// One label per status, used identically for admins and retailers.
export const TICKET_STATUSES: TicketStatus[] = [
  {
    key: 'submitted',
    label: 'Submitted',
    color: 'section',
    icon: 'mdi-inbox-arrow-down',
    hint: 'Recently arrived',
  },
  {
    key: 'in_progress',
    label: 'In Progress',
    color: 'warning',
    icon: 'mdi-flag-variant',
    hint: 'Research, consideration, or development',
  },
  {
    key: 'pending',
    label: 'Pending',
    color: 'upgrade',
    icon: 'mdi-account-clock',
    hint: 'On hold or requires user response',
  },
  {
    key: 'completed',
    label: 'Completed',
    color: 'success',
    icon: 'mdi-check-circle',
    hint: 'Task complete or code deployed to prod',
  },
];

export const TICKET_CATEGORIES = [
  { key: 'bug', label: 'Bug', icon: 'mdi-bug-outline' },
  { key: 'general', label: 'General Support', icon: 'mdi-help-circle-outline' },
  { key: 'feature', label: 'Suggestion', icon: 'mdi-lightbulb-on-outline' },
  // mdi-receipt-text needs @mdi/font 7; this project is on 6.x.
  { key: 'billing', label: 'Billing', icon: 'mdi-receipt-outline' },
];

export function ticketStatus(key: string): TicketStatus {
  return (
    TICKET_STATUSES.find((s) => s.key === key) || {
      key,
      label: key,
      color: 'grey',
      icon: 'mdi-circle-small',
      hint: '',
    }
  );
}

export function ticketStatusLabel(key: string): string {
  return ticketStatus(key).label;
}

export function ticketCategory(key: string) {
  return (
    TICKET_CATEGORIES.find((c) => c.key === key) || {
      key,
      label: key,
      icon: 'mdi-tag',
    }
  );
}
