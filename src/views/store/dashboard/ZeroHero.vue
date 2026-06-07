<template>
  <div class="zero-hero">
    <div class="zero-hero__art">
      <img :src="artSrc" alt="" />
    </div>
    <div class="zero-hero__main">
      <v-card-subtitle class="caps pa-0 mb-n1">
        Welcome
        <template v-if="userFirstName">, {{ userFirstName }}</template>
      </v-card-subtitle>
      <h2 class="zero-hero__title">
        Let's set up {{ storeName || 'your store' }}.
      </h2>
      <v-card-text class="zero-hero__lede">
        Your dashboard will fill in as you add customers, write orders, and
        submit garments. Three quick steps to get the first data flowing.
      </v-card-text>
      <div class="zero-steps">
        <div
          v-for="(s, i) in steps"
          :key="s.key"
          :class="['zero-step', s.done ? 'zero-step--done' : '']"
        >
          <div
            :class="['zero-step__num', s.done ? 'zero-step__num--done' : '']"
          >
            <v-icon v-if="s.done" size="14" color="#3f7a5a">mdi-check</v-icon>
            <template v-else>{{ i + 1 }}</template>
          </div>
          <div class="zero-step__body">
            <div class="zero-step__label">{{ s.label }}</div>
            <div class="zero-step__hint">{{ s.hint }}</div>
          </div>
          <v-btn
            v-if="!s.done"
            :color="firstIncompleteKey === s.key ? 'primary' : ''"
            :dark="firstIncompleteKey === s.key"
            @click="$emit('go', s.key)"
          >
            <v-icon left size="16">{{ s.icon }}</v-icon>
            {{ s.cta }}
          </v-btn>
          <!-- Completed: keep the "Done" status but still let users jump back
               in to add more (same destination as the original CTA). -->
          <div v-else class="zero-step__done">
            <span class="zero-step__done-label">Done</span>
            <button
              type="button"
              class="zero-step__more"
              @click="$emit('go', s.key)"
            >
              <v-icon size="13" class="mr-1">{{ s.icon }}</v-icon>
              <span class="zero-step__more-text">Add more</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Advanced setup (optional shortcuts for volume stores) -->
      <div class="zero-advanced">
        <div class="zero-advanced__hd">
          <span class="zero-advanced__label">Advanced setup</span>
          <span class="zero-advanced__tag">Optional</span>
          <span class="zero-advanced__hint">
            Powerful shortcuts for stores running at volume — set up anytime.
          </span>
        </div>
        <div
          v-for="a in advancedSteps"
          :key="a.key"
          class="zero-step zero-step--advanced"
        >
          <div class="zero-step__num zero-step__num--adv">
            <v-icon size="13" color="#9c9890">{{ a.icon }}</v-icon>
          </div>
          <div class="zero-step__body">
            <div class="zero-step__label">{{ a.label }}</div>
            <div class="zero-step__hint">{{ a.hint }}</div>
          </div>
          <v-btn @click="$emit('go', a.key)">
            {{ a.cta }}
            <v-icon right size="16">mdi-arrow-right</v-icon>
          </v-btn>
        </div>
      </div>

      <!-- Manual dismiss: a safety valve so stores that don't intend to set up
           the optional advanced features aren't stuck with the hero forever.
           Persisted per user by the parent (Home.vue). -->
      <div class="zero-hero__dismiss-row">
        <button
          type="button"
          class="zero-hero__dismiss"
          @click="$emit('dismiss')"
        >
          <v-icon size="14" class="mr-1">mdi-close</v-icon>
          Hide this checklist
        </button>
      </div>
    </div>
  </div>
</template>

<script>
  // Get-Started hero shown above the dashboard until the three onboarding
  // milestones are met: connected manufacturers, added customers, and at
  // least one order created. Each step gets a checkmark once complete; the
  // first incomplete step gets the primary CTA styling.

  // Resolve the hero art URL once at module load. Webpack hashes the
  // asset filename, so the result is a stable string the bundler caches.
  const ART_SRC = require('@/assets/imgs/brainy.png');

  export default {
    name: 'ZeroHero',

    props: {
      storeName: { type: String, default: '' },
      userFirstName: { type: String, default: '' },
      // { hasManufacturers, hasCustomers, hasOrders }
      setupStatus: {
        type: Object,
        default: () => ({
          hasManufacturers: false,
          hasCustomers: false,
          hasOrders: false,
        }),
      },
    },

    computed: {
      artSrc() {
        return ART_SRC;
      },
      steps() {
        const s = this.setupStatus || {};
        return [
          {
            key: 'suppliers',
            done: !!s.hasManufacturers,
            label: 'Finish adding your suppliers',
            hint: 'Finish adding your manufacturers to customize order forms and automatically copy measurements across garments.',
            cta: 'Add Suppliers',
            icon: 'mdi-factory',
          },
          {
            key: 'customer',
            done: !!s.hasCustomers,
            label: 'Add your first customer',
            hint: 'Capture contact info, measurements, and notes.',
            cta: 'Add Customer',
            icon: 'mdi-account-plus',
          },
          {
            key: 'order',
            done: !!s.hasOrders,
            label: 'Create your first order',
            hint: 'Group garments into an order for a single customer.',
            cta: 'Add Order',
            icon: 'mdi-folder-plus',
          },
        ];
      },
      firstIncompleteKey() {
        return this.steps.find((s) => !s.done)?.key || null;
      },
      advancedSteps() {
        return [
          {
            key: 'link-measurements',
            label: 'Link your measurements',
            hint: 'Automatically copy measurements between garments and manufacturers, so you only enter them once.',
            cta: 'Set up',
            icon: 'mdi-link-variant',
          },
          {
            key: 'style-template',
            label: 'Save a style template',
            hint: 'Pre-load your most popular garment styles in one click when writing a new order.',
            cta: 'Create',
            icon: 'mdi-palette-swatch-outline',
          },
        ];
      },
    },
  };
</script>

<style lang="scss">
  /* Scoped under .dash-root so styles don't leak. */
  .dash-root .zero-hero {
    display: grid;
    grid-template-columns: 280px 1fr;
    gap: 32px;
    background: #fff;
    border: 1px solid var(--mtm-border-2);
    border-radius: 6px;
    padding: 22px 28px;
    margin-bottom: 14px;
  }
  .dash-root .zero-hero__art {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12px;
  }
  .dash-root .zero-hero__art img {
    max-width: 100%;
    height: auto;
    opacity: 0.95;
  }
  .dash-root .zero-hero__main {
    min-width: 0;
  }
  .dash-root .zero-hero__eyebrow {
    font-family: var(--mtm-font-display);
    font-size: var(--mtm-fs-tiny);
    letter-spacing: var(--mtm-ls-caps);
    color: var(--mtm-fg-5);
    text-transform: uppercase;
    margin-bottom: 6px;
    font-weight: 600;
  }
  .dash-root .zero-hero__title {
    font-family: var(--mtm-font-display);
    font-size: 1.4rem;
    font-weight: 400;
    color: var(--mtm-fg-1);
    margin: 0 0 6px;
    letter-spacing: -0.005rem;
  }
  .dash-root .zero-hero__lede {
    /* Defer to standard v-card-text typography; trim horizontal padding so the
     copy aligns with the title and step rows in the hero column. */
    padding-left: 0;
    padding-right: 0;
    padding-top: 0;
    margin-bottom: 6px;
    max-width: 56ch;
  }
  .dash-root .zero-steps {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--mtm-border-2);
  }
  .dash-root .zero-step {
    display: grid;
    grid-template-columns: 28px 1fr auto;
    align-items: center;
    gap: 14px;
    padding: 14px 0;
    border-bottom: 1px solid var(--mtm-border-2);
  }
  .dash-root .zero-step:last-child {
    border-bottom: none;
  }
  .dash-root .zero-step__num {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.04);
    color: var(--mtm-fg-3);
    font-size: 0.78rem;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .dash-root .zero-step__num--done {
    background: #e7f0e9;
    color: #3f7a5a;
  }
  .dash-root .zero-step__body {
    min-width: 0;
  }
  .dash-root .zero-step__label {
    font-size: 0.92rem;
    color: var(--mtm-fg-1);
    font-weight: 500;
    letter-spacing: var(--mtm-ls-tight);
  }
  .dash-root .zero-step--done .zero-step__label {
    color: var(--mtm-fg-3);
    text-decoration: line-through;
    text-decoration-color: rgba(0, 0, 0, 0.18);
  }
  .dash-root .zero-step__hint {
    font-size: 0.76rem;
    color: var(--mtm-fg-5);
    margin-top: 2px;
    line-height: 1.45;
  }
  .dash-root .zero-step__done {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
  }
  .dash-root .zero-step__done-label {
    font-size: 0.76rem;
    color: #3f7a5a;
    font-weight: 600;
    letter-spacing: var(--mtm-ls-caps);
    text-transform: uppercase;
  }
  .dash-root .zero-step__more {
    display: inline-flex;
    align-items: center;
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    font-size: 0.76rem;
    color: var(--mtm-fg-5);
    transition: color 0.15s ease;
  }
  .dash-root .zero-step__more:hover {
    color: var(--mtm-link, #2f6f9f);
  }
  /* Underline the label only on hover — never the leading icon. */
  .dash-root .zero-step__more:hover .zero-step__more-text {
    text-decoration: underline;
  }

  /* ---- Advanced (optional) setup section ---- */
  .dash-root .zero-advanced {
    margin-top: 6px;
    padding-top: 6px;
  }
  .dash-root .zero-advanced__hd {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 4px;
  }
  .dash-root .zero-advanced__label {
    font-family: var(--mtm-font-display);
    font-size: var(--mtm-fs-tiny);
    letter-spacing: var(--mtm-ls-caps);
    color: var(--mtm-fg-5);
    text-transform: uppercase;
    font-weight: 600;
  }
  .dash-root .zero-advanced__tag {
    font-size: 0.66rem;
    letter-spacing: var(--mtm-ls-caps);
    text-transform: uppercase;
    font-weight: 600;
    color: var(--mtm-fg-5);
    background: rgba(0, 0, 0, 0.04);
    border-radius: 3px;
    padding: 1px 6px;
  }
  .dash-root .zero-advanced__hint {
    font-size: 0.74rem;
    color: var(--mtm-fg-5);
    font-style: italic;
  }
  .dash-root .zero-step--advanced {
    opacity: 0.92;
  }

  /* ---- Manual dismiss link ---- */
  .dash-root .zero-hero__dismiss-row {
    display: flex;
    justify-content: flex-end;
    margin-top: 14px;
  }
  .dash-root .zero-hero__dismiss {
    display: inline-flex;
    align-items: center;
    background: none;
    border: none;
    padding: 2px 4px;
    cursor: pointer;
    font-size: 0.78rem;
    letter-spacing: var(--mtm-ls-tight);
    color: var(--mtm-fg-5);
    transition: color 0.15s ease;
  }
  .dash-root .zero-hero__dismiss:hover {
    color: var(--mtm-fg-2);
    text-decoration: underline;
  }
  .dash-root .zero-step__num--adv {
    background: transparent;
    border: 1px dashed var(--mtm-border-3);
    color: var(--mtm-fg-5);
  }

  /* Responsive: drop the art on narrow widths so the steps keep their room. */
  @media (max-width: 1024px) {
    .dash-root .zero-hero {
      grid-template-columns: 1fr;
    }
    .dash-root .zero-hero__art {
      display: none;
    }
  }
</style>
