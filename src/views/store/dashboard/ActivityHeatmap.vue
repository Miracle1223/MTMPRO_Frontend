<template>
  <div class="heat">
    <div class="heat__grid">
      <span></span>
      <div v-for="h in hours" :key="h" class="heat__col-label">{{ h }}</div>
      <template v-for="(row, di) in activity">
        <div class="heat__label" :key="'d' + di">{{ days[di] }}</div>
        <div
          v-for="(v, hi) in row"
          :key="di + '-' + hi"
          class="heat__cell"
          :style="{ background: cellColor(v) }"
          :title="days[di] + ' ' + hours[hi] + ' · ' + v + ' activities'"
        ></div>
      </template>
    </div>
    <div class="heat__legend">
      <span>Less</span>
      <span class="sw" style="background: rgba(112, 109, 98, 0.1)"></span>
      <span class="sw" style="background: rgba(112, 109, 98, 0.3)"></span>
      <span class="sw" style="background: rgba(112, 109, 98, 0.55)"></span>
      <span class="sw" style="background: rgba(112, 109, 98, 0.8)"></span>
      <span>More</span>
    </div>
  </div>
</template>

<script>
  export default {
    name: 'ActivityHeatmap',
    props: { activity: Array },
    data() {
      return {
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        hours: ['10a', '11a', '12p', '1p', '2p', '3p', '4p', '5p'],
      };
    },
    computed: {
      max() {
        const flat = (this.activity || []).reduce((a, r) => a.concat(r), []);
        return Math.max(...flat, 1);
      },
    },
    methods: {
      cellColor(v) {
        if (!v) return 'rgba(112,109,98,.06)';
        const a = 0.18 + (v / this.max) * 0.62;
        return `rgba(112,109,98,${a.toFixed(2)})`;
      },
    },
  };
</script>

<style scoped lang="scss">
  /* Self-contained styles so the heatmap renders outside the retailer
   dashboard's global .dash-root styles (e.g. on the global admin dashboard). */
  .heat {
    padding: 4px 18px 14px;
  }
  .heat__grid {
    display: grid;
    grid-template-columns: 32px repeat(8, 1fr);
    gap: 4px;
    align-items: center;
  }
  .heat__cell {
    height: 24px;
    border-radius: 4px;
    background: rgba(112, 109, 98, 0.1);
    position: relative;
  }
  .heat__label {
    font-size: 0.7rem;
    color: var(--mtm-fg-5, rgba(0, 0, 0, 0.48));
    text-align: right;
    padding-right: 4px;
    font-weight: 500;
  }
  .heat__col-label {
    font-size: 0.68rem;
    color: var(--mtm-fg-5, rgba(0, 0, 0, 0.48));
    text-align: center;
    font-feature-settings: 'tnum';
  }
  .heat__legend {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.7rem;
    color: var(--mtm-fg-5, rgba(0, 0, 0, 0.48));
    margin-top: 10px;
    justify-content: flex-end;
  }
  .heat__legend .sw {
    width: 14px;
    height: 10px;
    border-radius: 2px;
    background: rgba(112, 109, 98, 0.1);
  }
</style>
