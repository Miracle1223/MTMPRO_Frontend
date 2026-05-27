<template>
  <div
    class="vol-area"
    @mouseleave="
      hoverRep = null;
      hoverIdx = null;
    "
  >
    <div class="vol-svg-wrap" ref="wrap">
      <svg
        ref="svg"
        :viewBox="'0 0 ' + W + ' ' + H"
        preserveAspectRatio="none"
        class="vol-svg"
        @mousemove="onSvgMove"
      >
        <defs>
          <linearGradient
            v-for="(b, bi) in bands"
            :key="'g' + bi"
            :id="'volg-' + bi"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" :stop-color="b.color" stop-opacity="0.28" />
            <stop offset="100%" :stop-color="b.color" stop-opacity="0.03" />
          </linearGradient>
        </defs>

        <!-- Y grid -->
        <g v-for="(t, i) in yTicks" :key="'yt' + i">
          <line
            :x1="padL"
            :x2="W - padR"
            :y1="yOf(t)"
            :y2="yOf(t)"
            stroke="rgba(0,0,0,.05)"
            stroke-dasharray="3 4"
          />
          <text
            :x="padL - 8"
            :y="yOf(t) + 3.5"
            font-size="10.5"
            fill="rgba(0,0,0,.38)"
            text-anchor="end"
            font-family="Roboto,sans-serif"
          >
            {{ t }}
          </text>
        </g>

        <!-- Stacked bands (largest at the bottom) -->
        <g
          v-for="(b, bi) in bands"
          :key="'L' + bi"
          :opacity="layerOpacity(b.id)"
          style="transition: opacity 0.15s"
        >
          <path :d="b.area" :fill="'url(#volg-' + bi + ')'" />
          <path
            :d="b.topLine"
            fill="none"
            :stroke="b.color"
            :stroke-width="hoverRep === b.id ? 2.4 : 1.4"
            stroke-linejoin="round"
            stroke-linecap="round"
            style="transition: stroke-width 0.15s"
          />
        </g>

        <!-- Hover crosshair + boundary dots -->
        <g v-if="hoverIdx != null">
          <line
            :x1="xOf(hoverIdx)"
            :x2="xOf(hoverIdx)"
            :y1="padT"
            :y2="padT + innerH"
            stroke="rgba(0,0,0,.2)"
            stroke-width="1"
          />
          <circle
            v-for="(b, bi) in bands"
            :key="'d' + bi"
            :cx="xOf(hoverIdx)"
            :cy="b.topPts[hoverIdx][1]"
            r="3"
            fill="#fff"
            :stroke="b.color"
            stroke-width="1.6"
            :opacity="dotOpacity(b.id)"
          />
        </g>

        <!-- X labels -->
        <text
          v-for="(m, i) in months"
          :key="'xl' + i"
          :x="xOf(i)"
          :y="H - 8"
          font-size="10.5"
          fill="rgba(0,0,0,.5)"
          text-anchor="middle"
          font-family="Roboto,sans-serif"
        >
          {{ m }}
        </text>
      </svg>

      <!-- Tooltip -->
      <div
        v-if="hoverIdx != null"
        class="vol-tip"
        :style="{
          left: tipLeft + 'px',
          top: tipTop + 'px',
          transform: tipFlip ? 'translate(-100%, -50%)' : 'translate(0, -50%)',
        }"
      >
        <div class="vol-tip__title">{{ months[hoverIdx] }}</div>
        <div v-for="b in bandsDisplay" :key="'tr' + b.id" class="vol-tip__row">
          <span class="vol-tip__dot" :style="{ background: b.color }"></span>
          <span class="vol-tip__lbl">{{ firstName(b) }}</span>
          <span class="vol-tip__val">{{ b.series[hoverIdx] }}</span>
        </div>
        <div class="vol-tip__row vol-tip__total">
          <span class="vol-tip__dot" style="background: #e6e3da"></span>
          <span class="vol-tip__lbl">Total</span>
          <span class="vol-tip__val">{{ totals[hoverIdx] }}</span>
        </div>
      </div>
    </div>

    <!-- Legend -->
    <div class="vol-legend">
      <button
        v-for="u in usersDisplay"
        :key="u.id"
        :class="[
          'vol-legend__item',
          hoverRep === u.id ? 'on' : '',
          hoverRep && hoverRep !== u.id ? 'off' : '',
        ]"
        @mouseenter="hoverRep = u.id"
        @mouseleave="hoverRep = null"
      >
        <span class="sw" :style="{ background: u.color }"></span>
        <span class="nm">{{ u.name }}</span>
        <span class="ttl">{{ total(u) }}</span>
      </button>
    </div>
  </div>
</template>

<script>
  export default {
    name: 'VolumeByRepChart',
    props: { months: Array, users: Array },
    data() {
      // svgW tracks the SVG's real pixel width so the viewBox is 1:1 — keeps text
      // and the hover indicator circles round instead of horizontally stretched.
      return {
        hoverRep: null,
        hoverIdx: null,
        tipLeft: 0,
        tipTop: 0,
        tipFlip: false,
        svgW: 760,
      };
    },
    computed: {
      W() {
        return this.svgW;
      },
      H() {
        return 240;
      },
      padL() {
        return 40;
      },
      padR() {
        return 14;
      },
      padT() {
        return 18;
      },
      padB() {
        return 26;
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
      stepX() {
        return this.n > 1 ? this.innerW / (this.n - 1) : 0;
      },

      // Per-month stacked totals.
      totals() {
        const t = new Array(this.n).fill(0);
        (this.users || []).forEach((u) =>
          u.series.forEach((v, i) => {
            t[i] += v || 0;
          })
        );
        return t;
      },
      allMax() {
        return Math.max(...this.totals, 1);
      },
      yMax() {
        return Math.ceil(this.allMax / 5) * 5 || 5;
      },
      yTicks() {
        return [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(this.yMax * t));
      },

      // Pre-computed cumulative bands (largest = bottom, since users come sorted desc).
      bands() {
        if (!this.users || !this.users.length || !this.n) return [];
        const cum = new Array(this.n).fill(0);
        return this.users.map((u) => {
          const topPts = [];
          const botPts = [];
          for (let i = 0; i < this.n; i++) {
            const bottom = cum[i];
            const top = cum[i] + (u.series[i] || 0);
            cum[i] = top;
            botPts.push([this.xOf(i), this.yOf(bottom)]);
            topPts.push([this.xOf(i), this.yOf(top)]);
          }
          return {
            id: u.id,
            name: u.name,
            color: u.color,
            series: u.series,
            topPts,
            area: this.areaPath(topPts, botPts),
            topLine: this.smooth(topPts),
          };
        });
      },

      // Legend + tooltip read top-down to match the stack visually: the bottom
      // band (users[0], largest) appears last. Stacking math stays untouched.
      bandsDisplay() {
        return this.bands.slice().reverse();
      },
      usersDisplay() {
        return (this.users || []).slice().reverse();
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
        return this.padL + i * this.stepX;
      },
      yOf(v) {
        return this.padT + this.innerH - (v / this.yMax) * this.innerH;
      },
      smooth(pts) {
        if (!pts || pts.length < 2) return '';
        let d = `M${pts[0][0]},${pts[0][1]}`;
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[i - 1] || pts[i];
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const p3 = pts[i + 2] || p2;
          const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * 0.6;
          const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * 0.6;
          const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * 0.6;
          const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * 0.6;
          d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
        }
        return d;
      },
      // Closed area between a smooth top edge and a smooth bottom edge.
      areaPath(topPts, botPts) {
        if (!topPts || topPts.length < 2) return '';
        const top = this.smooth(topPts);
        const botRev = this.smooth([...botPts].reverse());
        return `${top} L${botRev.slice(1)} Z`;
      },
      layerOpacity(id) {
        return this.hoverRep && this.hoverRep !== id ? 0.18 : 1;
      },
      dotOpacity(id) {
        return this.hoverRep && this.hoverRep !== id ? 0 : 1;
      },
      onSvgMove(e) {
        const svg = e.currentTarget;
        const rect = svg.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * this.W;
        this.hoverIdx = Math.min(
          this.n - 1,
          Math.max(0, Math.round((x - this.padL) / this.stepX))
        );
        const wrap = this.$refs.wrap;
        if (wrap) {
          const wr = wrap.getBoundingClientRect();
          const xPx =
            rect.left -
            wr.left +
            (this.xOf(this.hoverIdx) / this.W) * rect.width;
          const TIP_W = 168,
            GAP = 22;
          // Sit to the right of the crosshair (with a comfortable margin); flip to
          // the left only when there isn't room on the right.
          if (xPx + GAP + TIP_W > wr.width) {
            this.tipFlip = true;
            this.tipLeft = xPx - GAP;
          } else {
            this.tipFlip = false;
            this.tipLeft = xPx + GAP;
          }
          // Pin vertically to the centre of the chart so it doesn't slide with the mouse.
          this.tipTop = wr.height / 2;
        }
      },
      total(u) {
        return u.series.reduce((s, v) => s + v, 0);
      },
      firstName(u) {
        return u.name.split(' ')[0];
      },
    },
  };
</script>
