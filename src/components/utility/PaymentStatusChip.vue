<template>
  <v-chip
    x-small
    label
    :color="meta.bg"
    :text-color="meta.text"
    class="payment-status-chip text-uppercase font-weight-medium px-2"
  >
    <!-- A glyph, not a 6px CSS circle: at fractional device pixel ratios that
         box lands on a half pixel and antialiases into a lopsided dot. The
         text rasterizer keeps this one round at any scale. -->
    <v-icon size="14" class="payment-status-chip__dot" :color="meta.dot">
      mdi-circle-medium
    </v-icon>
    {{ meta.label }}
  </v-chip>
</template>

<script>
  /**
   * The payment status pill, shared by the order detail payment card, the
   * Drafts list and the retailer dashboard, which each carried their own copy
   * with different colours and two different labels for the same status.
   * Colours and type follow the Drafts chip, which was the reference.
   *
   * Exported so anything that has to sit alongside a chip and agree with it -
   * the progress bar on the order payment card - reads the colour from here
   * rather than keeping a hex of its own, which is how the copies above drifted
   * apart in the first place.
   */
  export const STATUS_META = {
    open: { label: 'Unpaid', bg: '#edf1f5', dot: '#5b7089', text: '#3f4f61' },
    balance_due: {
      label: 'Partial',
      bg: '#ece3d0',
      dot: '#8a6d2f',
      text: '#6b5526',
    },
    paid: { label: 'Paid', bg: '#e1efe8', dot: '#2f7d5c', text: '#256048' },
    // Not a payment state - "this order has nothing to pay for yet".
    not_started: {
      label: 'Not Started',
      bg: 'rgba(0, 0, 0, 0.06)',
      dot: 'rgba(0, 0, 0, 0.38)',
      text: 'rgba(0, 0, 0, 0.56)',
    },
  };

  export default {
    name: 'PaymentStatusChip',
    props: {
      /**
       * Stored status. Hyphenated spellings ('balance-due') are accepted
       * because the dashboard feed hyphenates what the order table stores
       * with an underscore. Anything unknown falls back to Unpaid.
       */
      status: { type: String, default: 'open' },
    },
    computed: {
      meta() {
        const key = String(this.status || '').replace(/-/g, '_');
        return STATUS_META[key] || STATUS_META.open;
      },
    },
  };
</script>

<style scoped lang="scss">
  .payment-status-chip {
    letter-spacing: 0.03em;
  }
  /* The glyph carries its own line box; collapse it and centre so the dot sits
     on the label's optical centre rather than its baseline. */
  .payment-status-chip__dot {
    flex: 0 0 auto;
    align-self: center;
    line-height: 1;
    margin-left: -4px;
    margin-right: 1px;
    margin-top: 1px;
  }
</style>
