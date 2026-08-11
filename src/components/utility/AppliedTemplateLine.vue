<template>
  <div class="applied-template-line" :class="{ 'is-empty': empty }">
    <v-icon size="14" class="mr-2">mdi-palette-swatch-outline</v-icon>
    <!-- Keyed on the text so swapping the template animates: the old name
         leaves upward and the new one arrives from below. out-in, so the two
         never overlap on a single line. -->
    <transition name="applied-template-swap" mode="out-in">
      <span class="text-truncate" :key="label">{{ label }}</span>
    </transition>
  </div>
</template>

<script>
  /**
   * One "style template applied to this garment" line: swatch icon plus the
   * template's name. Shared by the garment card row, the shortcut tiles and
   * the Edit Design section headers, which previously each carried their own
   * copy and had already drifted to different text colours.
   */
  export default {
    name: 'AppliedTemplateLine',
    props: {
      name: { type: String, default: '' },
      /** Renders the placeholder instead, for a garment with no template. */
      empty: { type: Boolean, default: false },
      emptyText: { type: String, default: 'No style template' },
    },
    computed: {
      label() {
        return this.empty ? this.emptyText : this.name;
      },
    },
  };
</script>

<style scoped lang="scss">
  .applied-template-line {
    display: flex;
    align-items: center;
    min-width: 0;
    /* Holds the row open while out-in has neither name mounted, and keeps the
       8px travel from bleeding onto the line above or below. */
    min-height: 1.2rem;
    overflow: hidden;
    /* Explicit, not inherited: in the Edit Design section headers this sits
       inside a v-card-title, which is set in the serif header face. */
    font-family: $body-font-family;
    font-size: 0.75rem;
    /* Matches the manufacturer line above the garment name, so the two
       supporting lines on a card read at the same weight. */
    color: rgba(0, 0, 0, 0.48);
    /* 0.75rem text inherits a 25.6px line box from the body, which is double
       leading on a stacked list. */
    line-height: 1.2rem;
    /* Explicit, so the line is unaffected by the heavier type it sits inside
       when used in a v-card-title. */
    font-weight: 400;
    letter-spacing: normal;
    /* Sibling selector works across instances: scoped styles give every
       instance the same attribute. */
    & + & {
      margin-top: 2px;
    }
    .v-icon {
      color: rgba(0, 0, 0, 0.38);
    }
  }
  /* Neither built-in Vuetify slide-y does this: one enters from above, the
     other leaves downward. This one moves consistently upward. */
  .applied-template-swap-enter-active,
  .applied-template-swap-leave-active {
    transition:
      opacity 0.16s ease,
      transform 0.16s ease;
  }
  .applied-template-swap-enter {
    opacity: 0;
    transform: translateY(8px);
  }
  .applied-template-swap-leave-to {
    opacity: 0;
    transform: translateY(-8px);
  }
  .applied-template-line.is-empty {
    color: rgba(0, 0, 0, 0.38);
    .v-icon {
      color: rgba(0, 0, 0, 0.26);
    }
  }
</style>
