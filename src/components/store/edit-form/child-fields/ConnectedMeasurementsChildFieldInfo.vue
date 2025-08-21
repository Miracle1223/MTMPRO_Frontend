<template>
  <v-card flat>
    <v-card-text class="pa-0">
      <div class="d-flex align-center pb-0 explainer grey--text banner-row">
        <!-- Loader -->
        <div v-if="loading" class="d-flex align-center relative">
          <v-progress-circular
            indeterminate
            size="18"
            width="2"
            color="grey lighten-2"
            class="ma-0 absolute"
          />
        </div>

        <v-fade-transition>
          <div v-if="!loading" class="d-flex align-center w-100">
            <transition name="cm-fade" mode="out-in" leave-absolute>
              <div
                v-if="bannerText"
                :key="bannerId"
                class="d-flex align-center w-100"
              >
                <v-icon class="mr-1" size="22" :color="bannerIconColor">
                  mdi-link-box-variant
                </v-icon>
                <div>{{ bannerText }}</div>
                <v-spacer />
                <v-btn
                  v-if="showManage"
                  small
                  class="ml-auto"
                  @click.stop="handleClickOverwrite"
                >
                  Manage
                </v-btn>
              </div>
              <span v-else :key="'none'"></span>
            </transition>
          </div>
        </v-fade-transition>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
  export default {
    name: 'ConnectedMeasurementsChildFieldInfo',
    props: {
      fields: { type: Array, default: () => [] },
      linkedItem: { type: Object, default: () => ({}) },
      currentValue: { type: [String, Number], default: '' },
      loading: { type: Boolean, default: false },
      commitTick: { type: Number, default: 0 },
      // Changes when context (linked group, field, or customer) changes
      seedKey: { type: String, default: '' },
    },
    data() {
      return {
        startedAllEmpty: null, // set once per seedKey after loading=false
        hasShownAutoOnce: false, // one-time grey gate
        initialCurrentValue: null, // snapshot at reseed
        greyPinned: false, // keep grey while typing
      };
    },
    mounted() {
      this._reseed();
    },
    watch: {
      seedKey() {
        this._reseed();
      },
      // Try to seed exactly once after first stable (loading=false) view
      loading() {
        this._maybeInitFirstState();
      },
      fields: {
        handler() {
          this._maybeInitFirstState();
        },
        deep: true,
      },
      currentValue(newV, oldV) {
        this._maybeInitFirstState();
        if (
          this.startedAllEmpty === true &&
          this._isEmpty(oldV) &&
          !this._isEmpty(newV) &&
          !this.hasShownAutoOnce
        ) {
          this.greyPinned = true;
        }
      },
      // Release the grey pin only when the value is committed
      commitTick() {
        if (this.greyPinned) {
          this.greyPinned = false;
          this.hasShownAutoOnce = true; // one-time grey has been “used”
        }
      },
    },
    computed: {
      // Counts/diffs
      emptyFieldsCount() {
        return (this.fields || []).filter((i) => this._isEmpty(i?.value))
          .length;
      },
      differentCount() {
        const cur = this._toNum(this.currentValue);
        return (this.fields || []).reduce((acc, f) => {
          const v = this._toNum(f?.value);
          if (cur === null) return acc + (v !== null ? 1 : 0);
          return acc + (v === null || !this._eq(v, cur) ? 1 : 0);
        }, 0);
      },
      allEmptyNow() {
        return (
          this._isEmpty(this.currentValue) &&
          (this.fields || []).every((it) => this._isEmpty(it?.value))
        );
      },

      // Banner state machine (matches the 5 desired cases)
      bannerKey() {
        // Don’t show anything while loading or before first seed
        if (this.loading || this.startedAllEmpty === null) return '';

        const curEmpty = this._isEmpty(this.currentValue);

        // Stay grey while typing
        if (this.greyPinned) return 'empty';

        // Suppress “same” on the initial all-empty state
        if (this.startedAllEmpty === true && curEmpty) return 'empty';

        // First non-empty typed after all-empty start → one-time GREY
        const firstNonEmptyAfterAllEmpty =
          this.startedAllEmpty === true &&
          this._isEmpty(this.initialCurrentValue) &&
          !curEmpty &&
          !this.hasShownAutoOnce;

        if (firstNonEmptyAfterAllEmpty) return 'empty';

        const hasAnyFields =
          Array.isArray(this.fields) && this.fields.length > 0;
        if (!hasAnyFields) return '';

        // Now regular steady states
        if (this.allEmptyNow) return 'same'; // case 5 (not first-time all-empty)
        if (this.differentCount === this.fields.length) return 'all-diff'; // red
        if (this.differentCount > 0) return 'diff'; // orange
        return 'same'; // green (all equal)
      },

      bannerText() {
        if (this.bannerKey === 'all-diff')
          return 'All other measurements are different';
        if (this.bannerKey === 'diff') {
          const n = this.differentCount;
          return `${n} ${
            n === 1 ? 'measurement is' : 'measurements are'
          } different than this one`;
        }
        if (this.bannerKey === 'empty') {
          const n = this.emptyFieldsCount;
          return `${n} ${
            n === 1 ? 'measurement will' : 'measurements will'
          } be added automatically`;
        }
        if (this.bannerKey === 'same') return 'All measurements are the same';
        return '';
      },
      bannerIconColor() {
        if (this.bannerKey === 'all-diff') return 'error';
        if (this.bannerKey === 'diff') return 'warning';
        if (this.bannerKey === 'empty') return 'grey lighten-1';
        if (this.bannerKey === 'same') return 'success';
        return 'grey lighten-1';
      },
      bannerId() {
        const scope = this.linkedItem?.id || 'global';
        return this.bannerKey
          ? `${scope}:${this.bannerKey}-${this.bannerText}`
          : 'none';
      },
      showManage() {
        const hideFirstAuto =
          this.bannerKey === 'empty' && !this.hasShownAutoOnce;
        return (
          !this.loading &&
          this.bannerKey !== '' &&
          this.bannerKey !== 'same' &&
          !hideFirstAuto
        );
      },
    },
    methods: {
      _reseed() {
        this.startedAllEmpty = null;
        this.hasShownAutoOnce = false;
        this.greyPinned = false;
        this.initialCurrentValue = this.currentValue;
        this._maybeInitFirstState();
      },
      _maybeInitFirstState() {
        // Seed once, only after first non-loading view
        if (this.startedAllEmpty !== null || this.loading) return;
        const allEmptyAtStart =
          this._allEmpty(this.fields) && this._isEmpty(this.currentValue);
        this.startedAllEmpty = allEmptyAtStart;
      },
      handleClickOverwrite() {
        this.$emit('overwrite');
      },
      // utils
      _isEmpty(v) {
        return v === null || v === undefined || v === '' || v === '#';
      },
      _allEmpty(arr) {
        if (!Array.isArray(arr)) return true;
        return arr.every((it) => this._isEmpty(it?.value));
      },
      _toNum(v) {
        if (this._isEmpty(v)) return null;
        const n = parseFloat(String(v).replace(',', '.'));
        return Number.isNaN(n) ? null : n;
      },
      _eq(a, b) {
        return Math.abs(a - b) < 1e-6;
      },
    },
  };
</script>

<style>
  .banner-row {
    min-height: 36px;
  }
  .cm-fade-enter-active,
  .cm-fade-leave-active {
    transition:
      opacity 0.3s ease,
      transform 0.3s ease;
  }
  .cm-fade-enter,
  .cm-fade-leave-to {
    opacity: 0;
  }
</style>
