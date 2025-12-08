<template>
  <div :class="$vuetify.breakpoint.xsOnly ? 'pt-0' : 'pt-3'">
    <div :class="$vuetify.breakpoint.xsOnly ? 'mb-2' : 'mb-7'">
      <form autocomplete="off">
        <v-row>
          <v-col cols="3" class="relative">
            <v-text-field
              ref="textField1"
              spellcheck="false"
              autofocus
              v-on:keydown.enter.prevent
              v-model="numeric1"
              v-on:keypress="isNumber($event)"
              solo
              flat
              hide-details
              class="input-border show-focus"
              :class="
                isIos && curInput === $refs.textField1
                  ? 'v-input--is-focused'
                  : ''
              "
              inputmode="decimal"
              pattern="[0-9]*"
              @focus="curInput = $refs.textField1"
              @blur="checkLinkedMeasurement($event)"
              virtualkeyboardpolicy="manual"
              :readonly="isIos || isApplying"
              @keydown.backspace.prevent="handleBackspaceKeyboard(1)"
            />
          </v-col>

          <v-col class="d-flex justify-center align-center">
            <span style="font-size: 34px; opacity: 0.54">+</span>
          </v-col>

          <v-col cols="3">
            <v-text-field
              ref="textField2"
              spellcheck="false"
              v-on:keydown.enter.prevent
              v-model="numeric2"
              v-on:keypress="isNumber($event)"
              solo
              flat
              hide-details
              class="input-border show-focus"
              inputmode="decimal"
              pattern="[0-9]*"
              @focus="curInput = $refs.textField2"
              :style="isReadonly ? 'border-bottom: none; opacity: 0.54;' : ''"
              :readonly="isReadonly || isIos || isApplying"
              :class="
                isIos && curInput === $refs.textField2
                  ? 'v-input--is-focused'
                  : ''
              "
              virtualkeyboardpolicy="manual"
              @keydown.backspace.prevent="handleBackspaceKeyboard(2)"
            />
          </v-col>

          <v-col class="d-flex justify-center align-center">
            <span style="font-size: 36px; opacity: 0.54">=</span>
          </v-col>

          <v-col cols="3">
            <v-text-field
              style="border-bottom: none; opacity: 0.54; min-width: 70px"
              spellcheck="false"
              v-on:keydown.enter.prevent
              :value="sumValue"
              solo
              flat
              hide-details
              class="input-border"
              inputmode="decimal"
              pattern="[0-9]*"
              readonly
            />
          </v-col>
        </v-row>
        <!-- <out-of-boundary-chip :visible="checkBoundary" /> -->
        <div class="boundary-chip-wrapper">
          <v-slide-x-transition>
            <v-chip
              label
              small
              v-if="checkBoundary"
              class="out-of-boundary-chip"
            >
              <v-icon left size="16" color="measurementBoundary darken-3">
                mdi-arrow-expand-horizontal
              </v-icon>
              <span class="measurementBoundary--text text--darken-4">
                Exceeds Boundary
              </span>
            </v-chip>
          </v-slide-x-transition>
        </div>

        <div
          v-if="isLinkedEnabled && isLinkedField && !bTemplate && !previewMode"
          class="connected-measurement-wrapper"
          :class="$vuetify.breakpoint.smAndUp ? 'smAndUp' : 'xs'"
        >
          <connected-measurements-child-field-info
            :key="cmSeedKeyBase"
            :fields="fields"
            :linkedItem="linkedItem"
            :currentValue="curValue"
            :loading="cmLoading"
            :seedKey="`${cmSeedKey}:${seedBump}`"
            :commitTick="cmCommitTick"
            @overwrite="cmHandleShowOverwriteModal"
          />
        </div>
      </form>
    </div>

    <div :class="$vuetify.breakpoint.xsOnly ? 'mt-4 mx-n4' : ''">
      <Keypad
        ref="keypad"
        :measurementUnit="measurementUnit"
        @key-pressed="handleKeyPad"
      />
    </div>

    <overwrite-modal
      ref="overwriteModal"
      @apply-to-empty="cmApplyToEmpty"
      @overwrite="cmApplyToLinked"
      :curVal="curValue"
      :items="fields"
    />
  </div>
</template>

<script>
  import OverwriteModal from '@/components/store/edit-form/child-fields/OverwriteConnectedMeasurementsModal.vue';
  import ConnectedMeasurementsChildFieldInfo from '@/components/store/edit-form/child-fields/ConnectedMeasurementsChildFieldInfo.vue';
  import Keypad from '@/components/store/Keypad.vue';
  // import OutOfBoundaryChip from './components/OutOfBoundaryChip.vue';
  import { mapActions, mapGetters } from 'vuex';
  import baseMixin from '@/utils/mixin';
  import cmMixin from '@/utils/connectedMeasurementsMixin'; // shared mixin
  import { fractions, getValues } from '@/utils/utils';

  export default {
    name: 'EditDesignSelectNumericAllowance',

    // Tell the CM mixin which "value" to use (we use n1#n2)
    cmValueKey: 'curValue',

    components: {
      ConnectedMeasurementsChildFieldInfo,
      OverwriteModal,
      Keypad,
      // OutOfBoundaryChip,
    },
    mixins: [baseMixin, cmMixin],

    props: {
      item: { type: Object, default: () => ({}) },
      showclear: { type: Boolean, default: true },
      linked: { type: Array, default: () => [] },
      garmentId: { type: Number, default: 0 },
      bAutoLink: { type: Boolean, default: false },
      bTemplate: { type: Boolean, default: false },
      previewMode: { type: Boolean, default: false },
      isMobile: { type: Boolean, default: false },
      isIos: { type: Boolean, default: false },
      measurementUnit: { type: Number, default: 0 },
      checkBoundary: { type: Boolean, default: false },
    },

    data() {
      return {
        numeric1: null,
        numeric2: null,
        initialVal: null,
        applied: false,
        applying: false,
        curInput: null,
        cmCommitTick: 0,
        seedBump: 0,
        skipBlurOnce: false, // to avoid double-triggering on blur + keypad
      };
    },

    computed: {
      ...mapGetters([
        'storeId',
        'ongoingCustomer',
        'isLinkedEnabled',
        'isApplying',
      ]),

      isLinkedField() {
        return this.linked.some((group) =>
          group.fields.some((f) => f.field.id === this.item.id)
        );
      },

      isReadonly() {
        return !this.bTemplate && this.item.isEditableOnTemplate;
      },

      sumValue() {
        const v1 = +this.numeric1 || 0;
        const v2 = +this.numeric2 || 0;
        return v1 + v2;
      },

      // This is the "connected measurements" value for allowance (e.g., "n1#n2")
      curValue() {
        const v1 = this.numeric1 || '';
        const v2 = this.numeric2 || '';
        return v1 === '' && v2 === '' ? '' : `${v1}#${v2}`;
      },

      cmSeedKey() {
        return `${this.linkedItem?.id ?? 'na'}|${this.item?.id ?? 'na'}|${
          this.ongoingCustomer?.id ?? 'na'
        }`;
      },
    },

    watch: {
      // Re-resolve link target if the field or linked graph changes
      'item.id'() {
        this.cmSetLinkedItem();
        this.cmCheckLinkedFields({ immediateSpinner: true });
      },
      linked() {
        this.cmSetLinkedItem();
        this.cmCheckLinkedFields({ immediateSpinner: true });
      },

      // Mirror Numeric: emit update and, after initial fetch, debounce CM check
      curValue() {
        this.emitUpdate();
        if (this.bTemplate || this.previewMode || !this.didInitialFetch) return;
        this.cmDebouncedCheck();
      },
    },

    mounted() {
      this.setDefault();
      if (!this.bTemplate && !this.previewMode) {
        this.cmInit({ immediateSpinner: true }); // same first-load behavior as Numeric
      }
    },

    beforeDestroy() {
      // same unmount semantics (auto-apply empties if enabled / changed)
      this.cmBeforeDestroy();
    },

    methods: {
      ...mapActions(['setIsApplying']),

      // ----- init / update -----
      setDefault() {
        if (Object.keys(this.item).length) {
          const [n1, n2] = getValues(this.item.selected);
          this.numeric1 = n1;
          this.numeric2 = n2;
          this.initialVal = this.item.selected ? this.item.selected : '';
        }
      },

      emitUpdate() {
        let updatedVal = this.item;
        updatedVal['selected'] = this.curValue;
        this.$emit('update', updatedVal);
      },

      // ----- input guards -----
      isNumber(evt) {
        if (this._isDestroyed) return;
        const e = evt || window.event;
        const code = e.which ? e.which : e.keyCode;
        const ok =
          code <= 31 ||
          (code >= 48 && code <= 57) ||
          code === 46 ||
          code === 45;
        if (!ok) e.preventDefault();
        return ok;
      },

      // keypad flow
      handleKeyPad(key) {
        let which =
          this.curInput === this.$refs.textField1
            ? 1
            : this.curInput === this.$refs.textField2
            ? 2
            : 1;

        let numeric = which === 1 ? this.numeric1 || '' : this.numeric2 || '';

        if (key === 'enter') {
          if (this.isReadonly) {
            this.cmCommitTick++;
            this.$emit('next');
          } else if (this.next()) {
            this.cmCommitTick++;
            this.$emit('next');
          }
          return;
        } else if (key === -1) {
          // Backspace from keypad = always strip decimal part
          numeric = this.stripDecimal(numeric);
        } else if (typeof key === 'string') {
          numeric = numeric ? numeric + key : key;
        } else if (typeof key === 'number') {
          numeric = this.changeFloat(numeric, key);
        }

        this.setNumericByIndex(which, numeric);
      },

      // Physical keyboard backspace
      handleBackspaceKeyboard(fieldIdx) {
        const val = fieldIdx === 1 ? this.numeric1 || '' : this.numeric2 || '';
        const next = this.stripDecimal(val);
        this.setNumericByIndex(fieldIdx, next);
      },

      // Always remove the decimal and everything after
      stripDecimal(val) {
        if (!val) return val;
        const dot = val.indexOf('.');
        return dot !== -1 ? val.slice(0, dot) : val.slice(0, val.length - 1);
      },

      setNumericByIndex(idx, v) {
        if (idx === 1) this.numeric1 = v;
        else this.numeric2 = v;
      },

      next() {
        if (this.curInput === this.$refs.textField2) return true;

        if (this.curInput === this.$refs.textField1) {
          const shouldCommit =
            this.bAutoLink &&
            this.curValue &&
            this.initialVal !== this.curValue &&
            !this.applied;

          // prevent any pending debounced CM check from firing after focus moves
          clearTimeout(this.debounceTimer);

          // Skip the blur handler that will fire as we move focus programmatically
          this.skipBlurOnce = true; // <-- NEW

          if (shouldCommit) {
            this.cmApplyToEmpty(true)
              .then(() => this.cmCheckLinkedFields({ immediateSpinner: false }))
              .then(() => {
                this.seedBump++;
                this.cmCommitTick++;
                // extra safety: ensure no leftover debounce runs post-commit
                clearTimeout(this.debounceTimer);
              })
              .catch(() => {});
          }

          this.$nextTick(() => {
            this.$refs.textField2?.$refs?.input?.focus();
            this.curInput = this.$refs.textField2;
          });
        }
        return false;
      },
      prev() {
        if (this.curInput === this.$refs.textField1) return true;
        if (this.curInput === this.$refs.textField2) {
          this.$nextTick(() => {
            this.$refs.textField1.$refs.input.focus();
          });
        }
        return false;
      },

      changeFloat(numeric, key) {
        if (numeric) {
          const pos = String(numeric).indexOf('.');
          numeric =
            pos !== -1
              ? String(numeric).slice(0, pos) + String(fractions[key]).slice(1)
              : String(numeric) + String(fractions[key]).slice(1);
        } else {
          numeric = fractions[key];
        }
        return numeric;
      },

      async checkLinkedMeasurement(e) {
        // one-shot: skip the blur triggered by our own programmatic focus move
        if (this.skipBlurOnce) {
          this.skipBlurOnce = false;
          return;
        }

        // if the next focus target is inside the connected-measurement wrapper
        // (e.g., the Manage button), don't commit/refetch here — let the click proceed
        if (e && e.relatedTarget) {
          const cmWrap = this.$el.querySelector(
            '.connected-measurement-wrapper'
          );
          if (cmWrap && cmWrap.contains(e.relatedTarget)) {
            return;
          }
        }

        if (
          this.initialVal !== this.curValue &&
          !this.applied &&
          this.curValue
        ) {
          await this.cmApplyToEmpty(true);
          await this.cmCheckLinkedFields({ immediateSpinner: false });
          this.seedBump++;
          this.cmCommitTick++;
        }
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped>
  .boundary-chip-wrapper {
    position: relative;
    margin-top: 4px;
    margin-left: -2px;
    min-width: fit-content;

    .out-of-boundary-chip {
      border-color: var(--v-measurementBoundary-darken2) !important;
      border-width: 1px !important;
      background: transparent;
      &::before {
        background-color: var(--v-measurementBoundary-base);
        opacity: 0.22;
      }
    }
  }
</style>
