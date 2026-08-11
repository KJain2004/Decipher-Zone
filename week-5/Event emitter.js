
class EventEmitter {
  constructor() {
    this._events = new Map();
  }

  /**
   * Subscribe to an event.
   * @param {string} event
   * @param {Function} listener
   * @returns {this} for chaining
   */
  on(event, listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('listener must be a function');
    }
    if (!this._events.has(event)) {
      this._events.set(event, []);
    }
    this._events.get(event).push({ fn: listener, once: false });
    return this;
  }

  /**
   * Subscribe to an event, but only fire once, then auto-unsubscribe.
   * @param {string} event
   * @param {Function} listener
   * @returns {this}
   */
  once(event, listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('listener must be a function');
    }
    if (!this._events.has(event)) {
      this._events.set(event, []);
    }
    this._events.get(event).push({ fn: listener, once: true });
    return this;
  }

  /**
   * Unsubscribe a specific listener from an event.
   * If no listener is passed, all listeners for that event are removed.
   * @param {string} event
   * @param {Function} [listener]
   * @returns {this}
   */
  off(event, listener) {
    if (!this._events.has(event)) return this;

    if (!listener) {
      this._events.delete(event);
      return this;
    }

    const remaining = this._events
      .get(event)
      .filter((entry) => entry.fn !== listener);

    if (remaining.length) {
      this._events.set(event, remaining);
    } else {
      this._events.delete(event);
    }
    return this;
  }

  /**
   * Fire an event synchronously, calling every subscribed listener
   * with the provided arguments. `once` listeners are removed after firing.
   * @param {string} event
   * @param  {...any} args
   * @returns {boolean} true if the event had listeners
   */
  emit(event, ...args) {
    if (!this._events.has(event)) return false;

    // Copy the array first — a listener could call off() during iteration
    // and we don't want to mutate the array we're actively looping over.
    const listeners = [...this._events.get(event)];
    const stillSubscribed = [];

    for (const entry of listeners) {
      try {
        entry.fn(...args);
      } catch (err) {
        // Don't let one bad listener break the others; surface it as an
        // 'error' event instead (classic Node EventEmitter behavior).
        if (event !== 'error') {
          this.emit('error', err);
        } else {
          throw err; // avoid infinite loop if 'error' listeners themselves throw
        }
      }
      if (!entry.once) stillSubscribed.push(entry);
    }

    if (stillSubscribed.length) {
      this._events.set(event, stillSubscribed);
    } else {
      this._events.delete(event);
    }
    return true;
  }

  listenerCount(event) {
    return this._events.has(event) ? this._events.get(event).length : 0;
  }
  
  removeAllListeners() {
    this._events.clear();
    return this;
  }
}

class RequestQueue extends EventEmitter {
  /**
   * @param {Object} options
   * @param {number} [options.concurrency=3]   max tasks running simultaneously
   * @param {number} [options.minInterval=200] ms to wait between task starts
   * @param {number} [options.maxRetries=3]    retry attempts before giving up
   * @param {number} [options.baseDelay=500]   ms, base for exponential backoff
   * @param {number} [options.maxDelay=10000]  ms, backoff delay ceiling
   */
  constructor({
    concurrency = 3,
    minInterval = 200,
    maxRetries = 3,
    baseDelay = 500,
    maxDelay = 10000,
  } = {}) {
    super();
    this.concurrency = concurrency;
    this.minInterval = minInterval;
    this.maxRetries = maxRetries;
    this.baseDelay = baseDelay;
    this.maxDelay = maxDelay;

    this._queue = [];
    this._activeCount = 0;
    this._lastStartTime = 0;
    this._idPointer = 0;
  }

  /**
   * Add a task to the queue.
   * @param {Function} taskFn - async function that performs the work
   *        (e.g. () => fetch(url)). Must return a Promise.
   * @param {Object} [meta]   - optional metadata attached to the task
   *        (label, priority, etc.) — useful for logging/debugging.
   * @returns {Promise} resolves/rejects with the task's final outcome
   */
  add(taskFn, meta = {}) {
    return new Promise((resolve, reject) => {
      const task = {
        id: ++this._idPointer,
        fn: taskFn,
        meta,
        attempts: 0,
        resolve,
        reject,
      };
      this._queue.push(task);
      this.emit('enqueued', task);
      this._processNext();
    });
  }

  addAll(taskFns) {
    return Promise.allSettled(taskFns.map((fn) => this.add(fn)));
  }

  get pending() {
    return this._queue.length;
  }

  get active() {
    return this._activeCount;
  }

  async _processNext() {
    if (this._activeCount >= this.concurrency) return;
    if (this._queue.length === 0) {
      if (this._activeCount === 0) this.emit('drain');
      return;
    }

    const now = Date.now();
    const elapsed = now - this._lastStartTime;
    if (elapsed < this.minInterval) {
      setTimeout(() => this._processNext(), this.minInterval - elapsed);
      return;
    }

    const task = this._queue.shift();
    this._activeCount++;
    this._lastStartTime = Date.now();
    this.emit('start', task);

    this._processNext();

    this._runWithRetry(task);
  }

  async _runWithRetry(task) {
    try {
      const result = await task.fn();
      this.emit('success', task, result);
      task.resolve(result);
    } catch (err) {
      task.attempts++;

      const isRateLimited = err && (err.status === 429 || err.code === 'RATE_LIMITED');
      const canRetry = task.attempts <= this.maxRetries;

      if (canRetry) {
        const delay = this._backoffDelay(task.attempts, err);
        this.emit('retry', task, err, task.attempts);

        setTimeout(() => {
          this._queue.unshift(task);
          this._activeCount--;
          this._processNext();
        }, delay);
        return; 
      }

      this.emit('failure', task, err);
      task.reject(err);
    } finally {
      if (task.attempts === 0 || task.attempts > this.maxRetries) {
        this._activeCount--;
        this._processNext();
      }
    }
  }

  _backoffDelay(attempt, err) {
    if (err && err.retryAfterMs) {
      return Math.min(err.retryAfterMs, this.maxDelay);
    }
    const exp = Math.min(this.baseDelay * 2 ** (attempt - 1), this.maxDelay);
    const jitter = Math.random() * exp * 0.3; // up to 30% jitter
    return Math.round(exp - exp * 0.15 + jitter); // spread around the base
  }
}

if (require.main === module) {
  const emitter = new EventEmitter();
  const onData = (payload) => console.log('[on] data received:', payload);
  emitter.on('data', onData);
  emitter.once('data', () => console.log('[once] fires only the first time'));

  emitter.emit('data', { id: 1 });
  emitter.emit('data', { id: 2 }); 
  emitter.off('data', onData);
  emitter.emit('data', { id: 3 });

  const queue = new RequestQueue({
    concurrency: 2,
    minInterval: 300,
    maxRetries: 3,
    baseDelay: 400,
  });

  queue.on('start', (t) => console.log(`▶ start  #${t.id} ${t.meta.label ?? ''}`));
  queue.on('retry', (t, err, attempt) =>
    console.log(`↻ retry  #${t.id} attempt ${attempt} — ${err.message}`)
  );
  queue.on('success', (t, res) => console.log(`✔ success #${t.id} ->`, res));
  queue.on('failure', (t, err) => console.log(`✘ failure #${t.id} —`, err.message));
  queue.on('drain', () => console.log('— queue drained —'));

  function mockApiCall(label, failRate = 0.5) {
    return () =>
      new Promise((resolve, reject) => {
        setTimeout(() => {
          if (Math.random() < failRate) {
            const err = new Error(`simulated failure for ${label}`);
            if (Math.random() < 0.5) {
              err.status = 429;
              err.retryAfterMs = 600;
            }
            reject(err);
          } else {
            resolve(`${label} ok`);
          }
        }, 150 + Math.random() * 150);
      });
  }

  for (let i = 1; i <= 5; i++) {
    queue.add(mockApiCall(`req-${i}`), { label: `req-${i}` }).catch(() => {});
  }
}

module.exports = { EventEmitter, RequestQueue };