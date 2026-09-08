(self.webpackChunkkrishakti = self.webpackChunkkrishakti || []).push([
  [453],
  {
    /**
     * Web Vitals measurement module (CLS, FCP, FID, LCP, TTFB).
     * @param {Object} module - Webpack module object
     * @param {Object} __webpack_exports__ - Webpack exports object
     * @param {Function} __webpack_require__ - Webpack require function
     */
    6453: (module, __webpack_exports__, __webpack_require__) => {
      "use strict";

      __webpack_require__.r(__webpack_exports__);
      __webpack_require__.d(__webpack_exports__, {
        getCLS: () => getCLS,
        getFCP: () => getFCP,
        getFID: () => getFID,
        getLCP: () => getLCP,
        getTTFB: () => getTTFB,
      });

      /* ------------------------------------------------------------------ */
      /*  Shared state used by the first-input polyfill                      */
      /* ------------------------------------------------------------------ */

      /** @type {Event|null} The first input event captured by the polyfill. */
      let firstInputEvent = null;

      /** @type {number} Delay between first input timestamp and processing start. */
      let firstInputDelay = -1;

      /** @type {Date|null} Wall-clock time when the first input was processed. */
      let firstInputTimestamp = null;

      /** @type {Array<Function>} Callbacks waiting for the first-input entry. */
      let firstInputCallbacks = [];

      /** Passive/capture options used for input event listeners. */
      const eventListenerOptions = { passive: true, capture: true };

      /** Input event types tracked by the first-input polyfill. */
      const eventTypes = ["mousedown", "keydown", "touchstart", "pointerdown"];

      /** Reference date captured at module load for sanity-checking delays. */
      const moduleLoadDate = new Date();

      /** @type {number} First time the page became hidden (-1 until initialized). */
      let firstHiddenTime = -1;

      /** Set of metric IDs that have already received a final LCP report. */
      const finalizedLCPMetricIds = {};

      /** Whether the one-time FCP listener for CLS has been registered. */
      let clsFCPListenerRegistered = false;

      /** Cached FCP value used to gate CLS reporting. */
      let clsFCPValue = -1;

      /* ------------------------------------------------------------------ */
      /*  Core helpers                                                       */
      /* ------------------------------------------------------------------ */

      /**
       * Create a fresh metric object.
       * @param {string} name - Metric name (e.g. "CLS").
       * @param {number} [value] - Initial value; defaults to -1.
       * @returns {Object} Metric container.
       */
      function initMetric(name, value) {
        return {
          name: name,
          value: value === void 0 ? -1 : value,
          delta: 0,
          entries: [],
          id: "v2-".concat(Date.now(), "-").concat(
            Math.floor(8999999999999 * Math.random()) + 1e12
          ),
        };
      }

      /**
       * Create a buffered PerformanceObserver for a given entry type.
       * Returns undefined if the type is unsupported.
       * @param {string} entryType - PerformanceEntry type.
       * @param {Function} entryHandler - Callback for each entry.
       * @returns {PerformanceObserver|undefined}
       */
      function createObserver(entryType, entryHandler) {
        try {
          if (PerformanceObserver.supportedEntryTypes.includes(entryType)) {
            if (entryType === "first-input" && !("PerformanceEventTiming" in self)) {
              return void 0;
            }
            const observer = new PerformanceObserver(function (list) {
              return list.getEntries().map(entryHandler);
            });
            observer.observe({ type: entryType, buffered: true });
            return observer;
          }
        } catch (e) {
          // PerformanceObserver not supported.
        }
        return void 0;
      }

      /**
       * Invoke a callback when the page is hidden or unloaded.
       * @param {Function} callback - Callback receiving the event.
       * @param {boolean} [once] - Remove listeners after first trigger.
       */
      function onHidden(callback, once) {
        const handler = function (event) {
          if (event.type !== "pagehide" && document.visibilityState !== "hidden") {
            return;
          }
          callback(event);
          if (once) {
            removeEventListener("visibilitychange", handler, true);
            removeEventListener("pagehide", handler, true);
          }
        };
        addEventListener("visibilitychange", handler, true);
        addEventListener("pagehide", handler, true);
      }

      /**
       * Invoke a callback when the page is restored from the back/forward cache.
       * @param {Function} callback - Callback receiving the pageshow event.
       */
      function onBFCacheRestore(callback) {
        addEventListener(
          "pageshow",
          function (event) {
            if (event.persisted) {
              callback(event);
            }
          },
          true
        );
      }

      /**
       * Wrap a user callback so it only reports when the metric changes (or forced).
       * @param {Function} callback - User report callback.
       * @param {Object} metric - Mutable metric object.
       * @param {boolean} reportAllChanges - Report every change, not just deltas.
       * @returns {Function} Reporter function.
       */
      function bindReporter(callback, metric, reportAllChanges) {
        let previousValue;
        return function (force) {
          if (metric.value < 0) return;
          if (force || reportAllChanges) {
            metric.delta = metric.value - (previousValue || 0);
            if (metric.delta || previousValue === void 0) {
              previousValue = metric.value;
              callback(metric);
            }
          }
        };
      }

      /**
       * Determine the initial first-hidden time for the current page lifecycle.
       * @returns {number} 0 if already hidden, otherwise Infinity.
       */
      function getInitialFirstHiddenTime() {
        return document.visibilityState === "hidden" ? 0 : Infinity;
      }

      /**
       * Return an object exposing the first time the page became hidden.
       * Lazily initializes visibility tracking.
       * @returns {{firstHiddenTime: number}}
       */
      function getVisibilityWatcher() {
        if (firstHiddenTime < 0) {
          firstHiddenTime = getInitialFirstHiddenTime();
          onHidden(
            function (event) {
              firstHiddenTime = event.timeStamp;
            },
            true
          );
          onBFCacheRestore(function () {
            setTimeout(function () {
              firstHiddenTime = getInitialFirstHiddenTime();
              onHidden(
                function (event) {
                  firstHiddenTime = event.timeStamp;
                },
                true
              );
            }, 0);
          });
        }
        return {
          get firstHiddenTime() {
            return firstHiddenTime;
          },
        };
      }

      /* ------------------------------------------------------------------ */
      /*  Metric measurement functions                                       */
      /* ------------------------------------------------------------------ */

      /**
       * Measure First Contentful Paint (FCP).
       * @param {Function} onReport - Called with the FCP metric.
       * @param {boolean} reportAllChanges - Report every update.
       */
      function getFCP(onReport, reportAllChanges) {
        const visibilityWatcher = getVisibilityWatcher();
        let metric = initMetric("FCP");
        let report;

        /**
         * Handle paint timing entries.
         * @param {PerformanceEntry} entry
         */
        const entryHandler = function (entry) {
          if (entry.name === "first-contentful-paint") {
            if (observer) {
              observer.disconnect();
            }
            if (entry.startTime < visibilityWatcher.firstHiddenTime) {
              metric.value = entry.startTime;
              metric.entries.push(entry);
              report(true);
            }
          }
        };

        const existingEntry =
          window.performance &&
          performance.getEntriesByName &&
          performance.getEntriesByName("first-contentful-paint")[0];

        const observer = existingEntry ? null : createObserver("paint", entryHandler);

        if (existingEntry || observer) {
          report = bindReporter(onReport, metric, reportAllChanges);

          if (existingEntry) {
            entryHandler(existingEntry);
          }

          onBFCacheRestore(function (event) {
            metric = initMetric("FCP");
            report = bindReporter(onReport, metric, reportAllChanges);
            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                metric.value = performance.now() - event.timeStamp;
                report(true);
              });
            });
          });
        }
      }

      /**
       * Measure Cumulative Layout Shift (CLS).
       * @param {Function} onReport - Called with the CLS metric.
       * @param {boolean} reportAllChanges - Report every update.
       */
      function getCLS(onReport, reportAllChanges) {
        // Register a one-time FCP listener so CLS is only reported after FCP.
        if (!clsFCPListenerRegistered) {
          getFCP(function (fcpMetric) {
            clsFCPValue = fcpMetric.value;
          });
          clsFCPListenerRegistered = true;
        }

        const visibilityWatcher = getVisibilityWatcher();

        /** Only forward the metric once FCP has been observed. */
        const reportCLS = function (metric) {
          if (clsFCPValue > -1) {
            onReport(metric);
          }
        };

        let metric = initMetric("CLS", 0);
        let report;
        let sessionValue = 0;
        let sessionEntries = [];

        /**
         * Group layout-shift entries into 1-second gaps / 5-second windows.
         * @param {PerformanceEntry} entry
         */
        const entryHandler = function (entry) {
          if (entry.hadRecentInput) {
            return;
          }
          const firstSessionEntry = sessionEntries[0];
          const lastSessionEntry = sessionEntries[sessionEntries.length - 1];

          if (
            sessionValue &&
            entry.startTime - lastSessionEntry.startTime < 1000 &&
            entry.startTime - firstSessionEntry.startTime < 5000
          ) {
            sessionValue += entry.value;
            sessionEntries.push(entry);
          } else {
            sessionValue = entry.value;
            sessionEntries = [entry];
          }

          if (sessionValue > metric.value) {
            metric.value = sessionValue;
            metric.entries = sessionEntries;
            report();
          }
        };

        const observer = createObserver("layout-shift", entryHandler);

        if (observer) {
          report = bindReporter(reportCLS, metric, reportAllChanges);

          onHidden(function () {
            observer.takeRecords().map(entryHandler);
            report(true);
          });

          onBFCacheRestore(function () {
            sessionValue = 0;
            clsFCPValue = -1;
            metric = initMetric("CLS", 0);
            report = bindReporter(reportCLS, metric, reportAllChanges);
          });
        }
      }

      /* ------------------------------------------------------------------ */
      /*  First Input Delay helpers and implementation                       */
      /* ------------------------------------------------------------------ */

      /**
       * Record the first input and notify any waiting callbacks.
       * @param {number} delay
       * @param {Event} event
       */
      function onFirstInput(delay, event) {
        if (firstInputEvent) {
          return;
        }
        firstInputEvent = event;
        firstInputDelay = delay;
        firstInputTimestamp = new Date();
        addRemoveEventListeners(removeEventListener);
        reportFirstInput();
      }

      /**
       * Build a first-input PerformanceEntry-like object and dispatch it.
       */
      function reportFirstInput() {
        if (
          firstInputDelay >= 0 &&
          firstInputDelay < firstInputTimestamp - moduleLoadDate
        ) {
          const entry = {
            entryType: "first-input",
            name: firstInputEvent.type,
            target: firstInputEvent.target,
            cancelable: firstInputEvent.cancelable,
            startTime: firstInputEvent.timeStamp,
            processingStart: firstInputEvent.timeStamp + firstInputDelay,
          };
          firstInputCallbacks.forEach(function (callback) {
            callback(entry);
          });
          firstInputCallbacks = [];
        }
      }

      /**
       * Attach or detach input listeners for the FID polyfill.
       * @param {Function} listenerApi - addEventListener or removeEventListener.
       */
      function addRemoveEventListeners(listenerApi) {
        eventTypes.forEach(function (type) {
          listenerApi(type, onInput, eventListenerOptions);
        });
      }

      /**
       * Process a captured input event.
       * @param {Event} event
       */
      function onInput(event) {
        if (!event.cancelable) {
          return;
        }
        const delay =
          (event.timeStamp > 1e12 ? new Date() : performance.now()) -
          event.timeStamp;

        if (event.type === "pointerdown") {
          const onPointerUp = function () {
            onFirstInput(delay, event);
            removePointerListeners();
          };
          const onPointerCancel = function () {
            removePointerListeners();
          };
          const removePointerListeners = function () {
            removeEventListener("pointerup", onPointerUp, eventListenerOptions);
            removeEventListener("pointercancel", onPointerCancel, eventListenerOptions);
          };
          addEventListener("pointerup", onPointerUp, eventListenerOptions);
          addEventListener("pointercancel", onPointerCancel, eventListenerOptions);
        } else {
          onFirstInput(delay, event);
        }
      }

      /**
       * Measure First Input Delay (FID).
       * @param {Function} onReport - Called with the FID metric.
       * @param {boolean} reportAllChanges - Report every update.
       */
      function getFID(onReport, reportAllChanges) {
        const visibilityWatcher = getVisibilityWatcher();
        let metric = initMetric("FID");
        let report;

        /**
         * Handle a first-input PerformanceEntry.
         * @param {PerformanceEntry} entry
         */
        const entryHandler = function (entry) {
          if (entry.startTime < visibilityWatcher.firstHiddenTime) {
            metric.value = entry.processingStart - entry.startTime;
            metric.entries.push(entry);
            report(true);
          }
        };

        const observer = createObserver("first-input", entryHandler);

        report = bindReporter(onReport, metric, reportAllChanges);

        if (observer) {
          onHidden(
            function () {
              observer.takeRecords().map(entryHandler);
              observer.disconnect();
            },
            true
          );

          onBFCacheRestore(function () {
            metric = initMetric("FID");
            report = bindReporter(onReport, metric, reportAllChanges);

            // Reset the polyfill state in case the page is reloaded from BFCache.
            firstInputCallbacks = [];
            firstInputDelay = -1;
            firstInputEvent = null;
            addRemoveEventListeners(addEventListener);

            const manualHandler = entryHandler;
            firstInputCallbacks.push(manualHandler);
            reportFirstInput();
          });
        }
      }

      /**
       * Measure Largest Contentful Paint (LCP).
       * @param {Function} onReport - Called with the LCP metric.
       * @param {boolean} reportAllChanges - Report every update.
       */
      function getLCP(onReport, reportAllChanges) {
        const visibilityWatcher = getVisibilityWatcher();
        let metric = initMetric("LCP");
        let report;

        /**
         * Handle largest-contentful-paint entries.
         * @param {PerformanceEntry} entry
         */
        const entryHandler = function (entry) {
          const startTime = entry.startTime;
          if (startTime < visibilityWatcher.firstHiddenTime) {
            metric.value = startTime;
            metric.entries.push(entry);
            report();
          }
        };

        const observer = createObserver("largest-contentful-paint", entryHandler);

        if (observer) {
          report = bindReporter(onReport, metric, reportAllChanges);

          /**
           * Take final records, disconnect, and report once per metric ID.
           */
          const finalize = function () {
            if (finalizedLCPMetricIds[metric.id]) {
              return;
            }
            observer.takeRecords().map(entryHandler);
            observer.disconnect();
            finalizedLCPMetricIds[metric.id] = true;
            report(true);
          };

          ["keydown", "click"].forEach(function (type) {
            addEventListener(type, finalize, { once: true, capture: true });
          });

          onHidden(finalize, true);

          onBFCacheRestore(function (event) {
            metric = initMetric("LCP");
            report = bindReporter(onReport, metric, reportAllChanges);
            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                metric.value = performance.now() - event.timeStamp;
                finalizedLCPMetricIds[metric.id] = true;
                report(true);
              });
            });
          });
        }
      }

      /**
       * Measure Time to First Byte (TTFB).
       * @param {Function} onReport - Called with the TTFB metric.
       */
      function getTTFB(onReport) {
        const metric = initMetric("TTFB");

        /**
         * Compute TTFB from the Navigation Timing entry and report it.
         */
        const report = function () {
          try {
            const navigationEntry =
              performance.getEntriesByType("navigation")[0] ||
              (function () {
                const timing = performance.timing;
                const entry = { entryType: "navigation", startTime: 0 };
                for (const key in timing) {
                  if (key !== "navigationStart" && key !== "toJSON") {
                    entry[key] = Math.max(timing[key] - timing.navigationStart, 0);
                  }
                }
                return entry;
              })();

            metric.value = metric.delta = navigationEntry.responseStart;

            // Ignore implausible values (e.g. from a non-fully-loaded document).
            if (metric.value < 0 || metric.value > performance.now()) {
              return;
            }

            metric.entries = [navigationEntry];
            onReport(metric);
          } catch (e) {
            // Silently ignore unsupported environments.
          }
        };

        if (document.readyState === "complete") {
          setTimeout(report, 0);
        } else {
          addEventListener("load", function () {
            setTimeout(report, 0);
          });
        }
      }
    },
  },
]);
//# sourceMappingURL=453.1a0cebb9.chunk.js.map