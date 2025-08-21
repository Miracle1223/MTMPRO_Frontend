// src/utils/connectedMeasurementsMixin.js
import { mapGetters, mapActions } from 'vuex';
import { normalizeLinkedRow } from '@/utils/cm-helpers';

export default {
  // Components should set: cmValueKey: '<data key for the current value>'
  // e.g. Numeric.vue -> 'numeric', NumericAllowance.vue -> 'curValue'

  data() {
    return {
      fields: [],
      linkedItem: null,

      // loading/spinner + concurrency
      cmLoading: false,
      checkInFlight: false,
      lastSig: null,
      checkSeq: 0,

      // timers
      debounceTimer: null,
      spinnerTimer: null,
      spinnerDelayMs: 300,

      // watcher guard
      didInitialFetch: false,

      // apply state (centralized so children don’t re-declare)
      applying: false,
      applied: false,
    };
  },

  computed: {
    ...mapGetters([
      'storeId',
      'ongoingCustomer',
      'isLinkedEnabled',
      'isApplying',
    ]),

    // show banner only if the current item participates in a link group
    isLinkedField() {
      const itemId = this?.item?.id;
      if (!itemId || !Array.isArray(this.linked)) return false;
      return this.linked.some((group) =>
        (group.fields || []).some((f) => f?.field?.id === itemId)
      );
    },

    // full context for reseeding the child’s initial-state logic
    cmSeedKey() {
      return `${this.linkedItem?.id ?? 'na'}|${this.item?.id ?? 'na'}|${
        this.ongoingCustomer?.id ?? 'na'
      }`;
    },

    // stable DOM key so the child isn’t remounted when the customer hydrates
    cmSeedKeyBase() {
      return `${this.linkedItem?.id ?? 'na'}|${this.item?.id ?? 'na'}`;
    },
  },

  mounted() {
    this._cmValueKey = this.$options.cmValueKey || 'numeric';

    // generic watchers
    this._unwatchers = [
      this.$watch('item.id', () => {
        this.setLinkedItem();
        this.checkLinkedFields({ immediateSpinner: true });
      }),
      this.$watch('linked', () => {
        this.setLinkedItem();
        this.checkLinkedFields({ immediateSpinner: true });
      }),
      // watch the value used for comparison
      this.$watch(
        () => this[this._cmValueKey],
        () => this.cmOnValueChanged()
      ),
    ];
  },

  beforeDestroy() {
    this._cmCleanup();
  },

  methods: {
    ...mapActions(['setIsApplying']),

    // Call from the component after seeding defaults
    cmInit({ immediateSpinner = true } = {}) {
      if (this.bTemplate || this.previewMode) {
        this.didInitialFetch = true;
        return Promise.resolve();
      }
      this.setLinkedItem();
      return this.checkLinkedFields({ immediateSpinner }).finally(() => {
        this.didInitialFetch = true;
      });
    },

    cmOnValueChanged() {
      if (this.bTemplate || this.previewMode) return;
      if (!this.didInitialFetch) return;
      this._cmDebouncedCheck();
    },

    // ---------------- internal helpers ----------------
    _cmDebouncedCheck() {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => {
        this.checkLinkedFields({ immediateSpinner: false });
      }, 1500);
    },
    _clearTimers() {
      clearTimeout(this.debounceTimer);
      clearTimeout(this.spinnerTimer);
      this.spinnerTimer = null;
    },
    _deferredSpinner(myToken) {
      clearTimeout(this.spinnerTimer);
      this.spinnerTimer = setTimeout(() => {
        if (this.checkSeq === myToken && this.checkInFlight)
          this.cmLoading = true;
      }, this.spinnerDelayMs);
    },
    _stopSpinnerIfCurrent(myToken) {
      if (this.checkSeq === myToken) {
        this.checkInFlight = false;
        clearTimeout(this.spinnerTimer);
        this.spinnerTimer = null;
        this.cmLoading = false;
      }
    },
    _cmCleanup() {
      this._clearTimers();
      this.checkSeq++; // invalidate any pending response
      this.cmLoading = false;
      this.checkInFlight = false;

      if (Array.isArray(this._unwatchers)) {
        this._unwatchers.forEach((un) => {
          try {
            typeof un === 'function' && un();
          } catch {}
        });
        this._unwatchers = null;
      }
    },

    _normalizeCurVal() {
      const val = this[this._cmValueKey];
      return val === '' || val === null || val === undefined ? null : val;
    },
    _isEmpty(v) {
      return v === null || v === undefined || v === '' || v === '#';
    },
    _getLinkedPair() {
      const itemId = this?.item?.id;
      if (!itemId || !Array.isArray(this.linked)) return null;

      let linkedField = null;
      const linked = this.linked.find((grp) => {
        linkedField = (grp.fields || []).find((f) => f?.field?.id === itemId);
        return linkedField;
      });
      return linked && linkedField ? { linked, linkedField } : null;
    },

    setLinkedItem() {
      const pair = this._getLinkedPair();
      if (pair) this.linkedItem = pair.linked;
      else this.linkedItem = null;
    },

    // ---------------- fetch/check ----------------
    async checkLinkedFields({ immediateSpinner = false } = {}) {
      const pair = this._getLinkedPair();

      // No link -> clear + exit
      if (!pair) {
        this.linkedItem = null;
        this.fields = [];
        this.checkInFlight = false;
        this.cmLoading = false;
        clearTimeout(this.spinnerTimer);
        this.spinnerTimer = null;
        return this.fields;
      }

      this.linkedItem = pair.linked;
      const curVal = this._normalizeCurVal();

      // Dedup concurrent same-sig calls
      const sig = `${pair.linked.id}|${pair.linkedField.id}|${curVal}`;
      if (this.checkInFlight && this.lastSig === sig) return this.fields;
      this.lastSig = sig;

      // spinner mgmt
      this.checkInFlight = true;
      const myToken = ++this.checkSeq;
      clearTimeout(this.spinnerTimer);
      if (immediateSpinner) this.cmLoading = true;
      else this._deferredSpinner(myToken);

      try {
        const payload = {
          linkedId: pair.linked.id,
          linkedFieldId: pair.linkedField.id,
          garmentId: this.garmentId,
          storeId: this.storeId,
          value: curVal,
          gtfsId: this.item?.gtfsId,
          customerId: this.ongoingCustomer?.id,
        };

        const { data } = await this.$http.post(
          '/linked-measurement/check-fields',
          { payload }
        );

        if (this.checkSeq !== myToken) return this.fields;

        // Normalize rows so the banner always sees `.value`
        const normalizeRow = (row = {}) => ({
          ...row,
          value:
            row?.value ??
            row?.selected ??
            row?.measurementValue ??
            row?.fieldValue ??
            row?.currentValue ??
            '',
          showName:
            row?.showName ??
            row?.manufacturerName ??
            row?.manufacturer?.showName ??
            row?.manufacturer?.name ??
            row?.brand?.name ??
            '',
          garmentType:
            row?.garmentType ??
            row?.garmentTypeName ??
            row?.garment?.name ??
            row?.garmentType?.name ??
            '',
          fieldName:
            row?.fieldName ??
            row?.field?.name ??
            row?.measurementFieldName ??
            '',
          profileName: row?.profileName ?? '',
        });

        this.fields = Array.isArray(data) ? data.map(normalizeLinkedRow) : [];
        return this.fields;
      } catch (error) {
        if (this.checkSeq !== myToken) return this.fields;
        this.$root?.openSnackbar?.({
          message: `${error?.response?.statusText || error?.message}`,
          color: 'error',
        });
        this.linkedItem = null;
        this.fields = [];
        return this.fields;
      } finally {
        this._stopSpinnerIfCurrent(myToken);
      }
    },

    // ---------------- modal (preselect + sort) ----------------
    handleShowOverwriteModal() {
      (this.fields || []).forEach(
        (el) => (el.selected = this._isEmpty(el?.value))
      );

      this.fields.sort((a, b) => {
        const aEmpty = this._isEmpty(a?.value);
        const bEmpty = this._isEmpty(b?.value);
        if (aEmpty !== bEmpty) return aEmpty ? -1 : 1;

        if (a?.showName !== b?.showName)
          return a?.showName > b?.showName ? 1 : -1;
        if (a?.garmentType !== b?.garmentType)
          return a?.garmentType > b?.garmentType ? 1 : -1;

        const aHasCustom = !!a?.profileName;
        const bHasCustom = !!b?.profileName;
        if (aHasCustom !== bHasCustom) return aHasCustom ? 1 : -1;

        if (a?.profileName !== b?.profileName)
          return a?.profileName > b?.profileName ? 1 : -1;
        return 0;
      });

      this.checkLinkedFields();
      this.$refs.overwriteModal?.open?.(this.linkedItem);
    },

    // ---------------- apply (default: single-value components) ----------------
    async applyToLinked(ids = []) {
      if (!this.isLinkedEnabled || this.applying) return;

      this.applying = true;
      try {
        const pair = this._getLinkedPair();
        if (!pair) return;

        this.linkedItem = pair.linked;

        const payload = {
          linkedId: pair.linked.id,
          linkedFieldId: pair.linkedField.id,
          garmentId: this.garmentId,
          storeId: this.storeId,
          value: this[this._cmValueKey],
          customerId: this.ongoingCustomer?.id,
          gtfsIds: ids,
        };

        const { data } = await this.$http.post('/linked-measurement/apply', {
          payload,
        });

        this.$emit?.('linked-applied', { list: data, item: this.item });
        this.$root?.openSnackbar?.({
          message: 'Connected measurement applied',
          color: 'success',
        });
        this.applied = true;

        this.checkLinkedFields();
        this.$refs.overwriteModal?.cancel?.();
      } catch (error) {
        this.$root?.openSnackbar?.({
          message: `${error?.response?.statusText || error?.message}`,
          color: 'error',
        });
      } finally {
        this.applying = false;
      }
    },

    async applyToEmpty(bAutoLink = false) {
      if (this.applying) return;

      this.applying = true;
      this.setIsApplying(true);
      try {
        const pair = this._getLinkedPair();
        if (!pair) return;

        this.linkedItem = pair.linked;

        const payload = {
          linkedId: pair.linked.id,
          linkedFieldId: pair.linkedField.id,
          garmentId: this.garmentId,
          storeId: this.storeId,
          value: this[this._cmValueKey],
          customerId: this.ongoingCustomer?.id,
          bAutoLink,
        };

        const { data } = await this.$http.post(
          '/linked-measurement/apply-to-empty',
          { payload }
        );

        // legacy destroyed case
        if (this._isDestroyed) {
          this.$listeners?.['linked-applied']?.({
            list: data,
            item: this.item,
          });
        } else {
          this.$emit?.('linked-applied', { list: data, item: this.item });
        }

        if ((this.fields || []).some((i) => !i?.value)) {
          this.$root?.openSnackbar?.({
            message: 'Connected measurement applied',
            color: 'success',
          });
        }

        this.applied = true;
        this.$refs.overwriteModal?.cancel?.();
      } catch (error) {
        console.error(error);
        this.$root?.openSnackbar?.({
          message: `${error?.response?.statusText || error?.message}`,
          color: 'error',
        });
      } finally {
        this.applying = false;
        this.setIsApplying(false);
      }
    },

    // ----------- compatibility aliases (for legacy templates) -----------
    cmHandleShowOverwriteModal() {
      return this.handleShowOverwriteModal();
    },
    cmDebouncedCheck() {
      return this._cmDebouncedCheck();
    },
    cmSetLinkedItem() {
      return this.setLinkedItem();
    },
    cmCheckLinkedFields(opts) {
      return this.checkLinkedFields(opts);
    },
    cmApplyToLinked(ids) {
      return this.applyToLinked(ids);
    },
    cmApplyToEmpty(auto = false) {
      return this.applyToEmpty(auto);
    },
    cmBeforeDestroy() {
      return this._cmCleanup();
    },
  },
};
