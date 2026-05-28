<template>
  <div class="vol-area" @mouseleave="hoverMfr = null">
    <svg
      ref="svg"
      :viewBox="'0 0 ' + W + ' ' + H"
      preserveAspectRatio="none"
      class="vol-svg"
    >
      <g v-for="(t, i) in yTicks" :key="'yt' + i">
        <line
          :x1="padL"
          :x2="W - padR"
          :y1="yOf(t)"
          :y2="yOf(t)"
          stroke="rgba(0,0,0,.06)"
          stroke-dasharray="3 4"
        />
        <text
          :x="padL - 6"
          :y="yOf(t) + 3.5"
          font-size="10"
          fill="rgba(0,0,0,.42)"
          text-anchor="end"
          font-family="Roboto,sans-serif"
        >
          {{ t }}
        </text>
      </g>
      <g v-for="col in columns" :key="'col' + col.mi">
        <rect
          v-for="s in col.segs"
          :key="s.id"
          :x="s.x"
          :y="s.y"
          :width="barW"
          :height="s.h"
          :fill="s.color"
          :fill-opacity="hoverMfr && hoverMfr !== s.id ? 0.25 : 0.95"
          style="transition: fill-opacity 0.15s; cursor: pointer"
          @mouseenter="hoverMfr = s.id"
        >
          <title>{{ s.name }}: {{ s.v }}</title>
        </rect>
        <text
          :x="col.x"
          :y="col.totalY"
          font-size="10.5"
          font-weight="600"
          fill="rgba(0,0,0,.7)"
          text-anchor="middle"
          font-family="Roboto,sans-serif"
        >
          {{ col.total }}
        </text>
      </g>
      <text
        v-for="(m, i) in months"
        :key="'xl' + i"
        :x="xOf(i)"
        :y="H - 6"
        font-size="10.5"
        fill="rgba(0,0,0,.5)"
        text-anchor="middle"
        font-family="Roboto,sans-serif"
      >
        {{ m }}
      </text>
    </svg>
    <div class="vol-legend">
      <button
        v-for="mf in mfrs"
        :key="mf.id"
        :class="[
          'vol-legend__item',
          hoverMfr === mf.id ? 'on' : '',
          hoverMfr && hoverMfr !== mf.id ? 'off' : '',
        ]"
        @mouseenter="hoverMfr = mf.id"
        @mouseleave="hoverMfr = null"
      >
        <span class="sw" :style="{ background: mf.color }"></span>
        <span class="nm">{{ mf.name }}</span>
        <span class="ttl">{{ total(mf) }}</span>
      </button>
    </div>
  </div>
</template>

<script>
  export default {
    name: 'VolumeByMfrChart',
    props: { months: Array, mfrs: Array },
    data() {
      // svgW tracks the SVG's real pixel width so the viewBox is 1:1 (no text stretch).
      return { hoverMfr: null, svgW: 720 };
    },
    computed: {
      W() {
        return this.svgW;
      },
      H() {
        return 240;
      },
      padL() {
        return 36;
      },
      padR() {
        return 12;
      },
      padT() {
        return 14;
      },
      padB() {
        return 24;
      },
      innerW() {
        return this.W - this.padL - this.padR;
      },
      innerH() {
        return this.H - this.padT - this.padB;
      },
      n() {
        return this.months ? this.months.length : 0;
      },
      totals() {
        const t = new Array(this.n).fill(0);
        (this.mfrs || []).forEach((m) =>
          m.series.forEach((v, i) => {
            t[i] += v;
          })
        );
        return t;
      },
      yMax() {
        return Math.ceil(Math.max(...this.totals, 1) / 50) * 50 || 50;
      },
      yTicks() {
        return [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(this.yMax * t));
      },
      barW() {
        return this.n ? (this.innerW / this.n) * 0.55 : 0;
      },
      columns() {
        return this.months.map((m, mi) => {
          let cum = 0;
          const segs = (this.mfrs || []).map((mf) => {
            const v = mf.series[mi] || 0;
            const y0 = this.yOf(cum);
            cum += v;
            const y1 = this.yOf(cum);
            return {
              id: mf.id,
              color: mf.color,
              name: mf.name,
              v,
              x: this.xOf(mi) - this.barW / 2,
              y: y1,
              h: Math.max(0, y0 - y1),
            };
          });
          return {
            mi,
            segs,
            total: this.totals[mi],
            totalY: this.yOf(this.totals[mi]) - 6,
            x: this.xOf(mi),
          };
        });
      },
    },
    mounted() {
      this.measure();
      if (typeof ResizeObserver !== 'undefined' && this.$refs.svg) {
        this._ro = new ResizeObserver(() => this.measure());
        this._ro.observe(this.$refs.svg);
      }
      window.addEventListener('resize', this.measure);
    },
    beforeDestroy() {
      if (this._ro) this._ro.disconnect();
      window.removeEventListener('resize', this.measure);
    },
    methods: {
      measure() {
        const w = this.$refs.svg ? this.$refs.svg.clientWidth : 0;
        if (w > 0 && Math.abs(w - this.svgW) > 1) this.svgW = w;
      },
      xOf(i) {
        return this.padL + (this.innerW / this.n) * (i + 0.5);
      },
      yOf(v) {
        return this.padT + this.innerH - (v / this.yMax) * this.innerH;
      },
      total(mf) {
        return mf.series.reduce((s, v) => s + v, 0);
      },
    },
  };
</script>
