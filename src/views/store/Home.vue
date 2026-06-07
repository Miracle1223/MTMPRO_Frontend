<template>
  <div class="dash-root">
    <!-- Error -->
    <div v-if="loadError" class="dash-error">
      <v-alert type="error" outlined class="ma-4">{{ loadError }}</v-alert>
    </div>

    <!-- Dashboard. While loading we render nothing here: the app's global
         logo loader (InternalApp's v-overlay, driven by setLoading) covers
         the screen until the data arrives. -->
    <v-container v-else-if="!loading" class="page page--dash">
      <!-- ================================================================
           BETA NOTICE
      ================================================================ -->
      <div class="beta-notice">
        <v-icon size="18" color="#3e5e7c" class="mr-2">
          mdi-information-outline
        </v-icon>
        This dashboard is currently in beta and is only available to Admin and
        Owner users. We'd love your feedback as we iterate.
      </div>

      <!-- ================================================================
           HEADER
      ================================================================ -->
      <div class="dash-hd">
        <div>
          <div class="dash-hd__title">Dashboard</div>
          <div class="dash-hd__sub">{{ dateRangeLabel }}</div>
        </div>
        <div class="dash-hd__spacer"></div>
        <!-- Reorder gear: opens a draggable list of dashboard sections.
             Sits immediately to the left of the date-range segmented
             control to mirror the "table-tools" placement users see on
             Garments / Orders. -->
        <v-menu
          v-model="isReorderMenuOpen"
          :close-on-content-click="false"
          transition="slide-y-transition"
          offset-y
          bottom
          left
          z-index="11"
          content-class="dash-section-reorder-menu"
        >
          <template v-slot:activator="{ on, attrs }">
            <button
              type="button"
              aria-label="Reorder dashboard sections"
              v-bind="attrs"
              v-on="on"
              id="dashboard-reorder-gear"
              class="dash-hd__gear"
            >
              <v-icon size="18" color="grey darken-1">mdi-cog</v-icon>
            </button>
          </template>
          <v-card class="dash-section-reorder">
            <v-card-text class="caption pb-0 px-5">
              Reorder Dashboard Sections
            </v-card-text>
            <v-list class="padded pt-1" dense>
              <draggable
                :list="sectionOrder"
                animation="200"
                handle=".handle"
                force-fallback="true"
                chosen-class="sortable-chosen"
                ghost-class="sortable-ghost"
                drag-class="sortable-drag"
                @end="onSectionDragEnd"
              >
                <v-list-item
                  v-for="(s, i) in sectionOrder"
                  :key="s.id"
                  dense
                  class="pl-1 pr-2 py-4 filter-item column-item"
                  :class="!i ? 'mt-1' : ''"
                >
                  <v-icon
                    class="handle move mr-2"
                    color="grey"
                    size="20"
                    @click.stop
                  >
                    mdi-drag-vertical
                  </v-icon>
                  <v-list-item-content>
                    <v-list-item-title>{{ s.label }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </draggable>
            </v-list>
          </v-card>
        </v-menu>
        <div class="seg" role="tablist">
          <button
            v-for="r in RANGES"
            :key="r.key"
            :class="['seg__btn', range === r.key ? 'seg__btn--on' : '']"
            @click="changeRange(r.key)"
          >
            {{ r.label }}
          </button>
        </div>
      </div>

      <!-- ================================================================
           GET STARTED HERO (shown until setup is complete)
      ================================================================ -->
      <zero-hero
        v-if="!isSetupComplete && !heroDismissed"
        :store-name="storeName"
        :user-first-name="userFirstName"
        :setup-status="setupStatus"
        @go="onZeroHeroAction"
        @dismiss="onZeroHeroDismiss"
      />

      <!-- ================================================================
           REORDERABLE SECTIONS

           Everything inside .dash-sections is a flex column where each
           direct child carries its own CSS `order` from sectionStyle(id).
           Drag interactions in the header's reorder dropdown mutate
           this.sectionOrder, which is persisted per user to localStorage
           and read back on mount. DOM source order is the fallback for
           any section the user hasn't customised.
      ================================================================ -->
      <div class="dash-sections">
        <!-- ================================================================
           RECENT ORDERS STRIP
      ================================================================ -->
        <div
          class="dash-section ro-strip"
          :style="sectionStyle('recent-orders')"
        >
          <div class="ro-strip__hd">
            <h3>RECENT ORDERS</h3>
            <div class="spacer"></div>
            <span class="sub" v-if="recentOrders.length">
              last {{ rangeDays }}d · {{ recentOrders.length }} orders shown
            </span>
            <a
              v-if="recentOrders.length"
              class="mtm-link"
              @click="$router.push('/store/orders')"
            >
              View all orders
            </a>
          </div>
          <card-empty
            v-if="!recentOrders.length"
            icon="mdi-cart-outline"
            title="No recent orders yet"
            body="Orders you create will surface here as a horizontal strip so you can jump back to them quickly."
            action-label="Create an order"
            action-to="/orders"
            :min-height="180"
          />
          <div v-else class="ro-scroller">
            <div
              v-for="o in recentOrders"
              :key="o.id"
              class="ro-card"
              @click="$router.push(`/orders/${storeId}/${o.aliasId}`)"
            >
              <div class="ro-card__top">
                <span class="ro-card__alias">
                  {{ o.alias }}
                  <span
                    v-if="o.rushCount > 0"
                    class="rush"
                    :title="`${o.rushCount} rush garment${
                      o.rushCount === 1 ? '' : 's'
                    }`"
                  >
                    <v-icon size="12" color="error">mdi-timer-outline</v-icon>
                  </span>
                </span>
                <span :class="`inv-pill inv-pill--${invoiceClass(o.invoice)}`">
                  <span class="dot"></span>
                  {{ invoiceLabel(o.invoice) }}
                </span>
              </div>
              <div class="ro-card__cust">{{ o.customer }}</div>
              <div class="ro-card__meta">
                <span class="mini-avatar">
                  <img v-if="o.repPicture" :src="o.repPicture" :alt="o.rep" />
                  <template v-else>{{ initials(o.rep) }}</template>
                </span>
                <span>{{ o.rep }}</span>
                <span class="dot-sep"></span>
                <span>{{ shortDate(o.created) }}</span>
              </div>
              <div class="ro-card__summary">
                <span class="units">
                  {{ o.units }} item{{ o.units !== 1 ? 's' : '' }}
                </span>
                {{ o.summary }}
              </div>
              <div class="ro-card__bottom">
                <div class="ro-card__amount-row">
                  <span class="ro-card__amount">{{ fmtMoney(o.amount) }}</span>
                  <span
                    v-if="o.balance > 0 && o.invoice === 'balance-due'"
                    class="ro-card__balance"
                  >
                    {{ fmtMoney(o.balance) }} due
                  </span>
                </div>
                <span class="ro-card__open" aria-hidden="true">
                  <v-icon size="15">mdi-arrow-top-right</v-icon>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="dash-section" :style="sectionStyle('performance')">
          <!-- ================================================================
           PERFORMANCE
      ================================================================ -->
          <div class="section-hd">
            <span class="section-hd__label">Performance</span>
            <span class="section-hd__sub">
              Last {{ rangeDays }} days · vs previous period
            </span>
          </div>

          <!-- KPI Strip -->
          <div class="kpi-row" v-if="kpis">
            <!-- Revenue -->
            <div class="kpi">
              <div class="kpi__label">Revenue</div>
              <div class="kpi__value">
                <sup>$</sup>
                {{ compactK(kpis.revenue.value) }}
              </div>
              <div class="kpi__row2">
                <div>
                  <kpi-delta :value="kpis.revenue.deltaPct" unit="%" />
                  <div class="kpi__sub">
                    <template v-if="kpis.revenue.deltaPct == null">
                      No prior period
                    </template>
                    <template v-else>
                      vs ${{ compactK(kpis.revenue.prev) }} prev
                    </template>
                  </div>
                </div>
                <sparkline-svg :data="last8(trend.revThis)" color="#458a77" />
              </div>
            </div>

            <!-- Orders -->
            <div class="kpi">
              <div class="kpi__label">Orders</div>
              <div class="kpi__value">{{ kpis.orders.value }}</div>
              <div class="kpi__row2">
                <div>
                  <kpi-delta :value="kpis.orders.deltaPct" unit="%" />
                  <div class="kpi__sub">
                    <template v-if="kpis.orders.deltaPct == null">
                      No prior period
                    </template>
                    <template v-else>vs {{ kpis.orders.prev }} prev</template>
                  </div>
                </div>
                <sparkline-svg :data="last8(trend.ordThis)" color="#517898" />
              </div>
            </div>

            <!-- AOV -->
            <div class="kpi">
              <div class="kpi__label">Avg Order Value</div>
              <div class="kpi__value">
                <sup>$</sup>
                {{ (kpis.aov.value || 0).toLocaleString() }}
              </div>
              <div class="kpi__row2">
                <div>
                  <kpi-delta :value="kpis.aov.deltaPct" unit="%" />
                  <div class="kpi__sub">
                    <template v-if="kpis.aov.deltaPct == null">
                      No prior period
                    </template>
                    <template v-else>
                      vs ${{ (kpis.aov.prev || 0).toLocaleString() }} prev
                    </template>
                  </div>
                </div>
                <sparkline-svg :data="last8(trend.revThis)" color="#706d62" />
              </div>
            </div>

            <!-- Remake Rate (current period) -->
            <div class="kpi" v-if="kpis.remakeRate">
              <div class="kpi__label">Remake Rate</div>
              <div class="kpi__value">
                {{ (kpis.remakeRate.value || 0).toFixed(1) }}
                <sup>%</sup>
              </div>
              <div class="kpi__row2">
                <div>
                  <kpi-delta
                    :value="kpis.remakeRate.deltaPts"
                    unit="pts"
                    lower-is-better
                  />
                  <div class="kpi__sub">
                    <template v-if="kpis.remakeRate.deltaPts == null">
                      No prior period
                    </template>
                    <template v-else>
                      {{ kpis.remakeRate.count }} of
                      {{ kpis.remakeRate.total }} garments
                    </template>
                  </div>
                </div>
              </div>
            </div>

            <!-- Repeat Order Rate (lifetime) -->
            <div class="kpi" v-if="kpis.repeatRate">
              <div class="kpi__label">Repeat Order Rate</div>
              <div class="kpi__value">
                {{ (kpis.repeatRate.value || 0).toFixed(1) }}
                <sup>%</sup>
              </div>
              <div class="kpi__row2">
                <div class="kpi__sub" style="margin-top: 4px">
                  {{ kpis.repeatRate.sub }} · lifetime
                </div>
              </div>
            </div>
          </div>

          <!-- Revenue Trend Chart -->
          <div style="margin-bottom: 14px">
            <div class="dcard">
              <div class="dcard__hd">
                <h3>Revenue &amp; Volume Trend</h3>
                <span class="sub">12 months · this year vs last year</span>
                <div class="spacer"></div>
                <div
                  :class="[
                    'micro-tabs',
                    !hasTrendData ? 'micro-tabs--disabled' : '',
                  ]"
                >
                  <button
                    :class="trendMode === 'revenue' ? 'on' : ''"
                    @click="trendMode = 'revenue'"
                  >
                    Revenue
                  </button>
                  <button
                    :class="trendMode === 'orders' ? 'on' : ''"
                    @click="trendMode = 'orders'"
                  >
                    Orders
                  </button>
                  <button
                    :class="trendMode === 'garments' ? 'on' : ''"
                    @click="trendMode = 'garments'"
                  >
                    Garments
                  </button>
                  <button
                    :class="trendMode === 'combined' ? 'on' : ''"
                    @click="trendMode = 'combined'"
                  >
                    Combined
                  </button>
                </div>
              </div>

              <card-empty
                v-if="!hasTrendData"
                icon="mdi-chart-line"
                title="No revenue recorded yet"
                body="Your monthly revenue, orders, and garments trend will plot here once orders are recorded."
                :min-height="220"
              />
              <div v-else class="trend" ref="trendWrap">
                <div class="trend__legend">
                  <template v-if="trendMode === 'combined'">
                    <span v-for="s in trendCombined" :key="'lg' + s.key">
                      <span
                        class="swatch"
                        :style="{ background: s.color }"
                      ></span>
                      {{ s.label }}
                    </span>
                    <span style="flex: 1"></span>
                    <span
                      style="color: rgba(0, 0, 0, 0.48); font-size: 0.74rem"
                    >
                      Dashed = last yr · revenue scaled separately
                    </span>
                  </template>
                  <template v-else>
                    <span>
                      <span
                        class="swatch"
                        :style="{ background: trendSeries.color }"
                      ></span>
                      This year
                    </span>
                    <span>
                      <span class="swatch" style="background: #cdcdc6"></span>
                      Last year
                    </span>
                    <span style="flex: 1"></span>
                    <span
                      style="color: rgba(0, 0, 0, 0.48); font-size: 0.74rem"
                    >
                      Hover to inspect
                    </span>
                  </template>
                </div>

                <svg
                  class="trend__svg"
                  :viewBox="`0 0 ${SVG_W} ${SVG_H}`"
                  preserveAspectRatio="none"
                  ref="trendSvg"
                  @mousemove="onTrendMove"
                  @mouseleave="trendHover = null"
                >
                  <defs>
                    <linearGradient id="dash-ag" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        :stop-color="trendSeries.color"
                        stop-opacity="0.30"
                      />
                      <stop
                        offset="100%"
                        :stop-color="trendSeries.color"
                        stop-opacity="0.02"
                      />
                    </linearGradient>
                  </defs>

                  <!-- Y grid -->
                  <g v-for="(t, i) in yTicks" :key="`yt${i}`">
                    <line
                      :x1="padL"
                      :x2="SVG_W - padR"
                      :y1="tY(t)"
                      :y2="tY(t)"
                      stroke="rgba(0,0,0,.06)"
                      stroke-dasharray="3 4"
                    />
                    <text
                      v-if="trendMode !== 'combined'"
                      :x="padL - 8"
                      :y="tY(t) + 4"
                      font-size="10.5"
                      fill="rgba(0,0,0,.42)"
                      text-anchor="end"
                      font-family="Roboto,sans-serif"
                    >
                      {{ trendSeries.short(t) }}
                    </text>
                  </g>

                  <!-- X labels -->
                  <text
                    v-for="(m, i) in trend.months"
                    :key="`xl${i}`"
                    :x="padL + i * stepX"
                    :y="SVG_H - 8"
                    font-size="10.5"
                    fill="rgba(0,0,0,.48)"
                    text-anchor="middle"
                    font-family="Roboto,sans-serif"
                  >
                    {{ m }}
                  </text>

                  <!-- ===== Single-series view (Revenue / Orders / Garments) ===== -->
                  <g v-if="trendMode !== 'combined'">
                    <!-- Last year dashed -->
                    <path
                      :d="pathPrev"
                      fill="none"
                      :stroke="trendSeries.deepColor"
                      stroke-opacity="0.45"
                      stroke-width="1.4"
                      stroke-dasharray="4 5"
                    />
                    <!-- This year fill + line -->
                    <path :d="areaNow" fill="url(#dash-ag)" />
                    <path
                      :d="pathNow"
                      fill="none"
                      :stroke="trendSeries.color"
                      stroke-width="2.2"
                      stroke-linejoin="round"
                      stroke-linecap="round"
                    />

                    <!-- Hover crosshair -->
                    <g v-if="trendHover && ptsNow.length">
                      <line
                        :x1="ptsNow[trendHover.idx][0]"
                        :x2="ptsNow[trendHover.idx][0]"
                        :y1="padT"
                        :y2="padT + innerH"
                        stroke="rgba(0,0,0,.18)"
                        stroke-width="1"
                      />
                      <circle
                        :cx="ptsPrev[trendHover.idx][0]"
                        :cy="ptsPrev[trendHover.idx][1]"
                        r="3.5"
                        fill="#fff"
                        :stroke="trendSeries.deepColor"
                        stroke-width="1.5"
                      />
                      <circle
                        :cx="ptsNow[trendHover.idx][0]"
                        :cy="ptsNow[trendHover.idx][1]"
                        r="4.5"
                        fill="#fff"
                        :stroke="trendSeries.color"
                        stroke-width="2"
                      />
                    </g>

                    <!-- End dot when no hover -->
                    <circle
                      v-if="!trendHover && ptsNow.length"
                      :cx="ptsNow[ptsNow.length - 1][0]"
                      :cy="ptsNow[ptsNow.length - 1][1]"
                      r="3.5"
                      :fill="trendSeries.color"
                      stroke="#fff"
                      stroke-width="2"
                    />
                  </g>

                  <!-- ===== Combined view (all three, each scaled to its own range) ===== -->
                  <g v-else>
                    <!-- Last year per series — dashed, same color, lightened. -->
                    <template v-for="s in trendCombined">
                      <path
                        v-if="s.prevPath"
                        :key="'cp' + s.key"
                        :d="s.prevPath"
                        fill="none"
                        :stroke="s.color"
                        stroke-opacity="0.45"
                        stroke-width="1.4"
                        stroke-dasharray="4 5"
                        stroke-linejoin="round"
                        stroke-linecap="round"
                      />
                    </template>
                    <!-- This year per series — solid, full color. -->
                    <path
                      v-for="s in trendCombined"
                      :key="'cl' + s.key"
                      :d="s.path"
                      fill="none"
                      :stroke="s.color"
                      stroke-width="2"
                      stroke-linejoin="round"
                      stroke-linecap="round"
                    />
                    <g v-if="trendHover && trendCombined.length">
                      <line
                        :x1="trendCombined[0].pts[trendHover.idx][0]"
                        :x2="trendCombined[0].pts[trendHover.idx][0]"
                        :y1="padT"
                        :y2="padT + innerH"
                        stroke="rgba(0,0,0,.18)"
                        stroke-width="1"
                      />
                      <circle
                        v-for="s in trendCombined"
                        :key="'cd' + s.key"
                        :cx="s.pts[trendHover.idx][0]"
                        :cy="s.pts[trendHover.idx][1]"
                        r="4"
                        fill="#fff"
                        :stroke="s.color"
                        stroke-width="2"
                      />
                    </g>
                  </g>
                </svg>

                <!-- Hover tooltip (single series) -->
                <div
                  v-if="trendHover && trendMode !== 'combined'"
                  class="trend__tip"
                  :style="{
                    left: tipLeft + 'px',
                    top: tipTop + 'px',
                    transform: tipTransform,
                  }"
                >
                  <div style="font-weight: 500; margin-bottom: 4px">
                    {{ trend.months[trendHover.idx] }}
                  </div>
                  <div class="row">
                    <span
                      class="dot"
                      :style="{ background: trendSeries.color }"
                    ></span>
                    <span class="lbl">This yr</span>
                    <span class="val">
                      {{ trendSeries.fmt(trendSeries.now[trendHover.idx]) }}
                    </span>
                  </div>
                  <div class="row">
                    <span
                      class="dot"
                      :style="{
                        background: trendSeries.deepColor,
                        opacity: 0.6,
                      }"
                    ></span>
                    <span class="lbl">Last yr</span>
                    <span class="val">
                      {{ trendSeries.fmt(trendSeries.prev[trendHover.idx]) }}
                    </span>
                  </div>
                  <div
                    class="row"
                    style="
                      margin-top: 4px;
                      padding-top: 4px;
                      border-top: 1px solid rgba(255, 255, 255, 0.15);
                    "
                  >
                    <span class="dot" style="background: transparent"></span>
                    <span class="lbl">YoY</span>
                    <span
                      class="val"
                      :style="{ color: tipYoY >= 0 ? '#7adcb3' : '#f08a8d' }"
                    >
                      {{ tipYoY >= 0 ? '+' : '' }}{{ tipYoY }}%
                    </span>
                  </div>
                </div>

                <!-- Hover tooltip (combined) -->
                <div
                  v-if="trendHover && trendMode === 'combined'"
                  class="trend__tip trend__tip--combined"
                  :style="{
                    left: tipLeft + 'px',
                    top: tipTop + 'px',
                    transform: tipTransform,
                  }"
                >
                  <!-- Header row: month + column labels -->
                  <div class="trend__tip__hd">
                    <span class="trend__tip__title">
                      {{ trend.months[trendHover.idx] }} {{ trendYear }}
                    </span>
                    <span class="trend__tip__col-h">This yr</span>
                    <span class="trend__tip__col-h">Last yr</span>
                    <span class="trend__tip__col-h">Δ</span>
                  </div>
                  <!-- One row per series -->
                  <div
                    v-for="s in trendCombined"
                    :key="'tt' + s.key"
                    class="trend__tip__row"
                  >
                    <span
                      class="trend__tip__bullet"
                      :style="{ background: s.color }"
                    ></span>
                    <span class="trend__tip__label">{{ s.label }}</span>
                    <span class="trend__tip__num">
                      {{ s.fmt(s.now[trendHover.idx]) }}
                    </span>
                    <span class="trend__tip__num trend__tip__num--prev">
                      {{ s.fmt(s.prev[trendHover.idx]) }}
                    </span>
                    <span
                      :class="[
                        'trend__tip__delta',
                        deltaClassFor(s, trendHover.idx),
                      ]"
                    >
                      <template v-if="!s.prev[trendHover.idx]">—</template>
                      <template v-else>
                        {{ seriesYoY(s, trendHover.idx) >= 0 ? '+' : ''
                        }}{{ seriesYoY(s, trendHover.idx) }}%
                      </template>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- /.dash-section performance -->

        <div class="dash-section" :style="sectionStyle('sales')">
          <!-- ================================================================
           SALES
      ================================================================ -->
          <div class="section-hd">
            <span class="section-hd__label">Sales</span>
            <span class="section-hd__sub">Reps &amp; top customers</span>
          </div>

          <div class="grid-12" style="margin-bottom: 14px">
            <!-- Sales by Rep -->
            <div class="col-6">
              <div class="dcard" ref="repCard">
                <div class="dcard__hd">
                  <h3>Sales by Rep</h3>
                  <span class="sub">
                    last {{ rangeDays }}d · by
                    {{ repMetric === 'garments' ? 'garments' : 'revenue' }}
                  </span>
                  <div class="spacer"></div>
                  <div class="micro-tabs">
                    <button
                      :class="repMetric === 'garments' ? 'on' : ''"
                      @click="repMetric = 'garments'"
                    >
                      Garments
                    </button>
                    <button
                      :class="repMetric === 'revenue' ? 'on' : ''"
                      @click="repMetric = 'revenue'"
                    >
                      Revenue
                    </button>
                  </div>
                </div>
                <div class="dcard__body--pad">
                  <div v-if="repsSorted.length" class="hbars" ref="repList">
                    <div
                      v-for="(rep, i) in repsSorted"
                      :key="rep.id"
                      class="hbar"
                    >
                      <span :class="`hbar__rank ${rankCls(i)}`">
                        {{ i + 1 }}
                      </span>
                      <div class="hbar__main">
                        <div class="hbar__top" style="gap: 6px">
                          <span
                            class="rep-avatar"
                            :style="{
                              background: `linear-gradient(135deg, ${rep.avatarTint}, ${rep.avatarTint}bb)`,
                            }"
                          >
                            {{ initials(rep.name) }}
                          </span>
                          <span
                            class="name"
                            style="font-weight: 400; font-size: 14px"
                          >
                            {{ rep.name }}
                          </span>
                          <span class="meta">
                            {{ rep.orders }} orders · AOV
                            {{ fmtMoney(rep.aov, true) }}
                          </span>
                        </div>
                        <div class="hbar__track">
                          <div
                            class="hbar__fill hbar__fill--rep"
                            :style="{ width: repBarW(rep) + '%' }"
                          ></div>
                        </div>
                      </div>
                      <span class="hbar__num">
                        <template v-if="repMetric === 'garments'">
                          {{ rep.garments }}
                          <span
                            style="
                              font-weight: 400;
                              color: var(--mtm-fg-5);
                              font-size: 0.78rem;
                            "
                          >
                            garments
                          </span>
                        </template>
                        <template v-else>
                          {{ fmtMoney(rep.revenue, true) }}
                        </template>
                      </span>
                    </div>
                  </div>
                  <card-empty
                    v-else
                    icon="mdi-account-multiple-outline"
                    title="No rep activity yet"
                    body="Reps appear here once they're added to your store and assigned to orders."
                    action-label="Manage staff"
                    action-to="/admin-settings#users"
                  />
                </div>
              </div>
            </div>

            <!-- Top Customers -->
            <div class="col-6">
              <div class="dcard" ref="topCustCard">
                <div class="dcard__hd">
                  <h3>Top Customers</h3>
                  <span class="sub">
                    {{ rangeLabel }} · by
                    {{ customerMetric === 'volume' ? 'garments' : 'revenue' }}
                  </span>
                  <div class="spacer"></div>
                  <div class="micro-tabs">
                    <button
                      :class="customerMetric === 'volume' ? 'on' : ''"
                      @click="customerMetric = 'volume'"
                    >
                      Garments
                    </button>
                    <button
                      :class="customerMetric === 'spend' ? 'on' : ''"
                      @click="customerMetric = 'spend'"
                    >
                      Revenue
                    </button>
                  </div>
                </div>
                <div v-if="topCustomersSorted.length">
                  <div
                    v-for="c in topCustomersSorted"
                    :key="c.id"
                    class="tc-row"
                    @click="$router.push(`/customers/${c.id}?tab=orders`)"
                  >
                    <span class="cust-avatar">
                      <img
                        v-if="c.profilePicUrl"
                        :src="updateAvatarURL(c.profilePicUrl)"
                        class="cust-avatar__img"
                        alt=""
                      />
                      <v-icon v-else size="34" color="#d6d4cc">
                        mdi-account-circle
                      </v-icon>
                    </span>
                    <div style="min-width: 0">
                      <div class="tc-row__name">
                        <span
                          style="
                            overflow: hidden;
                            text-overflow: ellipsis;
                            white-space: nowrap;
                            font-weight: 400;
                            font-size: 13px;
                          "
                        >
                          {{ c.name }}
                        </span>
                        <span v-for="t in c.tags" :key="t" class="tag-chip">
                          {{ t }}
                        </span>
                      </div>
                      <div class="tc-row__meta">
                        {{ c.orders }} orders · {{ c.garments }} garments{{
                          c.rep ? ` · ${c.rep}` : ''
                        }}
                      </div>
                    </div>
                    <div class="tc-row__spend">
                      <template v-if="customerMetric === 'volume'">
                        {{ c.garments }}
                        <span
                          style="
                            font-weight: 400;
                            color: var(--mtm-fg-5);
                            font-size: 0.78rem;
                          "
                        >
                          garments
                        </span>
                      </template>
                      <template v-else>{{ fmtMoney(c.spend) }}</template>
                      <span class="cap" v-if="c.lastOrder">
                        Last {{ shortDate(c.lastOrder) }}
                      </span>
                    </div>
                  </div>
                </div>
                <card-empty
                  v-else
                  icon="mdi-account-plus"
                  title="No customers yet"
                  body="Top customers, their order volume and revenue, will list here once you've added customers and recorded orders."
                  action-label="Add customer"
                  action-to="/customers"
                />
              </div>
            </div>
          </div>

          <!-- Volume by Rep -->
          <div style="margin-bottom: 14px">
            <div class="dcard">
              <div class="dcard__hd">
                <h3>Volume by Rep</h3>
                <span class="sub">garments · last 6 months</span>
                <div class="spacer"></div>
              </div>
              <card-empty
                v-if="
                  !volumeByRep ||
                  !volumeByRep.users ||
                  !volumeByRep.users.length
                "
                icon="mdi-chart-areaspline"
                title="No volume to chart yet"
                body="Each rep gets their own stacked layer here once they start logging orders with garments."
                :min-height="220"
              />
              <volume-by-rep-chart
                v-else
                :months="volumeByRep.months"
                :users="volumeByRep.users"
              />
            </div>
          </div>
        </div>
        <!-- /.dash-section sales -->

        <div class="dash-section" :style="sectionStyle('production')">
          <!-- ================================================================
           PRODUCTION
      ================================================================ -->
          <div class="section-hd">
            <span class="section-hd__label">Production</span>
            <span class="section-hd__sub">
              Garments, alterations &amp; fabric
            </span>
          </div>

          <!-- Row: Top Garments + Top Alterations -->
          <div class="grid-12 grid-12--stretch" style="margin-bottom: 14px">
            <!-- Top Selling Garments -->
            <div class="col-6">
              <div class="dcard">
                <div class="dcard__hd">
                  <h3>Top Selling Garments</h3>
                  <span class="sub">last 90 days · by units</span>
                  <div class="spacer"></div>
                </div>
                <table class="gtable" v-if="topGarments.length">
                  <thead>
                    <tr>
                      <th>Garment</th>
                      <th class="num">Units</th>
                      <th class="num">Revenue</th>
                      <th class="num">Avg Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="g in topGarments" :key="g.type">
                      <td>
                        <div class="type">{{ g.type }}</div>
                        <div class="mfr" v-if="g.mfr">{{ g.mfr }}</div>
                      </td>
                      <td class="num">
                        {{ g.units }}
                        <span class="units-mini">
                          <i :style="{ width: garmentBarW(g.units) + '%' }"></i>
                        </span>
                      </td>
                      <td class="num">{{ fmtMoney(g.revenue, true) }}</td>
                      <td class="num">{{ fmtMoney(g.avgPrice) }}</td>
                    </tr>
                  </tbody>
                </table>
                <card-empty
                  v-else
                  icon="mdi-tshirt-crew-outline"
                  title="No garments submitted yet"
                  body="Your best-selling garment types, with units and revenue, will rank here once garments have been added to orders."
                />
              </div>
            </div>

            <!-- Top Alterations -->
            <div class="col-6">
              <div class="dcard">
                <div class="dcard__hd">
                  <h3>Top Alterations</h3>
                  <span class="sub">
                    {{ alterationsTotal }} requested · last 90 days
                  </span>
                  <div class="spacer"></div>
                </div>
                <div class="dcard__body--pad">
                  <div v-if="topAlterations.length" class="hbars">
                    <div
                      v-for="(a, i) in topAlterations"
                      :key="a.name"
                      class="hbar"
                    >
                      <span class="hbar__rank">{{ i + 1 }}</span>
                      <div class="hbar__main">
                        <div class="hbar__top">
                          <span class="name">{{ a.name }}</span>
                          <span class="meta">
                            {{ Math.round(a.pct * 100) }}%
                          </span>
                        </div>
                        <div class="hbar__track">
                          <div
                            class="hbar__fill hbar__fill--alt"
                            :style="{ width: altBarW(a.count) + '%' }"
                          ></div>
                        </div>
                      </div>
                      <span class="hbar__num">
                        {{ a.count }}
                        <span
                          :class="`hbar__delta hbar__delta--${
                            a.change > 0 ? 'up' : a.change < 0 ? 'down' : 'flat'
                          }`"
                        >
                          {{ a.change > 0 ? '↑' : a.change < 0 ? '↓' : '·'
                          }}{{ Math.abs(a.change) }}
                        </span>
                      </span>
                    </div>
                  </div>
                  <card-empty
                    v-else
                    icon="mdi-content-cut"
                    title="No alterations requested"
                    body="Alterations logged from fittings and try-on appointments will be tallied here."
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Row: Manufacturer Performance + Top Suppliers -->
          <div class="grid-12 grid-12--stretch" style="margin-bottom: 14px">
            <!-- Manufacturer Performance -->
            <div class="col-6">
              <div class="dcard">
                <div class="dcard__hd">
                  <h3>Manufacturer Performance</h3>
                  <span class="sub">last 90 days</span>
                </div>
                <div v-if="mfrPerformance.length">
                  <div class="mfr-row hd">
                    <span>Manufacturer</span>
                    <span style="text-align: right">Units</span>
                    <span>On-Time</span>
                    <span>Issue Rate</span>
                  </div>
                  <div
                    v-for="m in mfrPerformance"
                    :key="m.name"
                    class="mfr-row"
                  >
                    <div>
                      <div class="nm">{{ m.name }}</div>
                      <div
                        style="
                          font-size: 0.72rem;
                          color: var(--mtm-fg-5);
                          margin-top: 1px;
                        "
                      >
                        {{ fmtMoney(m.revenue, true) }} rev
                      </div>
                    </div>
                    <div class="val" style="text-align: right">
                      {{ m.units }}
                    </div>
                    <div class="barwrap">
                      <div :class="`bar ${onTimeCls(m.onTime)}`">
                        <i :style="{ width: m.onTime * 100 + '%' }"></i>
                      </div>
                      <span
                        class="val"
                        style="min-width: 38px; text-align: right"
                      >
                        {{ Math.round(m.onTime * 100) }}%
                      </span>
                    </div>
                    <div class="barwrap">
                      <div :class="`bar ${issueCls(m.issueRate)}`">
                        <i
                          :style="{
                            width: Math.min(m.issueRate * 1000, 100) + '%',
                          }"
                        ></i>
                      </div>
                      <span
                        class="val"
                        style="min-width: 38px; text-align: right"
                      >
                        {{ (m.issueRate * 100).toFixed(1) }}%
                      </span>
                    </div>
                  </div>
                </div>
                <card-empty
                  v-else
                  icon="mdi-factory"
                  title="No production data yet"
                  body="On-time delivery, issue rate, and units shipped will appear here once garments ship from your manufacturers."
                />
              </div>
            </div>

            <!-- Top Suppliers -->
            <div class="col-6">
              <div class="dcard">
                <div class="dcard__hd">
                  <h3>Top Fabric Suppliers</h3>
                  <span class="sub">
                    {{ fabricsTotalUnits }} garments cut · last 90 days
                  </span>
                </div>
                <div class="dcard__body--pad">
                  <div v-if="topFabrics.length" class="hbars">
                    <div
                      v-for="(f, i) in topFabrics"
                      :key="f.name"
                      class="hbar"
                    >
                      <span class="hbar__rank">{{ i + 1 }}</span>
                      <div class="hbar__main">
                        <div class="hbar__top">
                          <span class="name">{{ f.name }}</span>
                          <span class="meta">
                            {{ f.fabrics }} fabrics · {{ f.pos }} POs
                          </span>
                        </div>
                        <div class="hbar__track">
                          <div
                            class="hbar__fill hbar__fill--fab"
                            :style="{ width: fabBarW(f.units) + '%' }"
                          ></div>
                        </div>
                      </div>
                      <span class="hbar__num">
                        {{ f.units }}
                        <span
                          style="
                            color: var(--mtm-fg-5);
                            font-size: 0.72rem;
                            font-weight: 400;
                          "
                        >
                          garments
                        </span>
                      </span>
                    </div>
                  </div>
                  <card-empty
                    v-else
                    icon="$fabricIcon"
                    title="No fabric usage yet"
                    body="Once fabric POs are submitted and garments enter production, your most-used fabric suppliers will rank here."
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Volume by Manufacturer (full width) -->
          <div class="grid-12" style="margin-bottom: 14px">
            <div class="col-12">
              <div class="dcard">
                <div class="dcard__hd">
                  <h3>Volume by Manufacturer</h3>
                  <span class="sub">garments produced · last 6 months</span>
                  <div class="spacer"></div>
                </div>
                <card-empty
                  v-if="
                    !volumeByMfr ||
                    !volumeByMfr.mfrs ||
                    !volumeByMfr.mfrs.length
                  "
                  icon="mdi-chart-areaspline"
                  title="No production volume yet"
                  body="Submit a garment to a manufacturer and the monthly mix will start stacking up here."
                  :min-height="220"
                />
                <volume-by-mfr-chart
                  v-else
                  :months="volumeByMfr.months"
                  :mfrs="volumeByMfr.mfrs"
                />
              </div>
            </div>
          </div>
        </div>
        <!-- /.dash-section production -->

        <div class="dash-section" :style="sectionStyle('recent-activity')">
          <!-- ================================================================
           ACTIVITY LOG (above pipeline)
      ================================================================ -->
          <div class="section-hd">
            <span class="section-hd__label">Recent Activity</span>
            <span class="section-hd__sub">
              Latest status changes &amp; submissions
            </span>
          </div>
          <div style="margin-bottom: 14px">
            <div class="dcard">
              <div class="dcard__hd">
                <h3>Activity Log</h3>
                <span class="sub">
                  across all users ·
                  {{ activityFeed ? activityFeed.length : 0 }} events
                </span>
                <div class="spacer"></div>
                <v-switch
                  v-if="activityFeed && activityFeed.length"
                  v-model="groupByOrder"
                  dense
                  hide-details
                  inset
                  class="feed-toggle"
                  label="Group by order"
                />
              </div>
              <card-empty
                v-if="!activityFeed || !activityFeed.length"
                icon="mdi-message-text-outline"
                title="Quiet around here"
                body="Order updates, status changes, PO submissions, fittings, and notes from your team will stream into this log."
                :min-height="180"
              />
              <!-- Grouped by order · customer -->
              <div v-else-if="groupByOrder" class="feed">
                <div v-for="g in pagedGroups" :key="g.key" class="feed__group">
                  <div class="feed__group-hd">
                    <span class="feed__group-order">{{ g.order || '—' }}</span>
                    <span class="feed__group-sep">·</span>
                    <span class="feed__group-cust">
                      {{ g.customer || 'Unknown' }}
                      <span v-if="g.continued" class="feed__group-continued">
                        (continued)
                      </span>
                    </span>
                    <span class="feed__group-count">
                      {{ g.items.length }}
                      {{ g.items.length === 1 ? 'event' : 'events' }}
                    </span>
                  </div>
                  <div v-for="f in g.items" :key="f.id" class="feed__row">
                    <span class="feed__icon" :style="{ color: f.color }">
                      <v-icon :size="14" :color="f.color">{{ f.icon }}</v-icon>
                    </span>
                    <div>
                      {{ f.text }}
                      <span class="feed__flags">
                        <v-tooltip v-if="f.isRush" bottom>
                          <template #activator="{ on }">
                            <span v-on="on" class="feed__flag feed__flag--rush">
                              <v-icon size="13" color="error">
                                mdi-timer-outline
                              </v-icon>
                            </span>
                          </template>
                          <span>Rush Order</span>
                        </v-tooltip>
                        <v-tooltip v-if="f.isRemake" bottom>
                          <template #activator="{ on }">
                            <span
                              v-on="on"
                              class="feed__flag feed__flag--remake"
                            >
                              <v-icon size="14" color="warning">
                                mdi-reload-alert
                              </v-icon>
                            </span>
                          </template>
                          <span>Remake</span>
                        </v-tooltip>
                        <v-tooltip v-if="f.shipToCustomer" bottom>
                          <template #activator="{ on }">
                            <span v-on="on" class="feed__flag feed__flag--ship">
                              <v-icon size="13" color="#3772b5">
                                mdi-package-variant-closed
                              </v-icon>
                            </span>
                          </template>
                          <span>Ship to Customer</span>
                        </v-tooltip>
                      </span>
                    </div>
                    <div class="feed__when">{{ f.when }}</div>
                  </div>
                </div>
              </div>
              <!-- Flat list — customer / PO# shown inline per row -->
              <div v-else class="feed">
                <div
                  v-for="f in pagedActivityFeed"
                  :key="f.id"
                  class="feed__row"
                >
                  <span class="feed__icon" :style="{ color: f.color }">
                    <v-icon :size="14" :color="f.color">{{ f.icon }}</v-icon>
                  </span>
                  <div>
                    <span class="feed__ctx">{{ feedRowLabel(f) }}</span>
                    <span class="feed__ctx-sep">·</span>
                    {{ f.text }}
                    <span class="feed__flags">
                      <v-tooltip v-if="f.isRush" bottom>
                        <template #activator="{ on }">
                          <span v-on="on" class="feed__flag feed__flag--rush">
                            <v-icon size="13" color="error">
                              mdi-timer-outline
                            </v-icon>
                          </span>
                        </template>
                        <span>Rush Order</span>
                      </v-tooltip>
                      <v-tooltip v-if="f.isRemake" bottom>
                        <template #activator="{ on }">
                          <span v-on="on" class="feed__flag feed__flag--remake">
                            <v-icon size="14" color="warning">
                              mdi-reload-alert
                            </v-icon>
                          </span>
                        </template>
                        <span>Remake</span>
                      </v-tooltip>
                      <v-tooltip v-if="f.shipToCustomer" bottom>
                        <template #activator="{ on }">
                          <span v-on="on" class="feed__flag feed__flag--ship">
                            <v-icon size="13" color="#3772b5">
                              mdi-package-variant-closed
                            </v-icon>
                          </span>
                        </template>
                        <span>Ship to Customer</span>
                      </v-tooltip>
                    </span>
                  </div>
                  <div class="feed__when">{{ f.when }}</div>
                </div>
              </div>
              <div v-if="feedPageCount > 1" class="feed__pager">
                <button
                  class="feed__pager-btn"
                  :disabled="feedPage === 1"
                  @click="feedPage--"
                >
                  <v-icon size="16">mdi-chevron-left</v-icon>
                </button>
                <span class="feed__pager-info">
                  {{ feedPage }} / {{ feedPageCount }}
                </span>
                <button
                  class="feed__pager-btn"
                  :disabled="feedPage === feedPageCount"
                  @click="feedPage++"
                >
                  <v-icon size="16">mdi-chevron-right</v-icon>
                </button>
              </div>
            </div>
          </div>

          <!-- Due Soon (lazy). Lives inside the Recent Activity dash-section so
           it shares the same drag slot as Activity Log — they're the same
           "what to act on now" surface and should always travel together
           when the user reorders the dashboard. -->
          <div v-if="dueLoading || dueThisWeek" style="margin-bottom: 14px">
            <div class="dcard">
              <div class="dcard__hd">
                <h3>Due Soon</h3>
                <span class="sub" v-if="!dueLoading">
                  {{ dueRangeLabel }} · {{ dueTotal }} item{{
                    dueTotal !== 1 ? 's' : ''
                  }}
                </span>
                <div class="spacer"></div>
              </div>
              <div v-if="dueLoading" class="due__loading">
                <v-progress-circular
                  indeterminate
                  size="22"
                  width="2"
                  color="grey lighten-1"
                />
              </div>
              <card-empty
                v-else-if="dueTotal === 0"
                icon="mdi-calendar-check"
                title="Nothing due in the next 5 days"
                body="Customer & retailer need-by dates, est-shipping, alterations, and upcoming status-timer expirations will surface here as they're scheduled."
                :min-height="160"
              />
              <div v-else class="due">
                <div v-for="g in dueGroups" :key="g.key" class="due__group">
                  <div class="due__group-hd">
                    <span class="due__chip" :style="{ background: g.color }">
                      <v-icon size="12" color="white" class="mr-1">
                        {{ g.icon }}
                      </v-icon>
                      {{ g.label }}
                    </span>
                    <span class="due__count">{{ g.items.length }}</span>
                  </div>
                  <div
                    v-for="it in duePagedItems(g)"
                    :key="g.key + '-' + it.id"
                    class="due__row"
                  >
                    <span class="due__num">
                      {{ it.garmentNumber || '#' + it.id }}
                    </span>
                    <span class="due__cust">{{ it.customer }}</span>
                    <span
                      v-if="g.key === 'timersExpiring'"
                      class="due__type due__status"
                    >
                      <span
                        class="due__dot"
                        :style="{ background: it.color || '#9a978c' }"
                      ></span>
                      {{ it.statusName || it.status }}
                    </span>
                    <span v-else class="due__type">{{ it.garmentType }}</span>
                    <span class="due__when">
                      {{
                        g.key === 'timersExpiring'
                          ? timerDueLabel(it.date)
                          : dueDateLabel(it.date)
                      }}
                    </span>
                  </div>
                  <div
                    v-if="duePageCount(g) > 1"
                    class="feed__pager due__pager"
                  >
                    <button
                      class="feed__pager-btn"
                      :disabled="duePageOf(g.key) === 1"
                      @click="setDuePage(g.key, duePageOf(g.key) - 1)"
                    >
                      <v-icon size="16">mdi-chevron-left</v-icon>
                    </button>
                    <span class="feed__pager-info">
                      {{ duePageOf(g.key) }} / {{ duePageCount(g) }}
                    </span>
                    <button
                      class="feed__pager-btn"
                      :disabled="duePageOf(g.key) === duePageCount(g)"
                      @click="setDuePage(g.key, duePageOf(g.key) + 1)"
                    >
                      <v-icon size="16">mdi-chevron-right</v-icon>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- /.dash-section recent-activity -->

        <div class="dash-section" :style="sectionStyle('pipeline')">
          <!-- ================================================================
           PIPELINE
      ================================================================ -->
          <div class="section-hd">
            <span class="section-hd__label">Pipeline</span>
            <span class="section-hd__sub">Status snapshot</span>
          </div>

          <!-- Row: Production Pipeline + Order Activity heatmap -->
          <div class="grid-12 grid-12--stretch" style="margin-bottom: 14px">
            <!-- Production Pipeline -->
            <div class="col-6">
              <div class="dcard">
                <div class="dcard__hd">
                  <h3>Production Pipeline</h3>
                  <span class="sub">
                    {{
                      pipeline.length
                        ? `${pipelineTotalUnits} garments · ${fmtMoney(
                            pipelineTotalValue,
                            true
                          )} committed`
                        : '0 garments · $0 committed'
                    }}
                  </span>
                </div>
                <card-empty
                  v-if="!pipeline.length"
                  icon="mdi-package-variant-closed"
                  title="Nothing in production"
                  body="Counts by status will populate as garments move through your production statuses."
                  :min-height="200"
                />
                <div v-else class="pipe-scroll">
                  <div v-for="p in pipeline" :key="p.key" class="pipe-row">
                    <div class="swatch" :style="{ background: p.color }"></div>
                    <div class="label">{{ p.label }}</div>
                    <div class="track">
                      <i
                        :style="{
                          width: pipeBarW(p.units) + '%',
                          background: p.color,
                          opacity: 0.92,
                        }"
                      ></i>
                    </div>
                    <div class="units">
                      {{ p.units }}
                      <span
                        style="color: rgba(0, 0, 0, 0.48); font-size: 0.74rem"
                      >
                        items
                      </span>
                    </div>
                    <div class="value">{{ fmtMoney(p.value, true) }}</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Order Activity Heatmap -->
            <div class="col-6">
              <div class="dcard">
                <div class="dcard__hd">
                  <h3>Order Activity</h3>
                  <span class="sub">orders · last 4 weeks</span>
                </div>
                <card-empty
                  v-if="!hasHeatmapData"
                  icon="mdi-calendar-blank-outline"
                  title="No order activity yet"
                  body="A heatmap of when your customers place orders, by day and hour, will fill in here over four weeks of activity."
                  :min-height="200"
                />
                <activity-heatmap v-else :activity="activityHeatmap" />
              </div>
            </div>
          </div>

          <!-- Status Timer Cards — Option 1 (Diverging variance bar) -->
          <div v-if="statusTimers" style="margin-bottom: 40px">
            <status-timer-card
              :data="statusTimers"
              :subtitle="`last ${rangeDays} days · variance from set timers`"
            />
          </div>
        </div>
        <!-- /.dash-section pipeline -->
      </div>
      <!-- /.dash-sections -->
    </v-container>
    <!-- /page--dash -->
  </div>
  <!-- /dash-root -->
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import SparklineSvg from './dashboard/SparklineSvg.vue';
  import VolumeByRepChart from './dashboard/VolumeByRepChart.vue';
  import VolumeByMfrChart from './dashboard/VolumeByMfrChart.vue';
  import ActivityHeatmap from './dashboard/ActivityHeatmap.vue';
  import StatusTimerCard from './dashboard/StatusTimerCard.vue';
  import CardEmpty from './dashboard/CardEmpty.vue';
  import ZeroHero from './dashboard/ZeroHero.vue';
  import KpiDelta from './dashboard/KpiDelta.vue';
  import draggable from 'vuedraggable';

  // ---- Main component -------------------------------------------------------
  export default {
    name: 'Home',

    components: {
      SparklineSvg,
      VolumeByRepChart,
      VolumeByMfrChart,
      ActivityHeatmap,
      StatusTimerCard,
      CardEmpty,
      ZeroHero,
      KpiDelta,
      draggable,
    },

    data() {
      return {
        loading: true,
        loadError: null,
        dashData: null,

        // Due This Week (lazy-loaded after the main dashboard)
        dueThisWeek: null,
        dueLoading: false,
        duePerPage: 5,
        duePages: {}, // per-group current page, keyed by group key

        // Status Timer compliance (lazy-loaded after the main dashboard)
        statusTimers: null,

        range: '30d',
        trendMode: 'combined',
        compare: true,

        // Activity Log pagination + grouping preference (persisted)
        feedPage: 1,
        feedPerPage: 8,
        groupByOrder:
          localStorage.getItem('mtm.dashboard.groupActivityByOrder') !==
          'false',

        // Top Customers metric preference (persisted): 'spend' | 'volume'. Defaults to 'volume'.
        customerMetric:
          localStorage.getItem('mtm.dashboard.topCustomersMetric') === 'spend'
            ? 'spend'
            : 'volume',
        repMetric:
          localStorage.getItem('mtm.dashboard.salesByRepMetric') === 'revenue'
            ? 'revenue'
            : 'garments',

        // SVG chart constants
        SVG_W: 1200,
        SVG_H: 220,
        padL: 48,
        padR: 14,
        padT: 12,
        padB: 28,

        // Hover state
        trendHover: null,
        tipLeft: 0,
        tipTop: 0,
        tipFlip: false,

        RANGES: [
          { key: '7d', label: '7d' },
          { key: '30d', label: '30d' },
          { key: '90d', label: '90d' },
          { key: 'ytd', label: 'YTD' },
          { key: '12m', label: '12m' },
        ],

        // Section reorder UX. Each entry { id, label } drives both the
        // dropdown row and the CSS `order` of its matching .dash-section
        // wrapper, so drag = visual reorder. Persisted per user under
        // mtm.dashboard.sectionOrder:<sub> in localStorage.
        isReorderMenuOpen: false,
        sectionOrder: [],

        // Whether the user manually dismissed the onboarding hero. Persisted
        // per user under mtm.dashboard.heroDismissed:<sub> in localStorage and
        // mirrored to the backend (UserSetting.bDashboardHeroDismissed) so the
        // dismissal follows the user across devices.
        heroDismissed: false,
      };
    },

    computed: {
      ...mapGetters(['storeId', 'storeName']),
      setupStatus() {
        return (
          this.dashData?.setupStatus || {
            hasManufacturers: false,
            hasCustomers: false,
            hasOrders: false,
            hasMeasurementLinks: false,
            hasStyleTemplates: false,
          }
        );
      },
      isSetupComplete() {
        const s = this.setupStatus;
        // All five onboarding milestones: the three primary steps plus the two
        // advanced shortcuts (≥1 linked measurement and ≥1 style template).
        return !!(
          s.hasManufacturers &&
          s.hasCustomers &&
          s.hasOrders &&
          s.hasMeasurementLinks &&
          s.hasStyleTemplates
        );
      },
      // First name from Auth0 ID token. Prefer standard OIDC claims (`given_name`,
      // first word of `name`); fall back to the API's namespaced `…/firstName`
      // claim and finally `nickname`.
      userFirstName() {
        const u = this.$auth?.user || {};
        const namespaced = Object.keys(u).find((k) => /\/firstName$/.test(k));
        return (
          u.given_name ||
          (u.name && u.name.split(' ')[0]) ||
          (namespaced && u[namespaced]) ||
          u.user_metadata?.firstName ||
          u.nickname ||
          ''
        );
      },

      // ---------- Data shortcuts ----------
      kpis() {
        return this.dashData?.kpis || null;
      },
      trend() {
        return this.dashData?.trend || null;
      },
      // True only if at least one month has a non-zero value across any series.
      hasTrendData() {
        const t = this.trend;
        if (!t || !t.months || !t.months.length) return false;
        const some = (arr) =>
          Array.isArray(arr) && arr.some((v) => v && v !== 0);
        return (
          some(t.revThis) ||
          some(t.ordThis) ||
          some(t.grmThis) ||
          some(t.revPrev) ||
          some(t.ordPrev) ||
          some(t.grmPrev)
        );
      },
      reps() {
        return this.dashData?.reps || [];
      },
      repsSorted() {
        const key = this.repMetric === 'garments' ? 'garments' : 'revenue';
        return [...this.reps].sort((a, b) => (b[key] || 0) - (a[key] || 0));
      },
      topCustomers() {
        return this.dashData?.topCustomers || [];
      },
      topCustomersSorted() {
        const key = this.customerMetric === 'volume' ? 'garments' : 'spend';
        return [...this.topCustomers]
          .sort((a, b) => (b[key] || 0) - (a[key] || 0))
          .slice(0, 7);
      },
      topGarments() {
        return this.dashData?.topGarments || [];
      },
      pipeline() {
        return this.dashData?.pipeline || [];
      },
      recentOrders() {
        return this.dashData?.recentOrders || [];
      },
      activityFeed() {
        return this.dashData?.activityFeed || [];
      },

      // Group events by order (first-occurrence order keeps newest activity on top).
      groupedFeed() {
        const groups = [];
        const byOrder = {};
        for (const f of this.activityFeed) {
          const key = f.order || '__none__';
          if (!byOrder[key]) {
            byOrder[key] = {
              key,
              order: f.order,
              customer: f.customer,
              items: [],
            };
            groups.push(byOrder[key]);
          }
          byOrder[key].items.push(f);
        }
        return groups;
      },

      // Pack groups into pages of ~feedPerPage events. Short groups stay whole
      // (bumped to the next page if they don't fit). A group longer than a full
      // page is split across pages — each continuation chunk is flagged so the
      // header can show "(continued)".
      groupedPages() {
        const per = this.feedPerPage;
        const pages = [];
        let cur = [],
          count = 0;
        const flush = () => {
          if (cur.length) {
            pages.push(cur);
            cur = [];
            count = 0;
          }
        };
        for (const g of this.groupedFeed) {
          const isLong = g.items.length > per;
          // Start a fresh page if this group can't sit where the cursor is:
          // long groups always begin at the top of a page; short groups move
          // down only when they'd overflow the current page.
          if (cur.length && (isLong || count + g.items.length > per)) {
            flush();
          }
          if (!isLong) {
            cur.push({
              key: g.key,
              order: g.order,
              customer: g.customer,
              items: g.items,
              continued: false,
            });
            count += g.items.length;
          } else {
            for (let idx = 0; idx < g.items.length; idx += per) {
              const chunk = g.items.slice(idx, idx + per);
              cur.push({
                key: idx === 0 ? g.key : `${g.key}#${idx}`,
                order: g.order,
                customer: g.customer,
                items: chunk,
                continued: idx > 0,
              });
              count += chunk.length;
              if (count >= per) flush();
            }
          }
        }
        flush();
        return pages;
      },
      feedPageCount() {
        return this.groupByOrder
          ? Math.max(1, this.groupedPages.length)
          : Math.max(1, Math.ceil(this.activityFeed.length / this.feedPerPage));
      },
      pagedGroups() {
        return this.groupedPages[this.feedPage - 1] || [];
      },
      pagedActivityFeed() {
        const start = (this.feedPage - 1) * this.feedPerPage;
        return this.activityFeed.slice(start, start + this.feedPerPage);
      },

      // ---------- Due This Week ----------
      dueGroups() {
        const d = this.dueThisWeek;
        if (!d) return [];
        const defs = [
          {
            key: 'timersExpiring',
            label: 'Timers',
            icon: 'mdi-timer-outline',
            color: '#7c8a99',
            items: d.timersExpiring,
          },
          {
            key: 'customerNeedBy',
            label: 'Customer Need-By',
            icon: 'mdi-calendar-account',
            color: '#517898',
            items: d.customerNeedBy,
          },
          {
            key: 'retailerNeedBy',
            label: 'Retailer Need-By',
            icon: 'mdi-calendar-alert',
            color: '#876a14',
            items: d.retailerNeedBy,
          },
          {
            key: 'alterations',
            label: 'Alterations Due',
            icon: 'mdi-content-cut',
            color: '#723d5a',
            items: d.alterations,
          },
          {
            key: 'estShipping',
            label: 'Est. Shipping',
            icon: 'mdi-airplane-clock',
            color: '#4386a3',
            items: d.estShipping,
          },
        ];
        return defs.filter((g) => g.items && g.items.length);
      },
      dueTotal() {
        const d = this.dueThisWeek;
        if (!d) return 0;
        return [
          'customerNeedBy',
          'retailerNeedBy',
          'estShipping',
          'alterations',
          'timersExpiring',
        ].reduce((s, k) => s + ((d[k] && d[k].length) || 0), 0);
      },
      dueRangeLabel() {
        const d = this.dueThisWeek;
        if (!d || !d.rangeStart) return '';
        const f = (s) =>
          new Date(s + 'T00:00:00').toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          });
        return `${f(d.rangeStart)} – ${f(d.rangeEnd)}`;
      },
      // Trend tooltip transform: anchored left edge to the right of the crosshair,
      // or right edge to the left when flipped; always vertically centred.
      tipTransform() {
        return this.tipFlip ? 'translate(-100%, -50%)' : 'translate(0, -50%)';
      },
      volumeByRep() {
        return this.dashData?.volumeByRep || null;
      },
      mfrPerformance() {
        return this.dashData?.mfrPerformance || [];
      },
      volumeByMfr() {
        return this.dashData?.volumeByMfr || null;
      },
      activityHeatmap() {
        return this.dashData?.activityHeatmap || null;
      },
      // True only if at least one heatmap cell is non-zero.
      hasHeatmapData() {
        const h = this.activityHeatmap;
        if (!h || !h.length) return false;
        return h.some(
          (row) => Array.isArray(row) && row.some((c) => c && c !== 0)
        );
      },
      topAlterations() {
        return this.dashData?.topAlterations || [];
      },
      topFabrics() {
        return this.dashData?.topFabrics || [];
      },

      maxAlterationCount() {
        return this.topAlterations.length
          ? Math.max(...this.topAlterations.map((a) => a.count))
          : 1;
      },
      alterationsTotal() {
        return this.topAlterations.reduce((s, a) => s + a.count, 0);
      },
      maxFabricUnits() {
        return this.topFabrics.length
          ? Math.max(...this.topFabrics.map((f) => f.units))
          : 1;
      },
      fabricsTotalUnits() {
        return this.topFabrics.reduce((s, f) => s + f.units, 0);
      },

      rangeDays() {
        if (this.range === '7d') return 7;
        if (this.range === '90d') return 90;
        if (this.range === '12m') return 365;
        if (this.range === 'ytd') {
          const now = new Date();
          const start = new Date(now.getFullYear(), 0, 1);
          return Math.max(1, Math.ceil((now - start) / 86400000));
        }
        return 30;
      },

      dateRangeLabel() {
        const fmt = (d) =>
          d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const end = new Date();
        const start = new Date(end - this.rangeDays * 86400000);
        return `${fmt(start)} – ${fmt(end)}, ${end.getFullYear()}`;
      },

      // Friendly window label that follows the selected header range.
      rangeLabel() {
        if (this.range === '7d') return 'last 7 days';
        if (this.range === '90d') return 'last 90 days';
        if (this.range === '12m') return 'last 12 months';
        if (this.range === 'ytd') return 'year to date';
        return 'last 30 days';
      },

      // ---------- KPI derived ----------
      maxRepMetric() {
        const r = this.reps;
        if (!r.length) return 1;
        return this.repMetric === 'garments'
          ? Math.max(...r.map((x) => x.garments), 1)
          : Math.max(...r.map((x) => x.revenue), 1);
      },
      maxGarmentUnits() {
        const g = this.topGarments;
        return g.length ? Math.max(...g.map((x) => x.units)) : 1;
      },
      pipelineTotalUnits() {
        return this.pipeline.reduce((s, p) => s + p.units, 0);
      },
      pipelineTotalValue() {
        return this.pipeline.reduce((s, p) => s + p.value, 0);
      },
      maxPipelineUnits() {
        return this.pipeline.length
          ? Math.max(...this.pipeline.map((p) => p.units))
          : 1;
      },

      // ---------- Trend chart ----------
      innerW() {
        return this.SVG_W - this.padL - this.padR;
      },
      innerH() {
        return this.SVG_H - this.padT - this.padB;
      },

      trendSeries() {
        const t = this.trend;
        if (!t)
          return {
            now: [],
            prev: [],
            fmt: (v) => v,
            short: (v) => v,
            color: '#458a77',
            deepColor: '#326856',
          };
        if (this.trendMode === 'orders')
          return {
            now: t.ordThis,
            prev: t.ordPrev,
            fmt: (v) => `${v} orders`,
            short: (v) => v,
            color: '#517898',
            deepColor: '#3e5e7c',
          };
        if (this.trendMode === 'garments')
          return {
            now: t.grmThis,
            prev: t.grmPrev,
            fmt: (v) => `${v} garments`,
            short: (v) => v,
            color: '#876a14',
            deepColor: '#6c5410',
          };
        return {
          now: t.revThis,
          prev: t.revPrev,
          fmt: (v) => this.fmtMoney(v),
          short: (v) => '$' + (v / 1000).toFixed(0) + 'k',
          color: '#458a77',
          deepColor: '#326856',
        };
      },

      n() {
        return this.trend?.months?.length || 0;
      },
      stepX() {
        return this.n > 1 ? this.innerW / (this.n - 1) : 0;
      },

      yMaxNice() {
        const s = this.trendSeries;
        if (!s || !s.now.length) return 1;
        const allMax = Math.max(...s.now, ...s.prev, 1);
        if (this.trendMode === 'revenue')
          return Math.ceil(allMax / 50000) * 50000 || 50000;
        return Math.ceil(allMax / 25) * 25 || 25;
      },

      yTicks() {
        return [0, 0.25, 0.5, 0.75, 1].map((t) => this.yMaxNice * t);
      },

      ptsNow() {
        const s = this.trendSeries;
        if (!s?.now?.length) return [];
        return s.now.map((v, i) => [
          this.padL + i * this.stepX,
          this.padT + this.innerH - (v / this.yMaxNice) * this.innerH,
        ]);
      },
      ptsPrev() {
        const s = this.trendSeries;
        if (!s?.prev?.length) return [];
        return s.prev.map((v, i) => [
          this.padL + i * this.stepX,
          this.padT + this.innerH - (v / this.yMaxNice) * this.innerH,
        ]);
      },
      pathNow() {
        return this.smoothPath(this.ptsNow);
      },
      pathPrev() {
        return this.smoothPath(this.ptsPrev);
      },
      areaNow() {
        const pts = this.ptsNow;
        if (!pts.length) return '';
        return (
          this.pathNow +
          ` L${pts[pts.length - 1][0]},${this.padT + this.innerH}` +
          ` L${pts[0][0]},${this.padT + this.innerH} Z`
        );
      },

      tipYoY() {
        if (!this.trendHover) return 0;
        const i = this.trendHover.idx;
        const now = this.trendSeries.now[i] || 0;
        const prev = this.trendSeries.prev[i] || 0;
        if (!prev) return 0;
        return parseFloat((((now - prev) / prev) * 100).toFixed(1));
      },

      // ---------- Combined mode (all 3 series, each scaled to its own range) ----
      trendCombined() {
        const t = this.trend;
        if (!t || !t.months || !t.months.length) return [];
        const defs = [
          {
            key: 'revenue',
            label: 'Revenue',
            color: '#458a77',
            now: t.revThis,
            prev: t.revPrev,
            fmt: (v) => this.fmtMoney(v, true),
          },
          {
            key: 'garments',
            label: 'Garments',
            color: '#876a14',
            now: t.grmThis,
            prev: t.grmPrev,
            fmt: (v) => String(v),
          },
          {
            key: 'orders',
            label: 'Orders',
            color: '#517898',
            now: t.ordThis,
            prev: t.ordPrev,
            fmt: (v) => String(v),
          },
        ];
        const inset = this.innerH * 0.08; // keep lines off the very edges
        const top = this.padT + inset;
        const h = this.innerH - inset * 2;
        // Group series by unit so Garments + Orders share a count-scale and
        // their visual heights reflect their numeric relationship (Garments is
        // always ≥ Orders, so its line should sit above). Revenue uses dollars
        // so it keeps its own scale.
        const countSeries = defs.filter((d) => d.key !== 'revenue');
        const countAll = countSeries.flatMap((d) => [
          ...d.now,
          ...(d.prev || []),
        ]);
        const countMin = countAll.length ? Math.min(...countAll) : 0;
        const countMax = countAll.length ? Math.max(...countAll) : 1;
        const countRange = countMax - countMin || 1;

        return defs.map((d) => {
          let min, range;
          if (d.key === 'revenue') {
            const all = [...d.now, ...(d.prev || [])];
            min = Math.min(...all);
            range = Math.max(...all) - min || 1;
          } else {
            // Garments + Orders share the same vertical scale.
            min = countMin;
            range = countRange;
          }
          const yScale = (v) => top + h - ((v - min) / range) * h;
          const pts = d.now.map((v, i) => [
            this.padL + i * this.stepX,
            yScale(v),
          ]);
          const prevPts = (d.prev || []).map((v, i) => [
            this.padL + i * this.stepX,
            yScale(v),
          ]);
          return {
            ...d,
            pts,
            path: this.smoothPath(pts),
            prevPath: prevPts.length >= 2 ? this.smoothPath(prevPts) : '',
          };
        });
      },
      trendYear() {
        return new Date().getFullYear();
      },
    },

    watch: {
      range() {
        this.loadDashboard();
      },
      storeId(val) {
        if (val) this.loadDashboard();
      },
      groupByOrder(val) {
        // Persist the preference and reset to the first page; only fires on user toggle.
        localStorage.setItem(
          'mtm.dashboard.groupActivityByOrder',
          val ? 'true' : 'false'
        );
        this.feedPage = 1;
        this.$store.commit('snackbar/showMessage', {
          message: 'Preference updated',
          color: 'rgba(0, 0, 0, 0.75)',
        });
      },
      customerMetric(val) {
        // Persist the Top Customers sort preference; only fires on user change.
        localStorage.setItem('mtm.dashboard.topCustomersMetric', val);
        this.$store.commit('snackbar/showMessage', {
          message: 'Preference updated',
          color: 'rgba(0, 0, 0, 0.75)',
        });
        this.$nextTick(this.syncRepListHeight);
      },
      repMetric(val) {
        // Persist the Sales by Rep sort preference; only fires on user change.
        localStorage.setItem('mtm.dashboard.salesByRepMetric', val);
        this.$store.commit('snackbar/showMessage', {
          message: 'Preference updated',
          color: 'rgba(0, 0, 0, 0.75)',
        });
        this.$nextTick(this.syncRepListHeight);
      },
    },

    mounted() {
      // 1. Synchronous restore from the localStorage cache so the very
      //    first paint of .dash-sections already reflects the user's
      //    last-known order — no visible reshuffle after mount.
      this._restoreSectionOrderFromCache();
      this._restoreHeroDismissedFromCache();
      if (this.storeId) this.loadDashboard();
      // 2. Async fetch from backend (authoritative). Overrides the cache
      //    if it differs — e.g. the user reordered on another device.
      //    Fire-and-forget: dashboard renders immediately with the
      //    cached order while this resolves in the background.
      this._fetchSectionOrderFromBackend();
      this._fetchHeroDismissedFromBackend();
      // Keep the trend SVG's viewBox width matched to its real pixel width so the
      // viewBox is 1:1 — prevents the axis text and hover circles from squishing.
      this.$nextTick(this.measureTrend);
      if (typeof ResizeObserver !== 'undefined') {
        this._trendRO = new ResizeObserver(() => this.measureTrend());
      }
      window.addEventListener('resize', this.measureTrend);
      this._syncRep = () => this.syncRepListHeight();
      window.addEventListener('resize', this._syncRep);
      // Re-match the left card whenever the right (Top Customers) card resizes.
      if (typeof ResizeObserver !== 'undefined') {
        this._repRO = new ResizeObserver(() => this.syncRepListHeight());
      }
    },

    beforeDestroy() {
      if (this._trendRO) this._trendRO.disconnect();
      if (this._repRO) this._repRO.disconnect();
      window.removeEventListener('resize', this.measureTrend);
      window.removeEventListener('resize', this._syncRep);
      // Don't leave the global loader stuck on if we navigate away mid-load.
      this.setLoading(false);
    },

    methods: {
      ...mapActions(['setLoading']),

      // -------- Section reorder ------------------------------------------------
      // Persistence is two-tiered:
      //   1. Backend  — source of truth, syncs across browsers/devices via
      //      /stores/user/dashboard-section-order. Authoritative.
      //   2. localStorage  — optimistic cache so the very first paint after
      //      a reload uses the user's last-known order instantly, without
      //      waiting for the API round-trip.
      //
      // Flow:
      //   mounted() → restore from cache → render → fetch from backend →
      //   if different, update Vue state AND cache. Drag end writes to
      //   cache immediately + fires a fire-and-forget PUT to the backend.

      // Source-of-truth default order. Editing here changes the order for any
      // user who hasn't dragged sections yet, and is the fallback for any
      // section that doesn't appear in a saved order (e.g. brand-new sections
      // added after a user already saved a custom order).
      defaultSectionOrder() {
        // Note: Due Soon is intentionally NOT here — it lives inside the
        // Recent Activity section's DOM and rides along with it whenever
        // the user reorders. Adding it back here would duplicate the card.
        return [
          { id: 'recent-orders', label: 'Recent Orders' },
          { id: 'performance', label: 'Performance' },
          { id: 'sales', label: 'Sales' },
          { id: 'production', label: 'Production' },
          { id: 'recent-activity', label: 'Recent Activity' },
          { id: 'pipeline', label: 'Pipeline' },
        ];
      },
      // User-keyed cache so two people sharing a browser don't see each
      // other's leftover order in the milliseconds before the backend
      // fetch overrides. Returns null when sub isn't available yet — the
      // restore/persist methods treat that as "skip cache, fall back to
      // defaults / no-op".
      _sectionStorageKey() {
        const sub = this.$auth && this.$auth.user && this.$auth.user.sub;
        return sub ? `mtm.dashboard.sectionOrder:${sub}` : null;
      },
      sectionStyle(id) {
        const idx = this.sectionOrder.findIndex((s) => s.id === id);
        // Fallback to a large number so any unknown section drops to the
        // bottom rather than overlapping known ones at order 0.
        return { order: idx >= 0 ? idx : 999 };
      },
      onSectionDragEnd() {
        // 1. Write to local cache so a reload-before-network paints with
        //    the new order. 2. Push to backend so the order follows the
        //    user to other browsers/devices.
        this._persistSectionOrderToCache();
        this._pushSectionOrderToBackend();
      },
      // Pure merge helper shared by cache- and backend-driven restores.
      // Honours saved order for known ids; appends any default that
      // wasn't in the saved list so future sections still appear without
      // forcing a reset.
      _mergeSectionOrder(savedIds, defaults) {
        const byId = new Map(defaults.map((s) => [s.id, s]));
        const known = savedIds
          .filter((id) => byId.has(id))
          .map((id) => byId.get(id));
        const remaining = defaults.filter((s) => !savedIds.includes(s.id));
        return [...known, ...remaining];
      },
      _persistSectionOrderToCache() {
        const key = this._sectionStorageKey();
        if (!key) return;
        try {
          localStorage.setItem(
            key,
            JSON.stringify(this.sectionOrder.map((s) => s.id))
          );
        } catch (_) {}
      },
      _restoreSectionOrderFromCache() {
        const defaults = this.defaultSectionOrder();
        const key = this._sectionStorageKey();
        if (!key) {
          this.sectionOrder = defaults;
          return;
        }
        try {
          const raw = localStorage.getItem(key);
          if (!raw) {
            this.sectionOrder = defaults;
            return;
          }
          const savedIds = JSON.parse(raw);
          this.sectionOrder = this._mergeSectionOrder(savedIds, defaults);
        } catch (_) {
          this.sectionOrder = defaults;
        }
      },
      async _fetchSectionOrderFromBackend() {
        const sub = this.$auth && this.$auth.user && this.$auth.user.sub;
        if (!sub) return;
        try {
          const resp = await this.$http.get(
            `/stores/user/dashboard-section-order/${sub}`
          );
          const csv = (resp && resp.data && resp.data.order) || '';
          // Empty string means "user has never customised" — keep
          // whatever we restored from cache (which will be defaults
          // for a never-seen user). Don't overwrite with empty.
          if (!csv) return;
          const savedIds = csv.split(',').filter(Boolean);
          if (!savedIds.length) return;
          this.sectionOrder = this._mergeSectionOrder(
            savedIds,
            this.defaultSectionOrder()
          );
          // Update cache so the next first-paint matches the latest
          // backend value even before the API responds.
          this._persistSectionOrderToCache();
        } catch (_) {
          // Backend down / 4xx / 5xx — silently keep the cached order
          // so the dashboard stays usable. Drag-saves keep going to
          // the cache; the next successful drag pushes to backend.
        }
      },
      async _pushSectionOrderToBackend() {
        const sub = this.$auth && this.$auth.user && this.$auth.user.sub;
        if (!sub) return;
        const order = this.sectionOrder.map((s) => s.id).join(',');
        try {
          await this.$http.put(`/stores/user/update-dashboard-section-order`, {
            userId: sub,
            order,
          });
        } catch (_) {
          // Swallow — local cache holds the value; the next successful
          // drag will retry the round-trip. We deliberately don't
          // queue/retry here because dashboard order is low-stakes:
          // worst case a single offline drag is "lost" and the user
          // re-drags when they're back online.
        }
      },

      // -------- Onboarding hero dismissal (mirrors section-order plumbing) ----
      _heroDismissedStorageKey() {
        const sub = this.$auth && this.$auth.user && this.$auth.user.sub;
        return sub ? `mtm.dashboard.heroDismissed:${sub}` : null;
      },
      _restoreHeroDismissedFromCache() {
        const key = this._heroDismissedStorageKey();
        if (!key) return;
        try {
          this.heroDismissed = localStorage.getItem(key) === 'true';
        } catch (_) {
          // Keep the default (false) if localStorage is unavailable.
        }
      },
      _persistHeroDismissedToCache() {
        const key = this._heroDismissedStorageKey();
        if (!key) return;
        try {
          localStorage.setItem(key, this.heroDismissed ? 'true' : 'false');
        } catch (_) {}
      },
      async _fetchHeroDismissedFromBackend() {
        const sub = this.$auth && this.$auth.user && this.$auth.user.sub;
        if (!sub) return;
        try {
          const resp = await this.$http.get(
            `/stores/user/dashboard-hero-dismissed/${sub}`
          );
          this.heroDismissed = !!(resp && resp.data && resp.data.dismissed);
          // Keep the cache in step with the authoritative backend value.
          this._persistHeroDismissedToCache();
        } catch (_) {
          // Backend down / 4xx / 5xx — silently keep the cached value so the
          // dashboard stays usable.
        }
      },
      async _pushHeroDismissedToBackend() {
        const sub = this.$auth && this.$auth.user && this.$auth.user.sub;
        if (!sub) return;
        try {
          await this.$http.put(`/stores/user/update-dashboard-hero-dismissed`, {
            userId: sub,
            dismissed: this.heroDismissed,
          });
        } catch (_) {
          // Swallow — local cache holds the value; low-stakes preference.
        }
      },
      onZeroHeroDismiss() {
        this.heroDismissed = true;
        this._persistHeroDismissedToCache();
        this._pushHeroDismissedToBackend();
      },

      // -------- API ------------------------------------------------------------
      async loadDashboard() {
        this.loading = true;
        // Use the app-wide branded loader (InternalApp's logo overlay) instead
        // of an inline spinner.
        this.setLoading(true);
        this.loadError = null;
        this.feedPage = 1;
        // Kick off the secondary widgets in parallel with the main payload so
        // they don't have to wait for the main request's round-trip.
        this.loadDueThisWeek();
        this.loadStatusTimers();
        try {
          const resp = await this.$http.get(
            `/dashboard/store/${this.storeId}?range=${this.range}`
          );
          this.dashData = resp.data;
        } catch (err) {
          this.loadError =
            err.response?.data?.message ||
            err.message ||
            'Failed to load dashboard';
        } finally {
          this.loading = false;
          this.setLoading(false);
        }
        // The trend SVG renders once data arrives — measure it so the viewBox is 1:1.
        this.$nextTick(() => {
          this.measureTrend();
          this.syncRepListHeight();
          // Attach the observer once the Top Customers card exists in the DOM.
          if (this._repRO && !this._repObserved && this.$refs.topCustCard) {
            this._repRO.observe(this.$refs.topCustCard);
            this._repObserved = true;
          }
        });
      },

      async loadDueThisWeek() {
        this.dueLoading = true;
        this.dueThisWeek = null;
        this.duePages = {};
        try {
          const resp = await this.$http.get(
            `/dashboard/store/${this.storeId}/due-this-week`
          );
          this.dueThisWeek = resp.data;
        } catch (err) {
          this.dueThisWeek = null;
        } finally {
          this.dueLoading = false;
        }
      },

      async loadStatusTimers() {
        this.statusTimers = null;
        try {
          const resp = await this.$http.get(
            `/dashboard/store/${this.storeId}/status-timers?range=${this.range}`
          );
          this.statusTimers = resp.data;
        } catch (err) {
          this.statusTimers = null;
        }
      },

      changeRange(r) {
        this.range = r;
        // watch fires loadDashboard
      },

      // -------- Match the trend SVG viewBox to its pixel width (1:1) -----------
      measureTrend() {
        const svg = this.$refs.trendSvg;
        if (!svg) return;
        // Attach the observer the first time the SVG actually exists in the DOM.
        if (this._trendRO && !this._trendObserved) {
          this._trendRO.observe(svg);
          this._trendObserved = true;
        }
        const w = svg.clientWidth;
        if (w > 0 && Math.abs(w - this.SVG_W) > 1) this.SVG_W = w;
      },

      // -------- Match Sales-by-Rep card height to Top Customers (scroll if taller)
      syncRepListHeight() {
        const list = this.$refs.repList;
        const repCard = this.$refs.repCard;
        const topCard = this.$refs.topCustCard;
        if (!repCard || !topCard) return;
        // Reset to natural sizes before measuring.
        repCard.style.height = 'auto';
        if (list) {
          list.style.maxHeight = 'none';
          list.style.overflowY = 'visible';
        }
        const rightH = topCard.getBoundingClientRect().height;
        if (rightH < 80) return;
        // Force the left card to the right card's height; let the list scroll to
        // fill it, showing a scrollbar only when the content actually overflows.
        const overhead = list
          ? repCard.getBoundingClientRect().height -
            list.getBoundingClientRect().height
          : 0;
        repCard.style.height = rightH + 'px';
        if (list) {
          const target = Math.max(60, Math.round(rightH - overhead));
          list.style.maxHeight = target + 'px';
          list.style.overflowY =
            list.scrollHeight > target + 2 ? 'auto' : 'hidden';
        }
      },

      // -------- SVG chart hover ------------------------------------------------
      onTrendMove(e) {
        if (!this.n) return;
        const svg = this.$refs.trendSvg;
        const wrap = this.$refs.trendWrap;
        if (!svg || !wrap) return;

        const svgRect = svg.getBoundingClientRect();
        const wrapRect = wrap.getBoundingClientRect();

        const xInSvg =
          ((e.clientX - svgRect.left) / svgRect.width) * this.SVG_W;
        const idx = Math.max(
          0,
          Math.min(this.n - 1, Math.round((xInSvg - this.padL) / this.stepX))
        );
        const xData = this.padL + idx * this.stepX;
        const xPx =
          svgRect.left - wrapRect.left + (xData / this.SVG_W) * svgRect.width;

        this.trendHover = { idx };

        // Sit to the right of the crosshair (with a comfortable gap); flip to the
        // left only when there isn't room. Pin vertically to the chart centre so
        // the card doesn't slide with the mouse. (Matches the Volume by Rep chart.)
        const TIP_W = this.trendMode === 'combined' ? 280 : 184;
        const GAP = 22;
        if (xPx + GAP + TIP_W > wrapRect.width) {
          this.tipFlip = true;
          this.tipLeft = xPx - GAP;
        } else {
          this.tipFlip = false;
          this.tipLeft = xPx + GAP;
        }
        this.tipTop = wrapRect.height / 2;
      },

      seriesYoY(s, idx) {
        const now = s.now[idx] || 0,
          prev = s.prev[idx] || 0;
        if (!prev) return 0;
        return parseFloat((((now - prev) / prev) * 100).toFixed(1));
      },

      // Color class for the YoY delta cell in the combined tooltip.
      // Returns '' (no color) when there's no comparison or the value is flat.
      deltaClassFor(s, idx) {
        if (!s.prev[idx]) return 'trend__tip__delta--flat';
        const v = this.seriesYoY(s, idx);
        if (v > 0) return 'trend__tip__delta--up';
        if (v < 0) return 'trend__tip__delta--down';
        return 'trend__tip__delta--flat';
      },

      // -------- SVG helpers ----------------------------------------------------
      smoothPath(pts) {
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

      tY(v) {
        return this.padT + this.innerH - (v / this.yMaxNice) * this.innerH;
      },

      // -------- Bar widths -----------------------------------------------------
      repBarW(rep) {
        const v = this.repMetric === 'garments' ? rep.garments : rep.revenue;
        return Math.round(((v || 0) / this.maxRepMetric) * 100);
      },
      garmentBarW(units) {
        return Math.round((units / this.maxGarmentUnits) * 100);
      },
      pipeBarW(units) {
        return Math.round((units / this.maxPipelineUnits) * 100);
      },
      altBarW(count) {
        return Math.round((count / this.maxAlterationCount) * 100);
      },
      fabBarW(units) {
        return Math.round((units / this.maxFabricUnits) * 100);
      },

      // -------- Mfr performance bar classes ------------------------------------
      onTimeCls(v) {
        return v >= 0.95 ? 'bar--good' : v >= 0.9 ? 'bar--warn' : 'bar--err';
      },
      issueCls(v) {
        return v <= 0.02 ? 'bar--good' : v <= 0.04 ? 'bar--warn' : 'bar--err';
      },

      // -------- Activity Log (ungrouped) inline label --------------------------
      // PO events show the PO number + fabric supplier; garment events show the
      // customer name.
      feedRowLabel(f) {
        if (f.id && f.id.indexOf('po-') === 0) {
          return f.customer ? `${f.order} · ${f.customer}` : f.order;
        }
        return f.customer;
      },

      // -------- Due This Week date label --------------------------------------
      dueDateLabel(ymd) {
        if (!ymd) return '';
        const dt = new Date(ymd + 'T00:00:00');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const diff = Math.round((dt - today) / 86400000);
        if (diff === 0) return 'Today';
        if (diff === 1) return 'Tomorrow';
        if (diff === -1) return '1d overdue';
        if (diff < 0) return `${Math.abs(diff)}d overdue`;
        return dt.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        });
      },

      // -------- Get Started hero: route to the relevant setup step -----------
      onZeroHeroAction(key) {
        switch (key) {
          case 'suppliers':
            this.$router.push('/settings?tab=manufacturers');
            break;
          case 'customer':
            this.$router.push('/customers');
            break;
          case 'order':
            this.$router.push('/orders');
            break;
          case 'link-measurements':
            this.$router.push('/settings?tab=connectedMeasurements');
            break;
          case 'style-template':
            this.$router.push('/settings?tab=templates');
            break;
        }
      },

      // -------- Due Soon per-group pagination (5 per page) --------------------
      duePageOf(key) {
        return this.duePages[key] || 1;
      },
      duePageCount(g) {
        return Math.max(1, Math.ceil(g.items.length / this.duePerPage));
      },
      duePagedItems(g) {
        const start = (this.duePageOf(g.key) - 1) * this.duePerPage;
        return g.items.slice(start, start + this.duePerPage);
      },
      setDuePage(key, p) {
        this.$set(this.duePages, key, p);
      },

      // -------- Upcoming status-timer expiry label ("Due in 2d") --------------
      timerDueLabel(ymd) {
        if (!ymd) return '';
        const dt = new Date(ymd + 'T00:00:00');
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const diff = Math.round((dt - today) / 86400000);
        if (diff <= 0) return 'Due today';
        if (diff === 1) return 'Due in 1d';
        return `Due in ${diff}d`;
      },

      // -------- Customer avatar (Cloudinary face thumbnail) --------------------
      updateAvatarURL(url) {
        if (!url) return '';
        const idx = url.indexOf('upload/');
        if (idx === -1) return url; // non-Cloudinary URL — use as-is
        const position = idx + 7;
        const transform =
          'c_thumb,g_face,h_175,w_175,e_fill_light,e_auto_color/';
        return url.slice(0, position) + transform + url.slice(position);
      },

      // -------- Export (CSV of current dashboard summary) ----------------------
      exportCsv() {
        const k = this.kpis;
        if (!k) return;
        const rows = [
          ['Metric', 'Value', 'Prev'],
          ['Revenue', k.revenue.value, k.revenue.prev],
          ['Orders', k.orders.value, k.orders.prev],
          ['Avg Order Value', k.aov.value, k.aov.prev],
          ['Repeat Order Rate %', k.repeatRate ? k.repeatRate.value : '', ''],
          [
            'Remake Rate %',
            k.remakeRate ? k.remakeRate.value : '',
            k.remakeRate ? k.remakeRate.prev : '',
          ],
        ];
        const csv = rows.map((r) => r.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dashboard-${this.range}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      },

      // -------- Formatters -----------------------------------------------------
      fmtMoney(n, compact = false) {
        if (compact && Math.abs(n) >= 1000) {
          if (Math.abs(n) >= 1_000_000)
            return '$' + (n / 1_000_000).toFixed(2) + 'M';
          return '$' + (n / 1000).toFixed(1) + 'k';
        }
        // Show cents only when the value actually has them, so whole-dollar
        // figures stay clean ($150) while invoice balances keep precision
        // ($149.50).
        const v = n || 0;
        const hasCents = Math.round(v * 100) % 100 !== 0;
        return (
          '$' +
          v.toLocaleString('en-US', {
            minimumFractionDigits: hasCents ? 2 : 0,
            maximumFractionDigits: 2,
          })
        );
      },

      compactK(n) {
        return ((n || 0) / 1000).toFixed(1) + 'k';
      },

      last8(arr) {
        return arr ? arr.slice(-8) : [];
      },

      initials(name) {
        if (!name) return '?';
        return name
          .split(/\s+/)
          .map((w) => w[0] || '')
          .join('')
          .slice(0, 2)
          .toUpperCase();
      },

      shortDate(iso) {
        if (!iso) return '';
        const d = new Date(iso + (iso.includes('T') ? '' : 'T00:00:00'));
        return d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
      },

      invoiceLabel(inv) {
        const MAP = {
          paid: 'Paid',
          open: 'Open',
          'balance-due': 'Balance Due',
        };
        return MAP[inv] || 'Open';
      },
      // Normalise any legacy / unknown status (e.g. 'draft') to 'open' so the
      // pill always lands on a real CSS class and renders the background.
      invoiceClass(inv) {
        return inv === 'paid' || inv === 'balance-due' ? inv : 'open';
      },

      rankCls(i) {
        return i === 0
          ? 'hbar__rank--gold'
          : i === 1
          ? 'hbar__rank--silver'
          : i === 2
          ? 'hbar__rank--bronze'
          : '';
      },
    },
  };
</script>

<style lang="scss">
  /* ============================================================
   Section-reorder v-menu content wrapper.

   Vuetify renders v-menu content in a portal at document.body, so
   this rule has to live OUTSIDE the .dash-root scope below — the
   menu's DOM is never a descendant of dash-root. Mirrors the
   existing .saved-filter-menu-content utility (used by the
   Garments column picker) so the overflow behaviour during a
   vuedraggable drag matches: the floating clone briefly inflates
   content height, and `overflow: hidden` keeps the menu from
   showing a temporary scrollbar.
   ============================================================ */
  .dash-section-reorder-menu {
    max-height: fit-content;
    overflow: hidden !important;
    background-color: white;
  }

  /* ============================================================
   MTM Dashboard CSS tokens — scoped under .dash-root to
   avoid conflicts with Vuetify global styles
   ============================================================ */

  .dash-root {
    /* Full-width page background: white at the very top, fading down to the
       page colour over the first ~260px, then solid #fafaf9 below. */
    background: linear-gradient(to bottom, #ffffff 0, #fafaf9 260px);
    background-color: #fafaf9;
    min-height: 100%;
    --mtm-primary: #706d62;
    --mtm-accent-2: #465d6a;
    --mtm-error: #954345;
    --mtm-success: #458a77;
    --mtm-warning: #ca8a0a;
    --mtm-fg-1: rgba(0, 0, 0, 0.9);
    --mtm-fg-2: rgba(0, 0, 0, 0.78);
    --mtm-fg-3: rgba(0, 0, 0, 0.68);
    --mtm-fg-5: rgba(0, 0, 0, 0.48);
    --mtm-fg-6: rgba(0, 0, 0, 0.38);
    --mtm-fg-7: rgba(0, 0, 0, 0.24);
    --mtm-border-1: rgba(0, 0, 0, 0.04);
    --mtm-border-2: rgba(0, 0, 0, 0.1);
    --mtm-border-3: rgba(0, 0, 0, 0.12);
    --mtm-bg-hover-row: rgba(0, 0, 0, 0.016);
    --mtm-bg-table-header: #fbfbfb;
    --mtm-radius-card: 10px;
    --mtm-font-display: 'Montserrat', sans-serif;
    --mtm-font-body: 'Roboto', sans-serif;
    --mtm-ls-tight: -0.014rem;
    --mtm-ls-caps: 0.07em;
    --mtm-fs-tiny: 0.68rem;
    --mtm-shadow-light: 0 2px 8px rgba(0, 0, 0, 0.08);
  }

  /* ---------- Loading / Error ---------- */
  .dash-error {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300px;
  }

  /* ---------- Page layout ---------- */
  /* Content lives in a v-container (centred); the background is on .dash-root so
   the colour spans the full width. The compound selector beats Vuetify's
   default .container max-width breakpoints. */
  .dash-root .page--dash {
    max-width: 1480px;
    margin: 0 auto;
    padding: 18px 26px 80px;
    font-family: var(--mtm-font-body);
  }

  /* ---------- Header ---------- */
  .dash-hd {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 6px 0 18px;
    flex-wrap: wrap;
  }
  .dash-hd__title {
    font-family: var(--mtm-font-display);
    font-size: 1.5rem;
    font-weight: 400;
    letter-spacing: -0.01rem;
    color: var(--mtm-fg-1);
    line-height: 1.1;
  }
  .dash-hd__sub {
    font-size: 0.76rem;
    color: var(--mtm-fg-5);
    margin-top: 2px;
  }
  .dash-hd__spacer {
    flex: 1;
  }
  .dash-hd-btn {
    font-size: 0.8rem !important;
    letter-spacing: 0.01em !important;
  }

  /* Segmented control */
  .seg {
    display: inline-flex;
    align-items: stretch;
    border: 1px solid var(--mtm-border-3);
    border-radius: 7px;
    background: #fff;
    overflow: hidden;
    height: 32px;
  }
  .seg__btn {
    border: none;
    background: transparent;
    font-family: var(--mtm-font-body);
    font-size: 0.78rem;
    color: var(--mtm-fg-3);
    padding: 0 12px;
    cursor: pointer;
    border-right: 1px solid var(--mtm-border-2);
    display: flex;
    align-items: center;
  }
  .seg__btn:last-child {
    border-right: none;
  }
  .seg__btn:hover {
    background: rgba(0, 0, 0, 0.025);
  }
  .seg__btn--on {
    background: var(--mtm-fg-1);
    color: #fff;
  }
  .seg__btn--on:hover {
    background: var(--mtm-fg-1);
    opacity: 0.9;
  }

  /* ---------- Reorder gear (dash-hd) ---------- */
  // Visually matches the segmented date-range control on its right: same
  // height, border, radius. The gear is a cog icon only — no text label —
  // because the dropdown that opens makes its purpose obvious.
  .dash-hd__gear {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: 1px solid var(--mtm-border-3);
    border-radius: 7px;
    background: #fff;
    cursor: pointer;
    transition: background 0.15s;
  }
  .dash-hd__gear:hover {
    background: rgba(0, 0, 0, 0.025);
  }
  // No focus/active outline by design: the gear sits right next to the
  // segmented date-range control, which also doesn't draw a focus ring,
  // and the v-menu's own open state is the visible affordance.
  .dash-hd__gear:focus,
  .dash-hd__gear:focus-visible,
  .dash-hd__gear:active {
    outline: none;
    box-shadow: none;
  }

  /* ---------- Reorder dropdown ---------- */
  // Mirrors the Garments column-picker's scoped SCSS exactly — same row
  // height (30px), same handle/cursor treatment, same chosen/ghost
  // outline & shadow. The rules below are scoped to .dash-section-reorder
  // because this stylesheet block isn't `scoped`, so we need an explicit
  // parent selector to avoid leaking into other components.
  .dash-section-reorder {
    min-width: 240px;

    // Vuetify default dense list-item height is 40px; the Garments picker
    // overrides it to 30px and we want the same compact feel here.
    .v-list.v-list--dense .v-list-item {
      min-height: 30px;
      height: 30px;
    }
    .filter-item {
      min-height: 30px;
      height: 30px;
    }
    .handle {
      &:after {
        opacity: 0 !important;
        position: relative;
      }
    }
    .v-list-item__content {
      > span.v-ripple__container {
        display: none;
      }
    }
    i.mdi-drag-vertical {
      transition: color 0s;
    }
    .handle.move:hover,
    .handle.move.v-icon:hover,
    .v-icon.handle.move:hover {
      cursor: ns-resize !important;
    }

    // Vuedraggable adds .sortable-chosen to the row that's being dragged
    // and .sortable-ghost to its placeholder. Dashboard intentionally uses
    // a heavier 2px primary outline (vs. Garments' 1px) so the selected
    // section reads as a more deliberate "I'm moving this" affordance —
    // the dropdown only has a handful of rows, so the extra emphasis
    // isn't visually noisy here.
    .sortable-chosen {
      opacity: 1 !important;
      background-color: #fff !important;
      border-radius: 4px;
      z-index: 999;
      outline: 2px solid var(--v-primary-base);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
    .sortable-ghost {
      outline: 2px solid var(--v-primary-base);
    }
  }

  /* ---------- Reorderable sections (flex stack) ---------- */
  // .dash-sections is a flex column container so each child's CSS `order`
  // controls visual position without touching DOM order. .dash-section is
  // just a wrapper carrying the order — its contents render exactly as
  // they did before (we don't restyle the inner cards).
  .dash-sections {
    display: flex;
    flex-direction: column;
  }
  .dash-section {
    /* No structural styling — the wrapper is purely an ordering target. */
  }

  /* ---------- Recent Orders ---------- */
  .ro-strip {
    margin-bottom: 14px;
  }
  .ro-strip__hd {
    display: flex;
    align-items: baseline;
    gap: 12px;
    padding: 24px 4px 12px;
    margin-bottom: 14px;
    border-bottom: 1px solid var(--mtm-border-2);
  }
  .ro-strip__hd h3 {
    margin: 0;
    font-family: var(--mtm-font-display);
    font-size: 0.82rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.16em;
    color: var(--mtm-fg-2);
  }
  .ro-strip__hd .sub {
    font-size: 0.76rem;
    color: var(--mtm-fg-5);
  }
  .ro-strip__hd .spacer {
    flex: 1;
  }
  .ro-strip__hd .mtm-link {
    font-size: 0.76rem;
    color: var(--mtm-fg-5);
    cursor: pointer;
  }
  .ro-strip__hd .mtm-link:hover {
    color: var(--mtm-fg-2);
  }

  .ro-scroller {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 12px;
  }
  .ro-card {
    background: #fff;
    border: 1px solid var(--mtm-border-2);
    border-radius: var(--mtm-radius-card);
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    cursor: pointer;
    min-height: 140px;
    transition:
      box-shadow 0.12s,
      outline-color 0.12s;
    outline: 0px solid transparent;
  }
  .ro-card:hover {
    box-shadow: var(--mtm-shadow-light);
    outline: 3px solid rgba(0, 0, 0, 0.06);
  }
  .ro-card__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
  }
  .ro-card__alias {
    font-size: 0.82rem;
    font-weight: 500;
    color: var(--mtm-fg-1);
    letter-spacing: 0.01rem;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-feature-settings: 'tnum';
  }
  .ro-card__alias .rush {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 3px;
    /* Match the rush chip used in StatusIcons.vue — light-pink ground,
       red mdi-timer-outline icon. */
    background: #fdf2f2;
  }
  .inv-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 20px;
    padding: 0 7px;
    border-radius: 4px;
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.025rem;
    text-transform: uppercase;
  }
  .inv-pill .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
  .inv-pill--paid {
    color: #2e7060;
    background: rgba(69, 138, 119, 0.1);
  }
  .inv-pill--open {
    color: #3e5e7c;
    background: rgba(81, 120, 152, 0.1);
  }
  .inv-pill--balance-due {
    color: #6e5418;
    background: rgba(140, 110, 50, 0.14);
  }
  .ro-card__cust {
    font-size: 0.92rem;
    font-weight: 500;
    color: var(--mtm-fg-1);
    letter-spacing: var(--mtm-ls-tight);
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ro-card__meta {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.74rem;
    color: var(--mtm-fg-5);
    margin-top: 3px;
    font-feature-settings: 'tnum';
  }
  .ro-card__meta .dot-sep {
    width: 2px;
    height: 2px;
    border-radius: 50%;
    background: var(--mtm-fg-7);
  }
  .ro-card__summary {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px dashed var(--mtm-border-2);
    font-size: 0.78rem;
    color: var(--mtm-fg-3);
    line-height: 1.4;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    display: -webkit-box;
    overflow: hidden;
  }
  .ro-card__summary .units {
    display: inline-block;
    background: rgba(0, 0, 0, 0.04);
    color: var(--mtm-fg-3);
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.03rem;
    padding: 1px 6px;
    border-radius: 3px;
    margin-right: 6px;
    vertical-align: 1px;
  }
  .ro-card__bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: auto;
    padding-top: 10px;
    gap: 8px;
  }
  .ro-card__open {
    width: 26px;
    height: 26px;
    border-radius: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--mtm-fg-5);
    background: rgba(0, 0, 0, 0.03);
    flex-shrink: 0;
    transition:
      background 0.12s,
      color 0.12s;
  }
  .ro-card:hover .ro-card__open {
    color: var(--mtm-fg-1);
    background: rgba(0, 0, 0, 0.06);
  }
  .ro-card__amount-row {
    display: inline-flex;
    align-items: baseline;
    gap: 10px;
  }
  .ro-card__amount {
    font-size: 1rem;
    font-weight: 500;
    color: var(--mtm-fg-1);
    font-feature-settings: 'tnum';
  }
  .ro-card__balance {
    font-size: 0.72rem;
    /* Amber a touch darker than --mtm-warning for legibility, but lighter than
       the Balance Due pill text. */
    color: #8a6a1f;
    font-feature-settings: 'tnum';
    white-space: nowrap;
  }

  /* mini avatar in order cards */
  .mini-avatar {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.12);
    color: rgba(0, 0, 0, 0.6);
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
  }
  .mini-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: saturate(0.5);
  }

  /* ---------- Section header ---------- */
  .section-hd {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    padding: 24px 4px 12px;
    margin-bottom: 14px;
    border-bottom: 1px solid var(--mtm-border-2);
  }
  .section-hd__label {
    font-family: var(--mtm-font-display);
    font-size: 0.82rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.16em;
    color: var(--mtm-fg-2);
  }
  .section-hd__sub {
    font-size: 0.76rem;
    color: var(--mtm-fg-5);
  }

  /* ---------- KPI strip ---------- */
  .kpi-row {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 12px;
    margin-bottom: 14px;
  }
  .kpi {
    background: #fff;
    border: 1px solid var(--mtm-border-2);
    border-radius: var(--mtm-radius-card);
    padding: 14px 16px 12px;
    display: flex;
    flex-direction: column;
    min-height: 116px;
    overflow: hidden;
  }
  .kpi__label {
    font-size: var(--mtm-fs-tiny);
    text-transform: uppercase;
    letter-spacing: var(--mtm-ls-caps);
    color: var(--mtm-fg-5);
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .kpi__value {
    font-family: var(--mtm-font-display);
    font-size: 1.85rem;
    font-weight: 400;
    color: var(--mtm-fg-1);
    letter-spacing: -0.01rem;
    font-feature-settings: 'tnum';
    margin-top: 6px;
    line-height: 1.1;
  }
  .kpi__value sup {
    font-size: 1rem;
    vertical-align: 0.45em;
    margin-right: 1px;
    font-weight: 300;
    color: var(--mtm-fg-3);
  }
  .kpi__row2 {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-top: 8px;
    gap: 8px;
  }
  .kpi__delta {
    font-size: 0.76rem;
    font-feature-settings: 'tnum';
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px 6px;
    border-radius: 4px;
    font-weight: 500;
  }
  .kpi__delta--up {
    color: var(--mtm-success);
    background: rgba(69, 138, 119, 0.1);
  }
  .kpi__delta--down {
    color: var(--mtm-error);
    background: rgba(149, 67, 69, 0.1);
  }
  .kpi__delta--flat {
    color: var(--mtm-fg-5);
    background: rgba(0, 0, 0, 0.05);
  }
  .kpi__delta--new {
    color: var(--mtm-fg-5);
    background: transparent;
    border: 1px dashed rgba(0, 0, 0, 0.18);
    font-size: 0.66rem;
    letter-spacing: var(--mtm-ls-caps);
    text-transform: uppercase;
    font-weight: 600;
    padding: 1px 7px;
  }
  .kpi__sub {
    font-size: 0.74rem;
    color: var(--mtm-fg-5);
    margin-top: 6px;
  }
  .kpi__spark {
    width: 100px;
    height: 32px;
    display: block;
  }

  /* ---------- Dashboard card ---------- */
  .dcard {
    background: #fff;
    border: 1px solid var(--mtm-border-2);
    border-radius: var(--mtm-radius-card);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .dcard__hd {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 18px 10px;
  }
  .dcard__hd h3 {
    margin: 0;
    font-family: var(--mtm-font-display);
    font-size: 1rem;
    font-weight: 500;
    color: var(--mtm-fg-1);
    letter-spacing: 0.01rem;
  }
  .dcard__hd .sub {
    font-size: 0.74rem;
    color: var(--mtm-fg-5);
  }
  .dcard__hd .spacer {
    flex: 1;
  }
  .dcard__hd .micro-tabs {
    display: inline-flex;
    border: 1px solid var(--mtm-border-3);
    border-radius: 5px;
    overflow: hidden;
    height: 24px;
  }
  .dcard__hd .micro-tabs button {
    border: none;
    background: transparent;
    font-size: 0.72rem;
    color: var(--mtm-fg-3);
    padding: 0 10px;
    cursor: pointer;
    border-right: 1px solid var(--mtm-border-2);
    font-family: var(--mtm-font-body);
  }
  .dcard__hd .micro-tabs button:last-child {
    border-right: none;
  }
  .dcard__hd .micro-tabs button.on {
    background: var(--mtm-fg-1);
    color: #fff;
  }
  .dcard__body--pad {
    padding: 4px 18px 18px;
  }

  /* ---------- Volume by Rep chart ---------- */
  .vol-area {
    display: grid;
    grid-template-columns: 1fr 180px;
    gap: 14px;
    padding: 6px 18px 16px;
  }
  .vol-svg-wrap {
    position: relative;
  }
  .vol-svg {
    width: 100%;
    height: 240px;
    display: block;
  }

  /* layered-lines tooltip */
  .vol-tip {
    position: absolute;
    background: rgba(28, 28, 28, 0.97);
    color: #fff;
    font-family: Roboto, sans-serif;
    font-size: 0.76rem;
    padding: 10px 12px;
    border-radius: 6px;
    pointer-events: none;
    white-space: nowrap;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
    min-width: 150px;
    z-index: 8;
  }
  .vol-tip__title {
    font-weight: 600;
    margin-bottom: 6px;
    font-size: 0.8rem;
  }
  .vol-tip__row {
    display: grid;
    grid-template-columns: 8px 1fr auto;
    align-items: center;
    gap: 8px;
    padding: 1.5px 0;
  }
  .vol-tip__dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .vol-tip__lbl {
    color: rgba(255, 255, 255, 0.7);
  }
  .vol-tip__val {
    font-feature-settings: 'tnum';
    color: #fff;
  }
  .vol-legend {
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding-top: 6px;
    border-left: 1px solid var(--mtm-border-1);
    padding-left: 14px;
    max-height: 240px;
    overflow-y: auto;
  }
  .vol-legend__item {
    display: grid;
    grid-template-columns: 12px 1fr auto;
    align-items: center;
    gap: 8px;
    padding: 5px 6px;
    border: none;
    background: transparent;
    font-family: var(--mtm-font-body);
    font-size: 0.76rem;
    color: var(--mtm-fg-2);
    cursor: pointer;
    border-radius: 4px;
    text-align: left;
    letter-spacing: var(--mtm-ls-tight);
    transition:
      opacity 0.15s,
      background 0.15s;
  }
  .vol-legend__item:hover {
    background: rgba(0, 0, 0, 0.03);
  }
  .vol-legend__item .sw {
    width: 10px;
    height: 10px;
    border-radius: 2px;
  }
  .vol-legend__item .nm {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--mtm-fg-2);
  }
  .vol-legend__item .ttl {
    font-feature-settings: 'tnum';
    color: var(--mtm-fg-5);
    font-weight: 500;
  }
  .vol-legend__item.on {
    background: rgba(0, 0, 0, 0.04);
  }
  .vol-legend__item.on .nm {
    color: var(--mtm-fg-1);
    font-weight: 500;
  }
  .vol-legend__item.off {
    opacity: 0.45;
  }
  .vol-legend__trend {
    margin-left: 4px;
    font-size: 0.68rem;
  }
  .vol-legend__trend--up {
    color: var(--mtm-success);
  }
  .vol-legend__trend--down {
    color: var(--mtm-error);
  }
  .vol-legend__trend--flat {
    color: var(--mtm-fg-6);
  }

  /* ---------- Activity Log feed ---------- */
  .feed {
    padding: 0 18px 8px;
  }
  .feed__group {
    padding: 10px 0 4px;
    border-top: 1px solid var(--mtm-border-2);
  }
  .feed__group:first-child {
    border-top: none;
  }
  .feed__group-hd {
    display: flex;
    align-items: baseline;
    gap: 8px;
    padding: 4px 0 6px;
    font-size: 0.76rem;
    color: var(--mtm-fg-5);
    letter-spacing: var(--mtm-ls-tight);
  }
  .feed__group-order {
    font-feature-settings: 'tnum';
    font-weight: 600;
    color: var(--mtm-fg-1);
    letter-spacing: 0.01em;
  }
  .feed__group-sep {
    color: var(--mtm-fg-6);
  }
  .feed__group-cust {
    font-weight: 500;
    color: var(--mtm-fg-2);
  }
  .feed__group-continued {
    font-weight: 400;
    font-style: italic;
    color: var(--mtm-fg-5);
    margin-left: 2px;
  }
  .feed__group-count {
    margin-left: auto;
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.12em;
    font-weight: 600;
    color: var(--mtm-fg-5);
  }
  .feed__row {
    display: grid;
    grid-template-columns: 24px 1fr auto;
    gap: 10px;
    padding: 9px 0;
    border-top: 1px solid var(--mtm-border-1);
    font-size: 0.82rem;
    color: var(--mtm-fg-2);
    letter-spacing: var(--mtm-ls-tight);
    line-height: 1.4;
    align-items: flex-start;
  }
  .feed__row:first-child {
    border-top: none;
  }
  .feed__group .feed__row {
    border-top: 1px solid var(--mtm-border-1);
  }
  .feed__group .feed__row:first-of-type {
    border-top: none;
  }
  /* inline order/customer label when ungrouped */
  .feed__ctx {
    font-weight: 600;
    color: var(--mtm-fg-1);
    font-feature-settings: 'tnum';
  }
  .feed__ctx-sep {
    color: var(--mtm-fg-6);
  }
  /* rush / remake / ship-to-customer flag chips — match StatusIcons.vue
     so the same visual vocabulary follows the user across the app. */
  .feed__flags {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    margin-left: 6px;
    vertical-align: -4px;
  }
  .feed__flag {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 3px;
  }
  .feed__flag--rush {
    background: #fdf2f2;
  }
  .feed__flag--remake {
    background: #fef6eb;
  }
  .feed__flag--ship {
    background: #f2f6ff;
  }

  /* ---------- Due This Week ---------- */
  .due__loading {
    display: flex;
    justify-content: center;
    padding: 24px 0 28px;
  }
  .due {
    padding: 4px 18px 12px;
  }
  .due__group + .due__group {
    margin-top: 10px;
  }
  .due__group-hd {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 0 4px;
  }
  .due__chip {
    display: inline-flex;
    align-items: center;
    height: 20px;
    padding: 0 9px 0 7px;
    border-radius: 5px;
    color: #fff;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .due__count {
    font-size: 0.68rem;
    font-weight: 600;
    color: var(--mtm-fg-5);
    font-feature-settings: 'tnum';
  }
  .due__row {
    display: grid;
    /* Fixed first (garment #) and last (date) columns so the flexible customer /
     type columns line up across every row regardless of number/date length. */
    grid-template-columns: 104px 1.1fr 1fr 84px;
    gap: 10px;
    align-items: center;
    padding: 7px 0;
    border-top: 1px solid var(--mtm-border-1);
    font-size: 0.82rem;
    letter-spacing: var(--mtm-ls-tight);
  }
  .due__num {
    font-weight: 600;
    color: var(--mtm-fg-1);
    font-feature-settings: 'tnum';
    white-space: nowrap;
  }
  .due__cust {
    color: var(--mtm-fg-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .due__type {
    color: var(--mtm-fg-5);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .due__when {
    color: var(--mtm-fg-5);
    font-size: 0.74rem;
    text-align: right;
    white-space: nowrap;
    font-feature-settings: 'tnum';
  }
  .due__status {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .due__dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex: 0 0 auto;
  }
  .due .due__pager {
    padding: 2px 0 4px;
    border-top: none;
  }
  .due__more {
    font-size: 0.74rem;
    color: var(--mtm-fg-5);
    padding: 6px 0 2px;
  }
  /* compact "Group by order" toggle in the card header */
  .feed-toggle {
    margin: 0 !important;
    padding: 0 !important;
  }
  .feed-toggle ::v-deep .v-label {
    font-size: 0.76rem;
    color: var(--mtm-fg-5);
    letter-spacing: var(--mtm-ls-tight);
  }
  .feed-toggle ::v-deep .v-input--selection-controls__input {
    margin-right: 6px;
  }
  .feed__icon {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    background: rgba(0, 0, 0, 0.04);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-top: 1px;
  }
  .feed__when {
    font-size: 0.72rem;
    color: var(--mtm-fg-5);
    font-feature-settings: 'tnum';
    white-space: nowrap;
  }
  .feed__pager {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
    padding: 8px 18px 12px;
    border-top: 1px solid var(--mtm-border-1);
  }
  .feed__pager-info {
    font-size: 0.74rem;
    color: var(--mtm-fg-5);
    font-feature-settings: 'tnum';
    letter-spacing: 0.02em;
    min-width: 42px;
    text-align: center;
  }
  .feed__pager-btn {
    width: 26px;
    height: 26px;
    border-radius: 5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--mtm-fg-5);
    background: transparent;
    border: none;
    cursor: pointer;
    transition:
      background 0.15s,
      color 0.15s;
  }
  .feed__pager-btn:hover:not(:disabled) {
    background: rgba(0, 0, 0, 0.04);
    color: var(--mtm-fg-2);
  }
  .feed__pager-btn:disabled {
    opacity: 0.3;
    cursor: default;
  }

  /* ---------- 12-col grid ----------
   Scoped under .dash-root so these beat Vuetify's global .col-6/.col-12
   (which set flex/max-width:50%/padding and otherwise collapse the cards). */
  .dash-root .grid-12 {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 14px;
  }
  .dash-root .col-6,
  .dash-root .col-12 {
    min-width: 0;
    max-width: none;
    padding: 0;
    flex: initial;
  }
  .dash-root .col-6 {
    grid-column: span 6;
  }
  .dash-root .col-12 {
    grid-column: span 12;
  }

  /* Blue beta-access notice shown at the top of the dashboard. */
  .dash-root .beta-notice {
    display: flex;
    align-items: center;
    background: #eaf1f8;
    color: #3e5e7c;
    border: 1px solid #cdd9e7;
    border-left: 3px solid #517898;
    border-radius: 6px;
    padding: 9px 14px;
    margin-bottom: 16px;
    font-size: 0.82rem;
    letter-spacing: var(--mtm-ls-tight);
  }
  /* Both cards in a "stretch" row fill their (equal-height) grid columns. */
  .dash-root .grid-12--stretch .col-6 > .dcard {
    height: 100%;
  }

  /* ---------- Revenue trend chart ---------- */
  .trend {
    position: relative;
    padding: 4px 18px 18px;
  }
  .trend__legend {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 0.76rem;
    color: var(--mtm-fg-3);
    padding: 2px 0 10px;
  }
  .trend__legend .swatch {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 2px;
    vertical-align: -1px;
    margin-right: 6px;
  }
  .trend__svg {
    width: 100%;
    height: 220px;
    display: block;
  }
  .trend__tip {
    position: absolute;
    background: rgba(31, 31, 31, 0.94);
    color: #fff;
    font-size: 0.74rem;
    padding: 8px 10px;
    border-radius: 5px;
    pointer-events: none; /* transform set inline (right-of-crosshair w/ flip) */
    white-space: nowrap;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
    z-index: 8;
    width: 184px;
    box-sizing: border-box;
  }
  .trend__tip .lbl {
    color: rgba(255, 255, 255, 0.6);
    font-feature-settings: 'tnum';
    flex: 1;
  }
  .trend__tip .val {
    font-feature-settings: 'tnum';
    font-weight: 500;
  }
  /* NB: override Vuetify's global .row (negative gutter margins + wrap). */
  .trend__tip .row {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 8px;
    margin: 0;
  }
  .trend__tip .row + .row {
    margin: 3px 0 0;
  }
  .trend__tip .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex: 0 0 auto;
  }
  /* combined tooltip: month + 3 rows of label · value · YoY */
  /* Combined-mode tooltip: 5-column grid — bullet, label, this yr, last yr, Δ. */
  .trend__tip--combined {
    width: 280px;
  }
  .trend__tip__hd,
  .trend__tip__row {
    display: grid;
    grid-template-columns: 8px 1fr auto auto auto;
    align-items: center;
    column-gap: 12px;
  }
  .trend__tip__hd {
    padding-bottom: 5px;
    margin-bottom: 5px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  }
  .trend__tip__row + .trend__tip__row {
    margin-top: 4px;
  }
  .trend__tip__title {
    grid-column: 1 / span 2;
    font-weight: 600;
    letter-spacing: 0.01em;
  }
  .trend__tip__col-h {
    font-size: 0.66rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.5);
    font-weight: 600;
    text-align: right;
    min-width: 48px;
  }
  .trend__tip__bullet {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .trend__tip__label {
    color: rgba(255, 255, 255, 0.7);
  }
  .trend__tip__num {
    font-feature-settings: 'tnum';
    font-weight: 500;
    text-align: right;
    min-width: 48px;
  }
  .trend__tip__num--prev {
    color: rgba(255, 255, 255, 0.55);
    font-weight: 400;
  }
  .trend__tip__delta {
    font-feature-settings: 'tnum';
    font-weight: 600;
    text-align: right;
    min-width: 48px;
  }
  .trend__tip__delta--up {
    color: #7adcb3;
  }
  .trend__tip__delta--down {
    color: #f08a8d;
  }
  .trend__tip__delta--flat {
    color: rgba(255, 255, 255, 0.45);
  }

  /* ---------- Horizontal bars ---------- */
  .hbars {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .hbars[style*='auto'] {
    padding-right: 8px;
  }
  .hbars::-webkit-scrollbar {
    width: 7px;
  }
  .hbars::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.16);
    border-radius: 4px;
  }
  .hbars::-webkit-scrollbar-track {
    background: transparent;
  }
  .hbar {
    display: grid;
    grid-template-columns: 24px 1fr auto;
    align-items: center;
    gap: 12px;
    padding: 7px 0;
  }
  .hbar__rank {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    background: rgba(0, 0, 0, 0.04);
    font-size: 0.72rem;
    color: var(--mtm-fg-3);
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-feature-settings: 'tnum';
  }
  .hbar__rank--gold {
    background: #f6efd9;
    color: #876a14;
  }
  .hbar__rank--silver {
    background: #ecedef;
    color: #4f5a66;
  }
  .hbar__rank--bronze {
    background: #f0e3d6;
    color: #7a4d2a;
  }
  .hbar__main {
    min-width: 0;
  }
  .hbar__top {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
    min-width: 0;
  }
  .hbar__top .name {
    font-size: 14px;
    font-weight: 400;
    color: var(--mtm-fg-1);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
  }
  .hbar__top .meta {
    font-size: 0.74rem;
    color: var(--mtm-fg-5);
    font-feature-settings: 'tnum';
    flex: 0 0 auto;
  }
  .hbar__track {
    height: 5px;
    background: rgba(0, 0, 0, 0.04);
    border-radius: 4px;
    overflow: hidden;
    position: relative;
  }
  .hbar__fill {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    border-radius: 4px;
  }
  .hbar__fill--rep {
    background: linear-gradient(90deg, #7d949f, var(--mtm-accent-2));
  }
  .hbar__fill--alt {
    background: linear-gradient(90deg, #7d949f, var(--mtm-accent-2));
  }
  .hbar__fill--fab {
    background: linear-gradient(90deg, #7d949f, var(--mtm-accent-2));
  }
  .hbar__num {
    font-feature-settings: 'tnum';
    font-size: 0.86rem;
    color: var(--mtm-fg-1);
    font-weight: 500;
    text-align: right;
    white-space: nowrap;
  }
  .hbar__delta {
    font-size: 0.72rem;
    font-feature-settings: 'tnum';
    margin-left: 6px;
  }
  .hbar__delta--up {
    color: var(--mtm-success);
  }
  .hbar__delta--down {
    color: var(--mtm-error);
  }
  .hbar__delta--flat {
    color: var(--mtm-fg-6);
  }

  /* ---------- dcard header icon button ---------- */
  .dcard__hd .icon-btn {
    width: 26px;
    height: 26px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 5px;
    cursor: pointer;
    color: var(--mtm-fg-5);
  }
  .dcard__hd .icon-btn:hover {
    background: rgba(0, 0, 0, 0.04);
    color: var(--mtm-fg-2);
  }

  /* ---------- Compare-toggle chip (header) ---------- */
  .compare-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    padding: 0 12px;
    border-radius: 7px;
    border: 1px solid var(--mtm-border-3);
    background: #fff;
    font-size: 0.78rem;
    color: var(--mtm-fg-3);
    cursor: pointer;
    font-family: var(--mtm-font-body);
  }
  .compare-chip .v-icon {
    color: var(--mtm-fg-5);
  }
  .compare-chip:hover {
    background: rgba(0, 0, 0, 0.025);
  }

  /* ---------- Manufacturer Performance ---------- */
  .mfr-row {
    display: grid;
    grid-template-columns: 1.4fr 0.9fr 0.9fr 0.9fr;
    gap: 12px;
    padding: 11px 18px;
    border-top: 1px solid var(--mtm-border-1);
    align-items: center;
  }
  .mfr-row:first-of-type {
    border-top: none;
  }
  .mfr-row.hd {
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: var(--mtm-ls-caps);
    color: var(--mtm-fg-5);
    font-weight: 600;
    background: var(--mtm-bg-table-header);
    padding: 8px 18px;
    border-bottom: 1px solid var(--mtm-border-2);
    border-top: none;
  }
  .mfr-row .nm {
    font-weight: 400;
    font-size: 14px;
    color: var(--mtm-fg-1);
  }
  .mfr-row .val {
    font-size: 0.86rem;
    color: var(--mtm-fg-2);
    font-feature-settings: 'tnum';
  }
  .mfr-row .barwrap {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .mfr-row .bar {
    flex: 1;
    height: 6px;
    background: rgba(0, 0, 0, 0.05);
    border-radius: 3px;
    overflow: hidden;
  }
  .mfr-row .bar > i {
    display: block;
    height: 100%;
    border-radius: 3px;
  }
  .mfr-row .bar--good > i {
    background: var(--mtm-success);
  }
  .mfr-row .bar--warn > i {
    background: var(--mtm-warning);
  }
  .mfr-row .bar--err > i {
    background: var(--mtm-error);
  }

  /* ---------- Order Activity heatmap ---------- */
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
    color: var(--mtm-fg-5);
    text-align: right;
    padding-right: 4px;
    font-weight: 500;
  }
  .heat__col-label {
    font-size: 0.68rem;
    color: var(--mtm-fg-5);
    text-align: center;
    font-feature-settings: 'tnum';
  }
  .heat__legend {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.7rem;
    color: var(--mtm-fg-5);
    margin-top: 10px;
    justify-content: flex-end;
  }
  .heat__legend .sw {
    width: 14px;
    height: 10px;
    border-radius: 2px;
    background: rgba(112, 109, 98, 0.1);
  }

  /* rep avatar bubble */
  .rep-avatar {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    color: #fff;
    font-size: 8px;
    font-weight: 700;
    letter-spacing: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  /* ---------- Top Customers ---------- */
  .tc-row {
    display: grid;
    grid-template-columns: 32px 1fr auto;
    gap: 12px;
    align-items: center;
    padding: 10px 18px;
    border-top: 1px solid var(--mtm-border-1);
    cursor: pointer;
  }
  .tc-row:first-child {
    border-top: none;
  }
  .tc-row:hover {
    background: var(--mtm-bg-hover-row);
  }
  .tc-row__name {
    font-size: 0.9rem;
    font-weight: 500;
    color: var(--mtm-fg-1);
    display: flex;
    align-items: center;
    /* 6px between chips; the first chip gets an extra 8px of breathing room
       from the customer name via its left margin below. */
    gap: 6px;
  }
  .tc-row__name .tag-chip:first-of-type {
    margin-left: 8px;
  }
  .tc-row__meta {
    font-size: 0.74rem;
    color: var(--mtm-fg-5);
    margin-top: 2px;
    font-feature-settings: 'tnum';
  }
  .tc-row__spend {
    font-size: 0.95rem;
    font-weight: 500;
    color: var(--mtm-fg-1);
    font-feature-settings: 'tnum';
    text-align: right;
  }
  .tc-row__spend .cap {
    font-size: 0.68rem;
    color: var(--mtm-fg-5);
    text-transform: uppercase;
    letter-spacing: var(--mtm-ls-caps);
    display: block;
    margin-top: 1px;
    font-weight: 600;
  }
  .cust-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;
  }
  .cust-avatar__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
  }
  .dash-root .cust-avatar__img {
    filter: saturate(0.5);
  }
  /* Match the canonical customer-tag pill used elsewhere in the app
     match the group chips on the customer profile (CustomerDetail.vue
     .tags-input-badge): light-lavender pill, dark blue-purple text, no
     close icon. */
  .tag-chip {
    display: inline-block;
    font-size: 0.72rem;
    font-weight: 400;
    line-height: 1;
    padding: 4px 8px;
    border-radius: 16px;
    background: #f2f2f9;
    color: #2d4274;
    &:first-of-type {
      margin-left: 8px;
    }
  }

  /* ---------- Top Garments table ---------- */
  .gtable {
    width: 100%;
    border-collapse: collapse;
  }
  .gtable th {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: var(--mtm-ls-caps);
    font-weight: 600;
    color: var(--mtm-fg-5);
    text-align: left;
    padding: 8px 18px;
    border-bottom: 1px solid var(--mtm-border-2);
    background: var(--mtm-bg-table-header);
  }
  .gtable th.num {
    text-align: right;
  }
  .gtable td {
    padding: 10px 18px;
    border-bottom: 1px solid var(--mtm-border-1);
    font-size: 0.86rem;
    color: var(--mtm-fg-2);
    font-feature-settings: 'tnum';
  }
  .gtable td.num {
    text-align: right;
  }
  .gtable tr:last-child td {
    border-bottom: none;
  }
  .gtable tr:hover td {
    background: var(--mtm-bg-hover-row);
  }
  .gtable .type {
    font-weight: 400;
    font-size: 14px;
    color: var(--mtm-fg-1);
  }
  .gtable .mfr {
    font-size: 0.76rem;
    color: var(--mtm-fg-5);
    margin-top: 1px;
  }
  .gtable .units-mini {
    display: inline-block;
    vertical-align: -2px;
    width: 60px;
    height: 4px;
    border-radius: 2px;
    background: rgba(0, 0, 0, 0.05);
    margin-left: 10px;
    overflow: hidden;
    position: relative;
  }
  .gtable .units-mini > i {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #7d949f, var(--mtm-accent-2));
    border-radius: 2px;
  }

  /* ---------- Pipeline ---------- */
  .pipe-row {
    display: grid;
    grid-template-columns: 14px 160px 1fr 80px 110px;
    gap: 12px;
    align-items: center;
    padding: 9px 18px;
    border-top: 1px solid var(--mtm-border-1);
  }
  .pipe-row:first-child {
    border-top: none;
  }
  .pipe-scroll {
    padding: 4px 0 0;
    max-height: 290px;
    overflow-y: auto;
    scrollbar-gutter: stable;
  }
  .pipe-row .swatch {
    width: 10px;
    height: 10px;
    border-radius: 2px;
  }
  .pipe-row .label {
    font-size: 0.86rem;
    font-weight: 500;
    color: var(--mtm-fg-1);
  }
  .pipe-row .units {
    font-feature-settings: 'tnum';
    font-size: 0.86rem;
    color: var(--mtm-fg-2);
    text-align: right;
  }
  .pipe-row .value {
    font-feature-settings: 'tnum';
    font-size: 0.86rem;
    color: var(--mtm-fg-1);
    font-weight: 500;
    text-align: right;
  }
  .pipe-row .track {
    height: 6px;
    background: rgba(0, 0, 0, 0.04);
    border-radius: 4px;
    overflow: hidden;
  }
  .pipe-row .track > i {
    display: block;
    height: 100%;
    border-radius: 4px;
  }

  /* ---------- Empty state ---------- */
  .empty-state {
    padding: 28px 18px;
    text-align: center;
    font-size: 0.84rem;
    color: var(--mtm-fg-5);
  }

  /* ---------- Responsive ---------- */
  @media (max-width: 1180px) {
    .kpi-row {
      grid-template-columns: repeat(3, 1fr);
    }
    .dash-root .col-6 {
      grid-column: span 12;
    }
  }
  @media (max-width: 720px) {
    .kpi-row {
      grid-template-columns: repeat(2, 1fr);
    }
    .pipe-row {
      grid-template-columns: 14px 1fr 60px 90px;
    }
    .pipe-row .track {
      display: none;
    }
  }
</style>
