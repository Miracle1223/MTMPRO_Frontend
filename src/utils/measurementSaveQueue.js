class MeasurementSaveQueue {
  constructor(httpClient, options = {}) {
    this._http = httpClient;
    this._debounceMs = options.debounceMs || 500;
    this._maxConcurrency = options.maxConcurrency || 3;
    this._maxRetries = options.maxRetries || 2;
    this._batchEndpoint = options.batchEndpoint || null;
    this._soloEndpoint = options.soloEndpoint || 'measurement/master/solo';

    this._pending = new Map();
    this._timers = new Map();
    this._inflight = 0;
    this._failed = [];
    this._processing = false;
    this._flushResolvers = [];
    this._stateListeners = [];
  }

  _fieldKey(item) {
    const cid = item.customerId || 0;
    const fid = item.fieldId || item.gtfsId || 0;
    const gt = item.garmentTypeId || 0;
    const mf = item.manufactureId || 0;
    return `${cid}-${fid}-${gt}-${mf}`;
  }

  enqueue(param) {
    const item =
      param.create && param.create[0]
        ? { ...param.create[0], customerId: param.customerId, _type: 'create' }
        : param.update && param.update[0]
        ? { ...param.update[0], customerId: param.customerId, _type: 'update' }
        : null;

    if (!item) return;

    item._originalParam = param;
    item._retries = 0;

    const key = this._fieldKey(item);

    if (this._timers.has(key)) {
      clearTimeout(this._timers.get(key));
    }

    this._pending.set(key, item);

    const timer = setTimeout(() => {
      this._timers.delete(key);
      this._processNext();
    }, this._debounceMs);

    this._timers.set(key, timer);
    this._notifyStateChange();
  }

  cancelForFields(fieldIds) {
    if (!fieldIds || !fieldIds.length) return;
    const idSet = new Set(fieldIds.map(String));

    for (const [key, item] of this._pending) {
      const fid = String(item.fieldId || item.gtfsId || 0);
      if (idSet.has(fid)) {
        if (this._timers.has(key)) {
          clearTimeout(this._timers.get(key));
          this._timers.delete(key);
        }
        this._pending.delete(key);
      }
    }
    this._notifyStateChange();
  }

  async _processNext() {
    if (this._inflight >= this._maxConcurrency) return;

    const readyKeys = [];
    for (const [key] of this._pending) {
      if (!this._timers.has(key)) {
        readyKeys.push(key);
      }
    }

    if (readyKeys.length === 0) {
      this._checkFlush();
      return;
    }

    if (this._batchEndpoint && readyKeys.length > 1) {
      await this._sendBatch(readyKeys);
    } else {
      for (const key of readyKeys) {
        if (this._inflight >= this._maxConcurrency) break;
        this._sendSingle(key);
      }
    }
  }

  async _sendSingle(key) {
    const item = this._pending.get(key);
    if (!item) return;

    this._pending.delete(key);
    this._inflight++;
    this._notifyStateChange();

    try {
      await this._http.post(this._soloEndpoint, item._originalParam);
    } catch (error) {
      if (item._retries < this._maxRetries) {
        item._retries++;
        const delay = Math.pow(2, item._retries - 1) * 1000;
        await new Promise((r) => setTimeout(r, delay));
        this._pending.set(key, item);
        this._inflight--;
        this._notifyStateChange();
        this._processNext();
        return;
      }
      this._failed.push({ key, item, error });
    }

    this._inflight--;
    this._notifyStateChange();
    this._processNext();
  }

  async _sendBatch(keys) {
    const items = keys.map((k) => this._pending.get(k)).filter(Boolean);
    keys.forEach((k) => this._pending.delete(k));

    this._inflight++;
    this._notifyStateChange();

    const customerId = items[0].customerId;
    const batchItems = items.map((item) => ({
      fieldId: item.fieldId,
      gtfsId: item.gtfsId,
      garmentTypeId: item.garmentTypeId,
      manufactureId: item.manufactureId,
      value: item.value,
      writeInContent: item.writeInContent || '',
      isWriteInContentField: item.isWriteInContentField || false,
      isReadonlyField: item.isReadonlyField || false,
    }));

    try {
      await this._http.post(this._batchEndpoint, {
        customerId,
        items: batchItems,
      });
    } catch (error) {
      const retryable = items.filter((i) => i._retries < this._maxRetries);
      const failedItems = items.filter((i) => i._retries >= this._maxRetries);

      for (const item of retryable) {
        item._retries++;
        const key = this._fieldKey(item);
        this._pending.set(key, item);
      }
      for (const item of failedItems) {
        this._failed.push({ key: this._fieldKey(item), item, error });
      }

      if (retryable.length > 0) {
        const delay = 1000;
        setTimeout(() => this._processNext(), delay);
      }
    }

    this._inflight--;
    this._notifyStateChange();
    this._processNext();
  }

  async flush() {
    for (const [key] of this._timers) {
      clearTimeout(this._timers.get(key));
      this._timers.delete(key);
    }

    this._processNext();

    if (this.pendingCount === 0 && this._inflight === 0) {
      return;
    }

    return new Promise((resolve) => {
      this._flushResolvers.push(resolve);
    });
  }

  _checkFlush() {
    if (
      this.pendingCount === 0 &&
      this._inflight === 0 &&
      this._flushResolvers.length > 0
    ) {
      const resolvers = this._flushResolvers.splice(0);
      resolvers.forEach((r) => r());
    }
  }

  retryFailed() {
    const items = this._failed.splice(0);
    for (const { item } of items) {
      item._retries = 0;
      this.enqueue(item._originalParam);
    }
  }

  get pendingCount() {
    return this._pending.size;
  }

  get inflightCount() {
    return this._inflight;
  }

  get hasErrors() {
    return this._failed.length > 0;
  }

  get failedCount() {
    return this._failed.length;
  }

  get isBusy() {
    return this.pendingCount > 0 || this._inflight > 0;
  }

  onStateChange(callback) {
    this._stateListeners.push(callback);
    return () => {
      this._stateListeners = this._stateListeners.filter(
        (cb) => cb !== callback
      );
    };
  }

  _notifyStateChange() {
    const state = {
      pending: this.pendingCount,
      inflight: this._inflight,
      failed: this._failed.length,
      busy: this.isBusy,
    };
    for (const cb of this._stateListeners) {
      try {
        cb(state);
      } catch (e) {
        /* ignore listener errors */
      }
    }
    this._checkFlush();
  }

  destroy() {
    for (const timer of this._timers.values()) {
      clearTimeout(timer);
    }
    this._timers.clear();
    this._pending.clear();
    this._stateListeners = [];
    this._flushResolvers.forEach((r) => r());
    this._flushResolvers = [];
  }
}

export default MeasurementSaveQueue;
