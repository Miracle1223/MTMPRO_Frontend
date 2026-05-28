<template>
  <div class="dcard">
    <div class="dcard__hd">
      <h3 style="font-weight: 400">{{ title }}</h3>
      <span class="sub">{{ subtitle }}</span>
      <div class="spacer"></div>
      <div class="div-legend">
        <span class="div-legend__item">
          <span class="div-legend__sw div-legend__sw--under"></span>
          Faster than target
        </span>
        <span class="div-legend__item">
          <span class="div-legend__sw div-legend__sw--over"></span>
          Slower than target
        </span>
      </div>
    </div>

    <card-empty
      v-if="!rows.length"
      icon="mdi-timer-outline"
      title="No status timers configured"
      body="Configure status timers in Settings → Statuses → Status Settings (and per-manufacturer SLAs) to surface average time-in-status vs target here."
      action-label="Manage statuses"
      action-to="/settings?tab=status"
      :min-height="200"
    />

    <div v-else class="div-rows">
      <div
        v-for="row in rows"
        :key="row.key"
        :class="[
          'div-row',
          row.kind === 'header' ? 'div-row--header' : '',
          row.indent ? 'div-row--indent' : '',
        ]"
      >
        <!-- Group header row (sub-grouped per manufacturer) -->
        <template v-if="row.kind === 'header'">
          <div class="div-row__label">
            <span
              class="div-row__swatch"
              :style="{ background: row.swatch }"
            ></span>
            <span class="div-row__name">{{ row.label }}</span>
            <span v-if="row.sub" class="div-row__sub">{{ row.sub }}</span>
          </div>
          <div class="div-row__track div-row__track--header">
            <div class="div-row__center"></div>
          </div>
          <div class="div-row__nums">
            <span class="div-row__head-h">Target</span>
            <span class="div-row__head-h">Actual</span>
            <span
              class="div-row__head-h"
              style="min-width: 56px; text-align: right"
            >
              Δ
            </span>
          </div>
        </template>

        <!-- Data row (status or per-manufacturer sub-row) -->
        <template v-else>
          <div class="div-row__label">
            <span v-if="row.indent" class="div-row__bullet"></span>
            <span
              v-else-if="row.swatch"
              class="div-row__swatch"
              :style="{ background: row.swatch }"
            ></span>
            <span class="div-row__name">{{ row.label }}</span>
          </div>
          <div class="div-row__track">
            <div class="div-row__center"></div>
            <template v-if="deltaClass(row) !== 'exact'">
              <div
                :class="['div-row__fill', 'div-row__fill--' + deltaClass(row)]"
                :style="fillStyle(row)"
              ></div>
              <div
                :class="['div-row__cap', 'div-row__cap--' + deltaClass(row)]"
                :style="capStyle(row)"
              ></div>
            </template>
          </div>
          <div class="div-row__nums">
            <span class="div-row__num div-row__num--target">
              {{ fmtDays(row.target) }}
            </span>
            <span class="div-row__num">{{ fmtDays(row.actual) }}</span>
            <span
              :class="['div-row__delta', 'div-row__delta--' + deltaClass(row)]"
            >
              {{ deltaStr(row) }}
            </span>
          </div>
        </template>
      </div>
    </div>

    <div v-if="rows.length" class="div-axis">
      <span>−12d</span>
      <span>−6d</span>
      <span class="div-axis--target">target</span>
      <span>+6d</span>
      <span>+12d</span>
    </div>
  </div>
</template>

<script>
  // Status Timer Card — "Diverging variance bar" (Option 1 from the
  // Status Timer Cards design). Compares actual time-in-status against the
  // timer configured in store / manufacturer settings.
  // Under target = good (green); over target = bad (red).

  // Demo data matching the design prototype. Replace with backend-driven data
  // once the /dashboard/.../status-timers endpoint is wired up.
  const DEMO_DATA = {
    global: [
      {
        key: 'draft',
        label: 'Draft',
        color: '#a43415',
        target: 1,
        actual: 0.6,
      },
      {
        key: 'ready-review',
        label: 'Ready for Review',
        color: '#517898',
        target: 2,
        actual: 2.6,
      },
      {
        key: 'submitted',
        label: 'Submitted',
        color: '#706d62',
        target: 3,
        actual: 2.2,
      },
      {
        key: 'issue',
        label: 'Issue resolution',
        color: '#954345',
        target: 3,
        actual: 4.4,
      },
    ],
    byMfr: [
      {
        key: 'in-production',
        label: 'In Production',
        color: '#ca8a0a',
        items: [
          { mfr: 'Ravenscroft & Co.', target: 30, actual: 28 },
          { mfr: 'Meridian Atelier', target: 35, actual: 38 },
          { mfr: 'Avesta Camiceria', target: 18, actual: 16 },
          { mfr: 'Sojrn Workshop', target: 40, actual: 47 },
        ],
      },
      {
        key: 'shipped',
        label: 'Shipped',
        color: '#4386a3',
        items: [
          { mfr: 'Ravenscroft & Co.', target: 5, actual: 4 },
          { mfr: 'Meridian Atelier', target: 7, actual: 9 },
          { mfr: 'Avesta Camiceria', target: 3, actual: 3 },
          { mfr: 'Sojrn Workshop', target: 6, actual: 5 },
        ],
      },
    ],
  };

  const MAX_DAYS = 12; // ±12 days fills the divergent bar

  import CardEmpty from './CardEmpty.vue';

  export default {
    name: 'StatusTimerCard',
    components: { CardEmpty },

    props: {
      title: { type: String, default: 'Time in Status vs Target' },
      subtitle: {
        type: String,
        default: 'last 30 days · variance from set timers',
      },
      // Override the demo data with real backend data once available.
      data: { type: Object, default: null },
    },

    computed: {
      source() {
        return this.data || DEMO_DATA;
      },
      // Flatten the two-level structure into one ordered list of rows:
      // first three globals, then each manufacturer group (header + sub-rows),
      // then the last global (Issue resolution).
      rows() {
        const out = [];
        const globals = this.source.global || [];
        const byMfr = this.source.byMfr || [];

        const first3 = globals.slice(0, 3);
        first3.forEach((s) =>
          out.push({
            key: 'g-' + s.key,
            kind: 'data',
            label: s.label,
            target: s.target,
            actual: s.actual,
            swatch: s.color,
          })
        );

        byMfr.forEach((grp) => {
          out.push({
            key: 'h-' + grp.key,
            kind: 'header',
            label: grp.label,
            sub: 'per manufacturer SLA',
            swatch: grp.color,
          });
          (grp.items || []).forEach((it) =>
            out.push({
              key: 'g-' + grp.key + '-' + it.mfr,
              kind: 'data',
              label: it.mfr,
              target: it.target,
              actual: it.actual,
              indent: true,
            })
          );
        });

        const last = globals[3];
        if (last) {
          out.push({
            key: 'g-' + last.key,
            kind: 'data',
            label: last.label,
            target: last.target,
            actual: last.actual,
            swatch: last.color,
          });
        }
        return out;
      },
    },

    methods: {
      fmtDays(n) {
        if (typeof n !== 'number') return n;
        return (Number.isInteger(n) ? n : n.toFixed(1)) + 'd';
      },
      deltaClass(row) {
        const d = (row.actual || 0) - (row.target || 0);
        if (Math.abs(d) < 0.05) return 'exact';
        return d > 0 ? 'over' : 'under';
      },
      deltaStr(row) {
        const d = (row.actual || 0) - (row.target || 0);
        if (Math.abs(d) < 0.05) return '±0';
        const sign = d > 0 ? '+' : '';
        return sign + (Number.isInteger(d) ? d : d.toFixed(1)) + 'd';
      },
      fillStyle(row) {
        const d = (row.actual || 0) - (row.target || 0);
        const pct = Math.min(Math.abs(d) / MAX_DAYS, 1) * 50;
        return d > 0
          ? { left: '50%', width: pct + '%' }
          : { right: '50%', width: pct + '%' };
      },
      capStyle(row) {
        const d = (row.actual || 0) - (row.target || 0);
        const pct = Math.min(Math.abs(d) / MAX_DAYS, 1) * 50;
        return d > 0
          ? { left: `calc(50% + ${pct}%)` }
          : { left: `calc(50% - ${pct}%)` };
      },
    },
  };
</script>

<style lang="scss">
  /* Tokens used here (--timer-*) are scoped to .dash-root so they don't leak.
   These match the Status Timer Cards design's :root tokens. */
  .dash-root {
    --timer-under: #3f7a5a;
    --timer-under-bg: #e7f0e9;
    --timer-over: #b54a36;
    --timer-over-bg: #f6e4de;
    --timer-exact: #706d62;
    --timer-exact-bg: rgba(0, 0, 0, 0.05);
  }

  .dash-root .div-legend {
    display: flex;
    gap: 14px;
    font-size: 0.74rem;
    color: var(--mtm-fg-5);
  }
  .dash-root .div-legend__item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .dash-root .div-legend__sw {
    display: inline-block;
    width: 14px;
    height: 8px;
    border-radius: 2px;
  }
  .dash-root .div-legend__sw--under {
    background: var(--timer-under);
  }
  .dash-root .div-legend__sw--over {
    background: var(--timer-over);
  }

  .dash-root .div-rows {
    display: flex;
    flex-direction: column;
    padding: 6px 20px 4px;
  }
  .dash-root .div-row {
    display: grid;
    grid-template-columns: 220px 1fr 200px;
    align-items: center;
    column-gap: 18px;
    padding: 8px 0;
    border-top: 1px solid var(--mtm-border-1);
  }
  .dash-root .div-row:first-child {
    border-top: none;
  }
  .dash-root .div-row--header {
    background: rgba(0, 0, 0, 0.018);
    padding: 10px 8px;
    margin: 4px -8px 2px;
    border-radius: 4px;
    border-top: none;
  }
  .dash-root .div-row--indent {
    padding: 6px 0;
  }
  .dash-root .div-row--indent .div-row__label {
    padding-left: 28px;
  }

  .dash-root .div-row__label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.88rem;
    color: var(--mtm-fg-1);
    letter-spacing: var(--mtm-ls-tight);
    min-width: 0;
  }
  .dash-root .div-row__swatch {
    width: 9px;
    height: 9px;
    border-radius: 2px;
    flex: 0 0 auto;
  }
  .dash-root .div-row__bullet {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--mtm-fg-6);
    margin-left: 12px;
    flex: 0 0 auto;
  }
  .dash-root .div-row__name {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .dash-root .div-row__sub {
    font-size: 0.72rem;
    color: var(--mtm-fg-5);
    margin-left: 6px;
  }
  .dash-root .div-row--indent .div-row__label {
    font-size: 0.82rem;
    color: var(--mtm-fg-2);
  }

  /* center divergent track */
  .dash-root .div-row__track {
    position: relative;
    height: 22px;
  }
  .dash-root .div-row__track--header {
    height: 10px;
  }
  .dash-root .div-row__center {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 1px;
    background: var(--mtm-fg-1);
    opacity: 0.35;
  }
  .dash-root .div-row__fill {
    position: absolute;
    top: 6px;
    bottom: 6px;
    border-radius: 2px;
  }
  /* Each variance bar fades from softer near the centre axis to fully
     saturated at the tip — emphasises magnitude without adding noise. */
  .dash-root .div-row__fill--under {
    /* under bar extends LEFT from centre: tip is on the left. */
    background: linear-gradient(
      to right,
      var(--timer-under) 0%,
      rgba(63, 122, 90, 0.35) 100%
    );
  }
  .dash-root .div-row__fill--over {
    /* over bar extends RIGHT from centre: tip is on the right. */
    background: linear-gradient(
      to right,
      rgba(181, 74, 54, 0.35) 0%,
      var(--timer-over) 100%
    );
  }
  .dash-root .div-row__cap {
    position: absolute;
    top: 4px;
    bottom: 4px;
    width: 2px;
  }
  .dash-root .div-row__cap--under {
    background: var(--timer-under);
  }
  .dash-root .div-row__cap--over {
    background: var(--timer-over);
  }

  .dash-root .div-row__nums {
    display: grid;
    grid-template-columns: 1fr 1fr auto;
    align-items: baseline;
    font-feature-settings: 'tnum';
    font-size: 0.82rem;
    color: var(--mtm-fg-2);
    gap: 14px;
    text-align: right;
  }
  .dash-root .div-row__num--target {
    color: var(--mtm-fg-5);
  }
  .dash-root .div-row__head-h {
    font-size: 0.66rem;
    letter-spacing: var(--mtm-ls-caps);
    text-transform: uppercase;
    color: var(--mtm-fg-5);
    font-weight: 600;
    text-align: right;
  }
  .dash-root .div-row__delta {
    font-weight: 500;
    min-width: 56px;
    text-align: right;
    padding: 2px 7px;
    border-radius: 3px;
    font-size: 0.78rem;
  }
  .dash-root .div-row__delta--over {
    background: var(--timer-over-bg);
    color: var(--timer-over);
  }
  .dash-root .div-row__delta--under {
    background: var(--timer-under-bg);
    color: var(--timer-under);
  }
  .dash-root .div-row__delta--exact {
    background: var(--timer-exact-bg);
    color: var(--timer-exact);
  }

  /* Bottom axis labels (-12d / -6d / target / +6d / +12d) sit under the
   middle track, aligned with the 220px label and 200px nums columns. */
  .dash-root .div-axis {
    display: flex;
    padding: 0 20px 14px;
    margin-top: 4px;
  }
  .dash-root .div-axis > span {
    display: inline-block;
    font-size: 0.66rem;
    color: var(--mtm-fg-6);
    letter-spacing: var(--mtm-ls-caps);
    text-transform: uppercase;
    font-weight: 600;
  }
  .dash-root .div-axis > span:nth-child(1) {
    margin-left: 238px;
    flex: 1;
    text-align: left;
  }
  .dash-root .div-axis > span:nth-child(2) {
    flex: 1;
    text-align: left;
    padding-left: 6%;
  }
  .dash-root .div-axis > span:nth-child(3) {
    flex: 0 0 auto;
    text-align: center;
    color: var(--mtm-fg-3);
    font-weight: 600;
  }
  .dash-root .div-axis > span:nth-child(4) {
    flex: 1;
    text-align: right;
    padding-right: 6%;
  }
  .dash-root .div-axis > span:nth-child(5) {
    flex: 1;
    text-align: right;
    margin-right: 218px;
  }
</style>
