import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CHART_UPDATE_MS,
  extractLiveStats,
  getBodyAnalyticsStore,
  recordAnalyticsFrame,
} from '../physics/analyticsUtils.js';

export function useObjectAnalytics(selectedBodyId) {
  const [chartHistory, setChartHistory] = useState([]);
  const [liveStats, setLiveStats] = useState(null);
  const lastChartUpdateRef = useRef(0);
  const trackedIdRef = useRef(null);

  const syncFromBody = useCallback((body) => {
    if (!body?.plugin?.analyticsStore) {
      setChartHistory([]);
      setLiveStats(null);
      return;
    }
    const { history } = body.plugin.analyticsStore;
    const copy = [...history];
    setChartHistory(copy);
    if (copy.length > 0) {
      setLiveStats(extractLiveStats(copy[copy.length - 1]));
    }
  }, []);

  useEffect(() => {
    if (!selectedBodyId) {
      trackedIdRef.current = null;
      setChartHistory([]);
      setLiveStats(null);
      return;
    }
    trackedIdRef.current = selectedBodyId;
  }, [selectedBodyId]);

  const recordSample = useCallback(
    (body) => {
      if (!body || body.label === 'boundary') return;
      if (selectedBodyId != null && body.id !== selectedBodyId) return;
      if (body.isStatic) return;

      const frame = recordAnalyticsFrame(body);
      const store = getBodyAnalyticsStore(body);
      const now = performance.now();

      if (now - lastChartUpdateRef.current >= CHART_UPDATE_MS) {
        lastChartUpdateRef.current = now;
        setChartHistory([...store.history]);
        setLiveStats(extractLiveStats(frame));
      }
    },
    [selectedBodyId],
  );

  return {
    chartHistory,
    liveStats,
    recordSample,
    syncFromBody,
    frameCount: chartHistory.length,
  };
}
