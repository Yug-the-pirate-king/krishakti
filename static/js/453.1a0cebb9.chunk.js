"use strict";(self.webpackChunkkrishakti=self.webpackChunkkrishakti||[]).push([[453],{6453:(e,t,n)=>{n.r(t),n.d(t,{getCLS:()=>getCLS,getFCP:()=>getFCP,getFID:()=>getFID,getLCP:()=>getLCP,getTTFB:()=>getTTFB});

const createMetric = (name, value) => ({
  name,
  value: value === undefined ? -1 : value,
  delta: 0,
  entries: [],
  id: `v2-${Date.now()}-${Math.floor(8999999999999 * Math.random()) + 1e12}`
});

const observe = (type, callback) => {
  try {
    if (PerformanceObserver.supportedEntryTypes.includes(type)) {
      if (type === 'first-input' && !('PerformanceEventTiming' in self)) return;
      const observer = new PerformanceObserver((list) => list.getEntries().map(callback));
      observer.observe({ type, buffered: true });
      return observer;
    }
  } catch (e) {}
};

const onHidden = (callback, removeOnce) => {
  const handler = (event) => {
    if (event.type !== 'pagehide' && document.visibilityState !== 'hidden') return;
    callback(event);
    if (removeOnce) {
      removeEventListener('visibilitychange', handler, true);
      removeEventListener('pagehide', handler, true);
    }
  };
  addEventListener('visibilitychange', handler, true);
  addEventListener('pagehide', handler, true);
};

const onBFCacheRestore = (callback) => {
  addEventListener('pageshow', (event) => {
    if (event.persisted) callback(event);
  }, true);
};

const bindReporter = (callback, metric, reportAllChanges) => {
  let prevValue;
  return (force) => {
    if (metric.value < 0) return;
    if (force || reportAllChanges) {
      metric.delta = metric.value - (prevValue || 0);
      if (metric.delta || prevValue === undefined) {
        prevValue = metric.value;
        callback(metric);
      }
    }
  };
};

const doubleRaf = (callback) => {
  requestAnimationFrame(() => requestAnimationFrame(callback));
};

const whenReady = (callback) => {
  if (document.readyState === 'complete') {
    setTimeout(callback, 0);
  } else {
    addEventListener('load', () => setTimeout(callback, 0));
  }
};

let firstHiddenTime = -1;

const getFirstHiddenTime = () => {
  if (firstHiddenTime < 0) {
    firstHiddenTime = document.visibilityState === 'hidden' ? 0 : Infinity;
    onHidden((event) => { firstHiddenTime = event.timeStamp; }, true);
    onBFCacheRestore(() => {
      setTimeout(() => {
        firstHiddenTime = document.visibilityState === 'hidden' ? 0 : Infinity;
        onHidden((event) => { firstHiddenTime = event.timeStamp; }, true);
      }, 0);
    });
  }
  return firstHiddenTime;
};

let clsInitialized = false;
let lastFcpValue = -1;
const reportedLcpIds = {};
const initTime = new Date();
let pendingFidEvent = null;
let pendingFidDelay = -1;
let pendingFidEventTime = null;
const fidListeners = [];
const passiveCaptureOptions = { passive: true, capture: true };

const reportPendingFID = () => {
  if (pendingFidDelay >= 0 && pendingFidDelay < pendingFidEventTime - initTime) {
    const entry = {
      entryType: 'first-input',
      name: pendingFidEvent.type,
      target: pendingFidEvent.target,
      cancelable: pendingFidEvent.cancelable,
      startTime: pendingFidEvent.timeStamp,
      processingStart: pendingFidEvent.timeStamp + pendingFidDelay
    };
    fidListeners.forEach((listener) => listener(entry));
    fidListeners.length = 0;
  }
};

const toggleFirstInputPolyfillListeners = (toggle) => {
  ['mousedown', 'keydown', 'touchstart', 'pointerdown'].forEach((type) => {
    toggle(type, handleInputEvent, passiveCaptureOptions);
  });
};

const recordFirstInputDelay = (delay, event) => {
  pendingFidEvent = event;
  pendingFidDelay = delay;
  pendingFidEventTime = new Date();
  toggleFirstInputPolyfillListeners(removeEventListener);
  reportPendingFID();
};

const handleInputEvent = (event) => {
  if (!event.cancelable) return;
  const delay = (event.timeStamp > 1e12 ? new Date() : performance.now()) - event.timeStamp;
  if (event.type === 'pointerdown') {
    const onPointerUp = () => {
      recordFirstInputDelay(delay, event);
      cleanup();
    };
    const onPointerCancel = () => {
      cleanup();
    };
    const cleanup = () => {
      removeEventListener('pointerup', onPointerUp, passiveCaptureOptions);
      removeEventListener('pointercancel', onPointerCancel, passiveCaptureOptions);
    };
    addEventListener('pointerup', onPointerUp, passiveCaptureOptions);
    addEventListener('pointercancel', onPointerCancel, passiveCaptureOptions);
  } else {
    recordFirstInputDelay(delay, event);
  }
};

const getFCP = (onReport, reportAllChanges) => {
  let metric = createMetric('FCP');
  let observer = null;
  const handleEntry = (entry) => {
    if (entry.name !== 'first-contentful-paint') return;
    if (observer) observer.disconnect();
    if (entry.startTime < getFirstHiddenTime()) {
      metric.value = entry.startTime;
      metric.entries.push(entry);
      report(true);
    }
  };
  const existingEntry = window.performance && performance.getEntriesByName && performance.getEntriesByName('first-contentful-paint')[0];
  observer = existingEntry ? null : observe('paint', handleEntry);
  let report;
  if (existingEntry || observer) {
    report = bindReporter(onReport, metric, reportAllChanges);
    if (existingEntry) handleEntry(existingEntry);
    onBFCacheRestore((event) => {
      metric = createMetric('FCP');
      report = bindReporter(onReport, metric, reportAllChanges);
      doubleRaf(() => {
        metric.value = performance.now() - event.timeStamp;
        report(true);
      });
    });
  }
};

const getCLS = (onReport, reportAllChanges) => {
  if (!clsInitialized) {
    getFCP((entry) => { lastFcpValue = entry.value; });
    clsInitialized = true;
  }
  const onFinalReport = (metric) => {
    if (lastFcpValue > -1) onReport(metric);
  };
  let metric = createMetric('CLS', 0);
  let report = bindReporter(onFinalReport, metric, reportAllChanges);
  let sessionValue = 0;
  let sessionEntries = [];
  const handleEntry = (entry) => {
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
    if (sessionValue > metric.value) {
      metric.value = sessionValue;
      metric.entries = sessionEntries;
      report();
    }
  };
  const observer = observe('layout-shift', handleEntry);
  if (!observer) return;
  onHidden(() => {
    observer.takeRecords().map(handleEntry);
    report(true);
  }, true);
  onBFCacheRestore(() => {
    sessionValue = 0;
    lastFcpValue = -1;
    metric = createMetric('CLS', 0);
    report = bindReporter(onFinalReport, metric, reportAllChanges);
  });
};

const getFID = (onReport, reportAllChanges) => {
  let metric = createMetric('FID');
  let report = bindReporter(onReport, metric, reportAllChanges);
  const handleEntry = (entry) => {
    if (entry.startTime < getFirstHiddenTime()) {
      metric.value = entry.processingStart - entry.startTime;
      metric.entries.push(entry);
      report(true);
    }
  };
  const observer = observe('first-input', handleEntry);
  if (observer) {
    onHidden(() => {
      observer.takeRecords().map(handleEntry);
      observer.disconnect();
    }, true);
    onBFCacheRestore(() => {
      metric = createMetric('FID');
      report = bindReporter(onReport, metric, reportAllChanges);
      fidListeners.length = 0;
      pendingFidDelay = -1;
      pendingFidEvent = null;
      toggleFirstInputPolyfillListeners(addEventListener);
      fidListeners.push(handleEntry);
      reportPendingFID();
    });
  }
};

const getLCP = (onReport, reportAllChanges) => {
  let metric = createMetric('LCP');
  let report;
  const handleEntry = (entry) => {
    const startTime = entry.startTime;
    if (startTime < getFirstHiddenTime()) {
      metric.value = startTime;
      metric.entries.push(entry);
      report();
    }
  };
  const observer = observe('largest-contentful-paint', handleEntry);
  if (!observer) return;
  report = bindReporter(onReport, metric, reportAllChanges);
  const finalize = () => {
    if (reportedLcpIds[metric.id]) return;
    observer.takeRecords().map(handleEntry);
    observer.disconnect();
    reportedLcpIds[metric.id] = true;
    report(true);
  };
  ['keydown', 'click'].forEach((type) => {
    addEventListener(type, finalize, { once: true, capture: true });
  });
  onHidden(finalize, true);
  onBFCacheRestore((event) => {
    metric = createMetric('LCP');
    report = bindReporter(onReport, metric, reportAllChanges);
    doubleRaf(() => {
      metric.value = performance.now() - event.timeStamp;
      reportedLcpIds[metric.id] = true;
      report(true);
    });
  });
};

const getTTFB = (onReport) => {
  const metric = createMetric('TTFB');
  whenReady(() => {
    try {
      const navigationEntry = performance.getEntriesByType('navigation')[0] || (() => {
        const timing = performance.timing;
        const entry = { entryType: 'navigation', startTime: 0 };
        for (const key in timing) {
          if (key !== 'navigationStart' && key !== 'toJSON') {
            entry[key] = Math.max(timing[key] - timing.navigationStart, 0);
          }
        }
        return entry;
      })();
      metric.value = metric.delta = navigationEntry.responseStart;
      if (metric.value < 0 || metric.value > performance.now()) return;
      metric.entries = [navigationEntry];
      onReport(metric);
    } catch (e) {}
  });
};

}}]);