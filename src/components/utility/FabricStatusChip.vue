<template>
  <v-chip
    x-small
    label
    :color="meta.bg"
    :text-color="meta.text"
    class="fabric-status-chip px-2"
  >
    {{ meta.label }}
  </v-chip>
</template>

<script>
  /**
   * Purchase-order status for one fabric, shared by the Fabric Orders table
   * and the fabric chips on a garment row, which previously showed the same
   * four states two different ways - a coloured pill in one place, a bare
   * icon with a tooltip in the other.
   *
   * Labels follow the Fabric Orders table, which was the reference. Note
   * 'Sent' reads as "Submitted": the stored value is the event, the label is
   * the state the user sees.
   *
   * The three coloured states got the same treatment as the theme's own
   * palette (success #458a77 -> #5B7357, error #aa4345 -> #954345): hue kept,
   * lightness down, saturation eased off. Old values are in the comments.
   * Each one also reads better for it - white on the old Sent was 1.95:1.
   */
  const STATUS_META = {
    // Before the fabric reaches a purchase order at all. Quiet by design -
    // it is the resting state for most fabrics, so it must not compete with
    // the ones that need attention.
    Draft: {
      label: 'Draft',
      bg: 'rgba(0, 0, 0, 0.06)',
      text: 'rgba(0, 0, 0, 0.56)',
    },
    Pending: { label: 'Pending', bg: '#b5722a', text: '#fff' }, //e08b2d
    Hold: { label: 'Hold', bg: '#616161', text: '#fff' },
    Sent: { label: 'Submitted', bg: '#6d8b86', text: '#fff' }, //a5bfbb
    Confirmed: { label: 'Confirmed', bg: '#3f6b66', text: '#fff' }, //4e847e
  };

  export default {
    name: 'FabricStatusChip',
    props: {
      /**
       * Stored status. Empty or unknown means the fabric is not on a
       * purchase order yet, which is Draft.
       */
      status: { type: String, default: '' },
    },
    computed: {
      meta() {
        return STATUS_META[this.status] || STATUS_META.Draft;
      },
    },
  };
</script>

<style scoped lang="scss">
  /* Weight set here rather than via a Vuetify utility class: those are
     namespaced under .v-application, so the chip would lose its weight
     anywhere it renders outside that root. */
  .fabric-status-chip {
    font-weight: 400;
    letter-spacing: 0.02em;
  }
</style>
