<template>
  <svg class="kpi__spark" viewBox="0 0 100 32" preserveAspectRatio="none">
    <defs>
      <linearGradient :id="gradId" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="color" stop-opacity="0.35" />
        <stop offset="100%" :stop-color="color" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path :d="area" :fill="'url(#' + gradId + ')'" />
    <path
      :d="path"
      fill="none"
      :stroke="color"
      stroke-width="1.5"
      stroke-linejoin="round"
      stroke-linecap="round"
    />
    <circle v-if="lastPt" :cx="lastPt[0]" :cy="lastPt[1]" r="2" :fill="color" />
  </svg>
</template>

<script>
  export default {
    name: 'SparklineSvg',
    props: { data: Array, color: { type: String, default: '#706d62' } },
    computed: {
      path() {
        const d = this.data;
        if (!d || d.length < 2) return '';
        const W = 100,
          H = 32;
        const max = Math.max(...d),
          min = Math.min(...d),
          range = max - min || 1;
        const stepX = W / (d.length - 1);
        const pts = d.map((v, i) => [
          i * stepX,
          H - ((v - min) / range) * (H - 4) - 2,
        ]);
        return pts
          .map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`))
          .join(' ');
      },
      area() {
        const d = this.data;
        if (!d || d.length < 2) return '';
        const W = 100,
          H = 32;
        const max = Math.max(...d),
          min = Math.min(...d),
          range = max - min || 1;
        const stepX = W / (d.length - 1);
        const pts = d.map((v, i) => [
          i * stepX,
          H - ((v - min) / range) * (H - 4) - 2,
        ]);
        const line = pts
          .map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`))
          .join(' ');
        return `${line} L${W},${H} L0,${H} Z`;
      },
      lastPt() {
        const d = this.data;
        if (!d || d.length < 2) return null;
        const W = 100,
          H = 32;
        const max = Math.max(...d),
          min = Math.min(...d),
          range = max - min || 1;
        return [W, H - ((d[d.length - 1] - min) / range) * (H - 4) - 2];
      },
      gradId() {
        return `sg-${this._uid}`;
      },
    },
  };
</script>
