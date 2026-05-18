import { useCallback, useEffect, useState } from 'react';
import * as experimentApi from '../api/experimentApi.js';

const btnClass =
  'w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50';

export default function ExperimentPanel({
  physicsRef,
  onLoadGravity,
  currentExperimentId,
  onExperimentChange,
}) {
  const [experiments, setExperiments] = useState([]);
  const [title, setTitle] = useState('My Experiment');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const refreshList = useCallback(async () => {
    try {
      const list = await experimentApi.getExperiments();
      setExperiments(list);
    } catch {
      setMessage('Failed to load experiments');
    }
  }, []);

  useEffect(() => {
    refreshList();
  }, [refreshList]);

  const handleSave = async () => {
    const worldState = physicsRef.current?.serializeWorld();
    if (!worldState) {
      setMessage('Sandbox not ready');
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      const saved = await experimentApi.saveExperiment({
        id: currentExperimentId,
        title,
        worldState,
      });
      onExperimentChange(saved._id);
      setMessage('Saved');
      refreshList();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLoad = async (id) => {
    setLoading(true);
    setMessage('');
    try {
      const exp = await experimentApi.loadExperiment(id);
      const result = physicsRef.current?.loadWorldState(exp.worldState);
      if (result?.gravity) {
        onLoadGravity(result.gravity.x, result.gravity.y);
      }
      setTitle(exp.title);
      onExperimentChange(exp._id);
      setMessage(`Loaded: ${exp.title}`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Load failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicate = async (id) => {
    setLoading(true);
    try {
      const dup = await experimentApi.duplicateExperiment(id);
      refreshList();
      setMessage(`Duplicated: ${dup.title}`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Duplicate failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this experiment?')) return;
    setLoading(true);
    try {
      await experimentApi.deleteExperiment(id);
      if (currentExperimentId === id) onExperimentChange(null);
      refreshList();
      setMessage('Deleted');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Delete failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRename = async () => {
    if (!currentExperimentId) {
      setMessage('Save experiment first');
      return;
    }
    setLoading(true);
    try {
      await experimentApi.updateExperiment(currentExperimentId, { title });
      refreshList();
      setMessage('Renamed');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Rename failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mt-4 space-y-2 border-t border-slate-100 pt-4">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Experiments
      </h2>

      <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
            placeholder="Experiment title"
          />
          <div className="grid grid-cols-2 gap-1.5">
            <button type="button" className={btnClass} onClick={handleSave} disabled={loading}>
              Save
            </button>
            <button type="button" className={btnClass} onClick={handleRename} disabled={loading}>
              Rename
            </button>
          </div>

          <div className="max-h-36 space-y-1 overflow-y-auto">
            {experiments.length === 0 ? (
              <p className="text-xs text-slate-400">No saved experiments</p>
            ) : (
              experiments.map((exp) => (
                <div
                  key={exp._id}
                  className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs ${
                    currentExperimentId === exp._id
                      ? 'border-blue-200 bg-blue-50'
                      : 'border-slate-100 bg-slate-50/50'
                  }`}
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 truncate text-left font-medium text-slate-700"
                    onClick={() => handleLoad(exp._id)}
                    disabled={loading}
                  >
                    {exp.title}
                  </button>
                  <button
                    type="button"
                    className="shrink-0 text-slate-500 hover:text-slate-800"
                    onClick={() => handleDuplicate(exp._id)}
                    title="Duplicate"
                  >
                    ⧉
                  </button>
                  <button
                    type="button"
                    className="shrink-0 text-red-500 hover:text-red-700"
                    onClick={() => handleDelete(exp._id)}
                    title="Delete"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>

      {message && <p className="text-xs text-slate-600">{message}</p>}
    </section>
  );
}
