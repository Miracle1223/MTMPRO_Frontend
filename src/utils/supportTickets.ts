// Shared metadata for the support ticketing UI. Mirrors the backend's
// TICKET_STATUSES / TICKET_CATEGORIES. Colors use named Vuetify theme colors
// (see plugins/vuetify.ts) where one matches, hex otherwise.

export interface TicketStatus {
  key: string;
  label: string;
  color: string;
  icon: string;
}

// Kanban columns, in board order. Archive is a separate boolean, not a column.
// One label per status, used identically for admins and retailers.
export const TICKET_STATUSES: TicketStatus[] = [
  {
    key: 'submitted',
    label: 'Submitted',
    color: 'section',
    icon: 'mdi-inbox-arrow-down',
  },
  {
    key: 'in_progress',
    label: 'In Progress',
    color: 'warning',
    icon: 'mdi-flag-variant',
  },
  {
    key: 'pending',
    label: 'Pending',
    color: 'upgrade',
    icon: 'mdi-account-clock',
  },
  {
    key: 'completed',
    label: 'Completed',
    color: 'success',
    icon: 'mdi-check-circle',
  },
];

export const TICKET_CATEGORIES = [
  { key: 'general', label: 'General Support', icon: 'mdi-lifebuoy' },
  { key: 'bug', label: 'Bug', icon: 'mdi-bug' },
  {
    key: 'feature',
    label: 'Feature Suggestion',
    icon: 'mdi-lightbulb-on-outline',
  },
  { key: 'billing', label: 'Billing', icon: 'mdi-receipt-text' },
];

export function ticketStatus(key: string): TicketStatus {
  return (
    TICKET_STATUSES.find((s) => s.key === key) || {
      key,
      label: key,
      color: 'grey',
      icon: 'mdi-circle-small',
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
