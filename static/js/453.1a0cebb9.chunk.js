"use strict";
(self.webpackChunkkrishakti = self.webpackChunkkrishakti || []).push([[453], {
  6453: (exports, require, module) => {
    module.r(exports);
    module.d(exports, {
      getCLS: () => observeCLS,
      getFCP: () => observeFCP,
      getFID: () => observeFID,
      getLCP: () => observeLCP,
      getTTFB: () => observeTTFB
    });

    let pendingInputEvent;
    let pendingInputDelay;
    let inputProcessTime;
    let firstHiddenTime = -1;
    let hasInitialCLS = false;
    let initialCLSValue = -1;

    const firstInputCallbacks = [];
    const reportedMetricIds = {};
    const moduleLoadTime = new Date();
    const eventListenerOptions = { passive: true, capture: true };
    const inputEventTypes = ["mousedown", "keydown", "touchstart", "pointerdown"];
    const onceCaptureOptions = { once: true, capture: true };

    const createMetric = (name, value) => ({
      name,
      value: value === undefined ? -1 : value,
      delta: 0,
      entries: [],
      id: `v2-${Date.now()}-${Math.floor(8999999999999 * Math.random()) + 1e12}`
    });

    const observePerformanceEntry = (entryType, callback) => {
      try {
        if (!PerformanceObserver.supportedEntryTypes.includes(entryType)) return;
        if (entryType === "first-input" && !("PerformanceEventTiming" in self)) return;
        const observer = new PerformanceObserver(list => list.getEntries().forEach(callback));
        observer.observe({ type: entryType, buffered: true });
        return observer;
      } catch (e) {}
    };

    const onPageHidden = (callback, removeListeners) => {
      const handler = event => {
        if (event.type !== "pagehide" && document.visibilityState !== "hidden") return;
        callback(event);
        if (!removeListeners) return;
        removeEventListener("visibilitychange", handler, true);
        removeEventListener("pagehide", handler, true);
      };
      addEventListener("visibilitychange", handler, true);
      addEventListener("pagehide", handler, true);
    };

    const onPageRestored = callback => {
      addEventListener("pageshow", event => {
        if (event.persisted) callback(event);
      }, true);
    };

    const reportMetricDelta = (callback, metric, reportAllChanges) => {
      let previousValue;
      return force => {
        if (metric.value < 0) return;
        if (!force && !reportAllChanges) return;
        metric.delta = metric.value - (previousValue || 0);
        if (metric.delta || previousValue === undefined) {
          previousValue = metric.value;
          callback(metric);
        }
      };
    };

    const getFirstHiddenEstimate = () => document.visibilityState === "hidden" ? 0 : Infinity;

    const initFirstHiddenTime = () => {
      onPageHidden(event => {
        firstHiddenTime = event.timeStamp;
      }, true);
    };

    const getFirstHiddenTime = () => {
      if (firstHiddenTime < 0) {
        firstHiddenTime = getFirstHiddenEstimate();
        initFirstHiddenTime();
        onPageRestored(() => {
          setTimeout(() => {
            firstHiddenTime = getFirstHiddenEstimate();
            initFirstHiddenTime();
          }, 0);
        });
      }
      return { get firstHiddenTime() { return firstHiddenTime; } };
    };

    const observeFCP = (callback, reportAllChanges) => {
      const firstHidden = getFirstHiddenTime();
      const metric = createMetric("FCP");
      let report;

      const handlePaintEntry = entry => {
        if (entry.name !== "first-contentful-paint") return;
        if (paintObserver) paintObserver.disconnect();
        if (entry.startTime >= firstHidden.firstHiddenTime) return;
        metric.value = entry.startTime;
        metric.entries.push(entry);
        report(true);
      };

      const existingEntry = window.performance && performance.getEntriesByName && performance.getEntriesByName("first-contentful-paint")[0];
      const paintObserver = existingEntry ? null : observePerformanceEntry("paint", handlePaintEntry);

      if (!existingEntry && !paintObserver) return;

      report = reportMetricDelta(callback, metric, reportAllChanges);

      if (existingEntry) {
        handlePaintEntry(existingEntry);
      }

      onPageRestored(event => {
        const restoredMetric = createMetric("FCP");
        report = reportMetricDelta(callback, restoredMetric, reportAllChanges);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            restoredMetric.value = performance.now() - event.timeStamp;
            report(true);
          });
        });
      });
    };

    const observeCLS = (callback, reportAllChanges) => {
      if (!hasInitialCLS) {
        observeFCP(metric => {
          initialCLSValue = metric.value;
        });
        hasInitialCLS = true;
      }

      let report;
      const wrappedCallback = metric => {
        if (initialCLSValue > -1) callback(metric);
      };

      const metric = createMetric("CLS", 0);
      let sessionValue = 0;
      let sessionEntries = [];

      const handleLayoutShift = entry => {
        if (entry.hadRecentInput) return;
        const firstEntry = sessionEntries[0];
        const lastEntry = sessionEntries[sessionEntries.length - 1];
        if (sessionValue && entry.startTime - lastEntry.startTime < 1000 && entry.startTime - firstEntry.startTime < 5000) {
          sessionValue += entry.value;
          sessionEntries.push(entry);
        } else {
          sessionValue = entry.value;
          sessionEntries = [entry];
        }
        if (sessionValue <= metric.value) return;
        metric.value = sessionValue;
        metric.entries = sessionEntries;
        report();
      };

      const layoutShiftObserver = observePerformanceEntry("layout-shift", handleLayoutShift);

      if (!layoutShiftObserver) return;

      report = reportMetricDelta(wrappedCallback, metric, reportAllChanges);

      onPageHidden(() => {
        layoutShiftObserver.takeRecords().forEach(handleLayoutShift);
        report(true);
      });

      onPageRestored(() => {
        sessionValue = 0;
        initialCLSValue = -1;
        const restoredMetric = createMetric("CLS", 0);
        report = reportMetricDelta(wrappedCallback, restoredMetric, reportAllChanges);
      });
    };

    const recordFirstInputDelay = (delay, event) => {
      if (pendingInputEvent) return;
      pendingInputEvent = event;
      pendingInputDelay = delay;
      inputProcessTime = new Date();
      toggleInputListeners(removeEventListener);
      flushFirstInputEntries();
    };

    const flushFirstInputEntries = () => {
      if (pendingInputDelay < 0 || pendingInputDelay >= inputProcessTime - moduleLoadTime) return;
      const entry = {
        entryType: "first-input",
        name: pendingInputEvent.type,
        target: pendingInputEvent.target,
        cancelable: pendingInputEvent.cancelable,
        startTime: pendingInputEvent.timeStamp,
        processingStart: pendingInputEvent.timeStamp + pendingInputDelay
      };
      firstInputCallbacks.forEach(callback => callback(entry));
      firstInputCallbacks.length = 0;
    };

    const handleInputEvent = event => {
      if (!event.cancelable) return;
      const delay = (event.timeStamp > 1e12 ? new Date() : performance.now()) - event.timeStamp;
      if (event.type === "pointerdown") {
        attachPointerListeners(delay, event);
      } else {
        recordFirstInputDelay(delay, event);
      }
    };

    const attachPointerListeners = (delay, event) => {
      const onPointerUp = () => {
        recordFirstInputDelay(delay, event);
        cleanup();
      };
      const onPointerCancel = () => {
        cleanup();
      };
      const cleanup = () => {
        removeEventListener("pointerup", onPointerUp, eventListenerOptions);
        removeEventListener("pointercancel", onPointerCancel, eventListenerOptions);
      };
      addEventListener("pointerup", onPointerUp, eventListenerOptions);
      addEventListener("pointercancel", onPointerCancel, eventListenerOptions);
    };

    const toggleInputListeners = register => {
      inputEventTypes.forEach(type => register(type, handleInputEvent, eventListenerOptions));
    };

    const observeFID = (callback, reportAllChanges) => {
      const firstHidden = getFirstHiddenTime();
      let metric = createMetric("FID");
      let report;

      const handleFirstInputEntry = entry => {
        if (entry.startTime >= firstHidden.firstHiddenTime) return;
        metric.value = entry.processingStart - entry.startTime;
        metric.entries.push(entry);
        report(true);
      };

      const firstInputObserver = observePerformanceEntry("first-input", handleFirstInputEntry);

      report = reportMetricDelta(callback, metric, reportAllChanges);

      if (firstInputObserver) {
        onPageHidden(() => {
          firstInputObserver.takeRecords().forEach(handleFirstInputEntry);
          firstInputObserver.disconnect();
        }, true);

        onPageRestored(() => {
          metric = createMetric("FID");
          report = reportMetricDelta(callback, metric, reportAllChanges);
          firstInputCallbacks.length = 0;
          pendingInputDelay = -1;
          pendingInputEvent = null;
          toggleInputListeners(addEventListener);
          firstInputCallbacks.push(handleFirstInputEntry);
          flushFirstInputEntries();
        });
      }
    };

    const observeLCP = (callback, reportAllChanges) => {
      const firstHidden = getFirstHiddenTime();
      const metric = createMetric("LCP");
      let report;

      const handleLargestContentfulPaint = entry => {
        const startTime = entry.startTime;
        if (startTime >= firstHidden.firstHiddenTime) return;
        metric.value = startTime;
        metric.entries.push(entry);
        report();
      };

      const lcpObserver = observePerformanceEntry("largest-contentful-paint", handleLargestContentfulPaint);

      if (!lcpObserver) return;

      report = reportMetricDelta(callback, metric, reportAllChanges);

      const finalizeLCP = () => {
        if (reportedMetricIds[metric.id]) return;
        lcpObserver.takeRecords().forEach(handleLargestContentfulPaint);
        lcpObserver.disconnect();
        reportedMetricIds[metric.id] = true;
        report(true);
      };

      ["keydown", "click"].forEach(type => addEventListener(type, finalizeLCP, onceCaptureOptions));
      onPageHidden(finalizeLCP, true);

      onPageRestored(event => {
        const restoredMetric = createMetric("LCP");
        report = reportMetricDelta(callback, restoredMetric, reportAllChanges);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            restoredMetric.value = performance.now() - event.timeStamp;
            reportedMetricIds[restoredMetric.id] = true;
            report(true);
          });
        });
      });
    };

    const observeTTFB = callback => {
      const metric = createMetric("TTFB");

      const reportTTFB = () => {
        try {
          const navigationEntry = performance.getEntriesByType("navigation")[0] || (() => {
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
          if (metric.value < 0 || metric.value > performance.now()) return;
          metric.entries = [navigationEntry];
          callback(metric);
        } catch (e) {}
      };

      if (document.readyState === "complete") {
        setTimeout(reportTTFB, 0);
      } else {
        addEventListener("load", () => setTimeout(reportTTFB, 0));
      }
    };
  }
}]);
//# sourceMappingURL=453.1a0cebb9.chunk.js.map