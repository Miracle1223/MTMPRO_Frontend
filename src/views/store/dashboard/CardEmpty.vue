<template>
  <div class="es" :style="{ minHeight: minHeight + 'px' }">
    <div class="es__ico">
      <v-icon :size="22" color="#9c9890">{{ icon }}</v-icon>
    </div>
    <div class="es__title">{{ title }}</div>
    <div v-if="body" class="es__body">{{ body }}</div>
    <div v-if="$slots.action || actionLabel" class="es__action">
      <slot name="action">
        <router-link
          v-if="actionTo"
          :to="actionTo"
          class="mtm-link es__action-link"
        >
          {{ actionLabel }} →
        </router-link>
        <a
          v-else-if="actionLabel"
          class="mtm-link es__action-link"
          @click="$emit('action')"
        >
          {{ actionLabel }} →
        </a>
      </slot>
    </div>
  </div>
</template>

<script>
  // Reusable empty-state block for dashboard cards. Matches the .es pattern
  // from the Retailer Dashboard Empty design — centered icon in a soft pill,
  // display-font title, muted body, optional link action.
  export default {
    name: 'CardEmpty',
    props: {
      icon: { type: String, default: 'mdi-information-outline' },
      title: { type: String, required: true },
      body: { type: String, default: '' },
      actionLabel: { type: String, default: '' },
      actionTo: { type: [String, Object], default: null },
      minHeight: { type: Number, default: 180 },
    },
  };
</script>

<style lang="scss">
  /* Scoped under .dash-root so we don't leak outside the dashboard surface. */
  .dash-root .es {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 6px;
    padding: 32px 22px;
    color: var(--mtm-fg-5);
  }
  .dash-root .es--inline {
    padding: 0;
  }
  .dash-root .es__ico {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.04);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--mtm-fg-4);
    margin-bottom: 6px;
  }
  /* Custom-component icons (e.g. $fabricIcon) render as inline SVG with no
     fill attribute, which would default to black. Inherit the v-icon's
     color so they match the MDI icons in the same surface. */
  .dash-root .es__ico svg,
  .dash-root .es__ico svg path {
    fill: currentColor;
  }
  /* Same v-card-title type as the dashboard card headings. Colour stays muted
     rather than the standard's near-black: this is placeholder copy, not
     content. */
  .dash-root .es__title {
    font-family: var(--mtm-font-display);
    font-size: 1.5rem;
    color: var(--mtm-fg-2);
    font-weight: 400;
    letter-spacing: 0.01em;
    line-height: 1.15;
  }
  .dash-root .es__body {
    font-size: 0.8rem;
    color: var(--mtm-fg-5);
    max-width: 340px;
    line-height: 1.5;
  }
  .dash-root .es__action {
    margin-top: 10px;
  }
  .dash-root .es__action-link {
    font-size: 0.82rem;
    color: var(--mtm-anchor, var(--v-anchor-base));
    text-decoration: none;
    cursor: pointer;
  }
  .dash-root .es__action-link:hover {
    text-decoration: underline;
  }
</style>
