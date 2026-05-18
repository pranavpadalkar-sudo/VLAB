import { useRef, useState, useCallback, useEffect } from 'react';
import Navbar from '../components/Navbar.jsx';
import ExperimentPanel from '../components/ExperimentPanel.jsx';
import Toolbar from '../components/Toolbar.jsx';
import EnvironmentControls from '../components/EnvironmentControls.jsx';
import ForceControls from '../components/ForceControls.jsx';
import PropertyPanel from '../components/PropertyPanel.jsx';
import AnalyticsDashboard from '../components/AnalyticsDashboard.jsx';
import PhysicsCanvas from '../components/PhysicsCanvas.jsx';
import { useObjectAnalytics } from '../hooks/useObjectAnalytics.js';

export default function Sandbox() {
  const physicsRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const [gravityX, setGravityX] = useState(0);
  const [gravityY, setGravityY] = useState(1);
  const [selectedBody, setSelectedBody] = useState(null);
  const [spawnType, setSpawnType] = useState('rectangle');
  const [forceMode, setForceMode] = useState(false);
  const [forceUnits, setForceUnits] = useState(1000);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const [currentExperimentId, setCurrentExperimentId] = useState(null);

  const selectedBodyId = selectedBody?.id ?? null;
  const { chartHistory, liveStats, frameCount, recordSample, syncFromBody } =
    useObjectAnalytics(selectedBodyId);

  const canShowAnalytics = selectedBody && !selectedBody.isStatic;

  useEffect(() => {
    if (!selectedBody) {
      setForceMode(false);
      setAnalyticsOpen(false);
      return;
    }
    const body = physicsRef.current?.getSelected();
    if (body) syncFromBody(body);
  }, [selectedBody?.id, syncFromBody]);

  useEffect(() => {
    if (!canShowAnalytics) setAnalyticsOpen(false);
  }, [canShowAnalytics]);

  const applyGravity = useCallback((x, y) => {
    setGravityX(x);
    setGravityY(y);
    physicsRef.current?.setGravity(x, y);
  }, []);

  const handlePlay = () => {
    setIsPaused(false);
    physicsRef.current?.play();
  };

  const handlePause = () => {
    setIsPaused(true);
    physicsRef.current?.pause();
  };

  const handleReset = () => {
    physicsRef.current?.reset();
    setSelectedBody(null);
    applyGravity(0, 1);
  };

  const handlePropertyChange = (key, value) => {
    physicsRef.current?.setBodyProperty(key, value);
  };

  const handleSelect = useCallback((snapshot) => {
    setSelectedBody(snapshot);
  }, []);

  const recordAnalytics = useCallback(
    (body) => {
      recordSample(body);
    },
    [recordSample],
  );

  return (
    <main className="flex h-screen flex-col overflow-hidden bg-[#f8fafc]">
      <Navbar onPlay={handlePlay} onPause={handlePause} onReset={handleReset} />

      <section className="relative min-h-0 flex-1 overflow-hidden">
        <PhysicsCanvas
          ref={physicsRef}
          isPaused={isPaused}
          spawnType={spawnType}
          forceMode={forceMode}
          forceUnits={forceUnits}
          onForceApplied={() => setForceMode(false)}
          onSelect={handleSelect}
          onBodyUpdate={handleSelect}
          onAnalyticsSample={recordAnalytics}
        />

        <aside className="pointer-events-none absolute inset-0 z-10 flex justify-between gap-4 p-4 max-h-full">
          <section className="flex max-h-full flex-col gap-4">
            <Toolbar
              spawnType={spawnType}
              onSelectSpawnType={setSpawnType}
              onDeleteSelected={() => physicsRef.current?.deleteSelected()}
              onPlay={handlePlay}
              onPause={handlePause}
              onReset={handleReset}
              hasSelection={!!selectedBody}
            />
            <section className="pointer-events-auto w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-[18px] border border-slate-200/80 bg-white/85 p-4 shadow-[0_8px_30px_rgba(15,23,42,0.08)] backdrop-blur-md">
              <EnvironmentControls
                gravityX={gravityX}
                gravityY={gravityY}
                onGravityChange={applyGravity}
                onPreset={applyGravity}
              />
              {selectedBody && (
                <ForceControls
                  armed={forceMode}
                  bodyMass={selectedBody.mass}
                  onArm={(n) => {
                    setForceUnits(n);
                    setForceMode(true);
                  }}
                  onCancel={() => setForceMode(false)}
                />
              )}
              <section className="mt-4">
                <PropertyPanel
                  body={selectedBody}
                  onPropertyChange={handlePropertyChange}
                />
              </section>
              <ExperimentPanel
                physicsRef={physicsRef}
                currentExperimentId={currentExperimentId}
                onExperimentChange={setCurrentExperimentId}
                onLoadGravity={applyGravity}
              />
            </section>
          </section>

          {canShowAnalytics && (
            <section className="pointer-events-auto flex items-start gap-2">
              {analyticsOpen ? (
                <AnalyticsDashboard
                  chartHistory={chartHistory}
                  liveStats={liveStats}
                  frameCount={frameCount}
                  onClose={() => setAnalyticsOpen(false)}
                />
              ) : null}
              <button
                type="button"
                onClick={() => setAnalyticsOpen((open) => !open)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-semibold shadow-md transition ${
                  analyticsOpen
                    ? 'border-blue-300 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
                aria-expanded={analyticsOpen}
                aria-label={analyticsOpen ? 'Hide physics analytics' : 'Show physics analytics'}
              >
                {analyticsOpen ? '◀' : '▶'}
                <span className="ml-1.5 hidden sm:inline">Analytics</span>
              </button>
            </section>
          )}
        </aside>
      </section>
    </main>
  );
}
