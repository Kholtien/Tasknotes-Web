import { useState } from 'react';
import { useTaskContext } from '../context/TaskContext';
import { X, Wifi, WifiOff, CheckCircle, AlertCircle, Play } from 'lucide-react';

interface SettingsModalProps {
  onClose: () => void;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const { state, setApiConfig, connectToApi, enableDemoMode } = useTaskContext();

  const [url, setUrl] = useState(state.apiUrl);
  const [token, setToken] = useState(state.apiToken);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<boolean | null>(null);

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    setApiConfig(url, token);

    // Small delay to let state update
    await new Promise(r => setTimeout(r, 100));
    const connected = await connectToApi();
    setTestResult(connected);
    setTesting(false);
  }

  function handleSave() {
    setApiConfig(url, token);
    onClose();
  }

  function handleDemoMode() {
    enableDemoMode();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg">
        {/* Header */}
        <div className="border-b border-surface-200 px-6 py-4 rounded-t-xl flex items-center justify-between">
          <h2 className="text-lg font-semibold text-surface-900">Settings</h2>
          <button onClick={onClose} className="p-2 text-surface-400 hover:text-surface-600 hover:bg-surface-100 rounded-lg">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Connection status */}
          <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${
            state.isDemoMode
              ? 'bg-amber-50 border-amber-200'
              : state.isConnected
                ? 'bg-green-50 border-green-200'
                : 'bg-red-50 border-red-200'
          }`}>
            {state.isDemoMode ? (
              <>
                <Play size={18} className="text-amber-500" />
                <div>
                  <div className="text-sm font-medium text-amber-800">Demo Mode</div>
                  <div className="text-xs text-amber-600">Using sample data. Configure API to connect to your vault.</div>
                </div>
              </>
            ) : state.isConnected ? (
              <>
                <Wifi size={18} className="text-green-500" />
                <div>
                  <div className="text-sm font-medium text-green-800">Connected</div>
                  <div className="text-xs text-green-600">Connected to TaskNotes API</div>
                </div>
              </>
            ) : (
              <>
                <WifiOff size={18} className="text-red-500" />
                <div>
                  <div className="text-sm font-medium text-red-800">Not Connected</div>
                  <div className="text-xs text-red-600">Unable to reach TaskNotes API</div>
                </div>
              </>
            )}
          </div>

          {/* API URL */}
          <div>
            <label className="text-sm font-medium text-surface-700 mb-1 block">API URL</label>
            <input
              type="text"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="http://localhost:8080/api"
              className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <p className="text-xs text-surface-400 mt-1">
              The URL of your TaskNotes HTTP API. Enable it in TaskNotes settings under Advanced.
            </p>
          </div>

          {/* API Token */}
          <div>
            <label className="text-sm font-medium text-surface-700 mb-1 block">Bearer Token (optional)</label>
            <input
              type="password"
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="Your API token"
              className="w-full px-3 py-2 border border-surface-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <p className="text-xs text-surface-400 mt-1">
              If you've configured authentication for the API, enter your bearer token here.
            </p>
          </div>

          {/* Test result */}
          {testResult !== null && (
            <div className={`flex items-center gap-2 text-sm ${testResult ? 'text-green-600' : 'text-red-600'}`}>
              {testResult ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              {testResult ? 'Connection successful!' : 'Connection failed. Check URL and token.'}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleTest}
              disabled={testing}
              className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50"
            >
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-sm border border-surface-200 rounded-lg text-surface-700 hover:bg-surface-50 font-medium"
            >
              Save
            </button>
            <button
              onClick={handleDemoMode}
              className="px-4 py-2 text-sm text-amber-700 hover:bg-amber-50 rounded-lg ml-auto"
            >
              Use Demo Mode
            </button>
          </div>

          {/* Info section */}
          <div className="pt-4 border-t border-surface-100">
            <h3 className="text-sm font-medium text-surface-700 mb-2">How to connect</h3>
            <ol className="text-xs text-surface-500 space-y-1.5 list-decimal list-inside">
              <li>Install the <a href="https://github.com/callumalpass/tasknotes" className="text-primary-600 hover:underline" target="_blank" rel="noopener">TaskNotes</a> plugin in Obsidian</li>
              <li>Go to TaskNotes Settings &rarr; Advanced Settings</li>
              <li>Enable the HTTP API server</li>
              <li>Note the port (default: 8080) and optional bearer token</li>
              <li>Enter the API URL above and test the connection</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
