<template>
  <div :class="$vuetify.breakpoint.xsOnly ? 'pt-0' : 'pt-3'">
    <div
      :class="$vuetify.breakpoint.xsOnly ? 'mb-2' : 'mb-7'"
      :style="$vuetify.breakpoint.mdAndUp ? 'max-width:380px' : ''"
      style="position: relative"
    >
      <form autocomplete="off">
        <v-text-field
          ref="textField"
          autofocus
          spellcheck="false"
          v-on:keydown.enter.prevent
          v-model="numeric"
          v-on:keypress="isNumber($event)"
          @keydown.backspace.prevent="handleBackspaceKeyboard"
          solo
          flat
          hide-details
          class="input-border show-focus"
          :class="isIos ? 'v-input--is-focused' : ''"
          inputmode="decimal"
          pattern="[0-9]*"
          @blur="setFocus"
          virtualkeyboardpolicy="manual"
          :readonly="isIos || isApplying"
        />

        <v-slide-y-reverse-transition>
          <div class="mt-2" v-if="checkBoundary">
            <v-chip x-small label rounded outlined color="red">
              <span>Out of boundary</span>
            </v-chip>
          </div>
        </v-slide-y-reverse-transition>
        <div
          v-if="isLinkedEnabled && isLinkedField && !bTemplate && !previewMode"
          class="connected-measurement-wrapper"
          :class="$vuetify.breakpoint.smAndUp ? 'smAndUp' : 'xs'"
        >
          <connected-measurements-child-field-info
            :key="cmSeedKeyBase"
            :fields="fields"
            :linkedItem="linkedItem"
            :currentValue="numeric"
            :loading="cmLoading"
            :seedKey="cmSeedKey"
            :commitTick="cmCommitTick"
            @overwrite="handleShowOverwriteModal"
          />
        </div>
      </form>
    </div>

    <div :class="$vuetify.breakpoint.xsOnly ? 'mx-n4' : ''">
      <Keypad
        ref="keypad"
        :measurementUnit="measurementUnit"
        @key-pressed="handleKeyPad"
      />
    </div>

    <overwrite-modal
      ref="overwriteModal"
      @apply-to-empty="applyToEmpty"
      @overwrite="applyToLinked"
      :curVal="numeric"
      :items="fields"
    />
  </div>
</template>

<script>
  import cmMixin from '@/utils/connectedMeasurementsMixin';
  import mixin from '@/utils/mixin';
  import { fractions } from '@/utils/utils';
  import Keypad from '@/components/store/Keypad.vue';
  import OverwriteModal from '@/components/store/edit-form/child-fields/OverwriteConnectedMeasurementsModal.vue';
  import ConnectedMeasurementsChildFieldInfo from '@/components/store/edit-form/child-fields/ConnectedMeasurementsChildFieldInfo.vue';

  export default {
    name: 'EditDesignSelectNumeric',

    // Let the mixin know which reactive key represents the value to compare
    cmValueKey: 'numeric',

    components: {
      ConnectedMeasurementsChildFieldInfo,
      OverwriteModal,
      Keypad,
    },

    mixins: [cmMixin, mixin],

    props: {
      item: { type: Object, default: () => ({}) },
      showclear: { type: Boolean, default: true },
      linked: { type: Array, default: () => [] },
      garmentId: { type: Number, default: 0 },
      bAutoLink: { type: Boolean, default: false },
      isMobile: { type: Boolean, default: false },
      isIos: { type: Boolean, default: false },
      bTemplate: { type: Boolean, default: false },
      previewMode: { type: Boolean, default: false },
      measurementUnit: { type: Number, default: 0 },
      checkBoundary: { type: Boolean, default: false },
    },

    data() {
      return {
        numeric: null,
        initialVal: null,
        cmCommitTick: 0,
      };
    },

    mounted() {
      this.seedDefaults();
      this.cmInit({ immediateSpinner: true }); // first fetch + spinner behavior
    },

    beforeDestroy() {
      // Keep exact original auto-link behavior on unmount
      if (
        this.bAutoLink &&
        this.initialVal != this.numeric &&
        !this.applied &&
        this.numeric
      ) {
        this.applyToEmpty(true);
      }
    },

    watch: {
      numeric() {
        this.emitUpdate(); // mixin watcher handles debounced CM checks
      },
    },

    computed: {
      cmSeedKey() {
        return `${this.linkedItem?.id ?? 'na'}|${this.item?.id ?? 'na'}|${
          this.ongoingCustomer?.id ?? 'na'
        }`;
      },
    },
    methods: {
      // ---------- local helpers ----------
      seedDefaults() {
        if (Object.keys(this.item || {}).length) {
          this.numeric = this.item.selected;
          this.initialVal = this.item.selected ? this.item.selected : -1;
        }
      },

      setFocus(e) {
        if (!this.isMobile && this.$el.contains(e.relatedTarget)) {
          this.$refs.textField.$refs.input.focus();
        }
      },

      isNumber(evt) {
        if (this._isDestroyed) return;
        const ev = evt || window.event;
        const code = ev.which ? ev.which : ev.keyCode;
        const ok =
          code <= 31 ||
          (code >= 48 && code <= 57) ||
          code === 46 || // dot
          code === 45; // minus
        if (!ok) ev.preventDefault();
        return ok;
      },

      emitUpdate() {
        let updatedVal = this.item;
        updatedVal['selected'] = this.numeric;
        this.$emit('update', updatedVal);
      },

      // ---------- keypad ----------
      handleKeyPad(key) {
        if (key === 'enter') {
          this.cmCommitTick++;
          this.$emit('next');
        } else if (key === -1) {
          this.applySmartBackspace(); // ✅ new version
        } else if (typeof key === 'string') {
          this.numeric = this.numeric ? this.numeric + key : key;
        } else if (typeof key === 'number') {
          this.changeFloat(key);
        }
      },

      handleBackspaceKeyboard() {
        // Always behave the same: strip decimal part if present, else delete last char
        this.applySmartBackspace();
      },

      applySmartBackspace() {
        const val = this.numeric != null ? String(this.numeric) : '';
        if (!val) return;
        const dot = val.indexOf('.');
        this.numeric =
          dot !== -1 ? val.slice(0, dot) : val.slice(0, val.length - 1);
      },

      changeFloat(key) {
        if (this.numeric) {
          const pos = String(this.numeric).indexOf('.');
          this.numeric =
            pos !== -1
              ? String(this.numeric).slice(0, pos) +
                String(fractions[key]).slice(1)
              : String(this.numeric) + String(fractions[key]).slice(1);
        } else {
          this.numeric = fractions[key];
        }
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="css"></style>
