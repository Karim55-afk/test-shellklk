'use client';

import { useState, useRef, useEffect } from 'react';

interface CommandResult {
  success: boolean;
  output: string;
  error?: string | null;
  exitCode?: number;
  executionTime?: number;
}

interface CommandHistory {
  command: string;
  result: CommandResult;
  timestamp: Date;
}

export default function Home() {
  const [command, setCommand] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [history, setHistory] = useState<CommandHistory[]>([]);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new output is added
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [history]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (command.trim()) {
      setShowConfirmation(true);
    }
  };

  const executeCommand = async () => {
    setShowConfirmation(false);
    setIsExecuting(true);

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ command }),
      });

      const result: CommandResult = await response.json();

      setHistory(prev => [
        ...prev,
        {
          command,
          result,
          timestamp: new Date(),
        },
      ]);

      setCommand('');
    } catch (error) {
      setHistory(prev => [
        ...prev,
        {
          command,
          result: {
            success: false,
            output: '',
            error: 'Failed to execute command: Network error',
            exitCode: -1,
          },
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsExecuting(false);
      inputRef.current?.focus();
    }
  };

  const cancelExecution = () => {
    setShowConfirmation(false);
    inputRef.current?.focus();
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-3">
            Next Shell
          </h1>
          <p className="text-gray-400 text-lg">
            Secure command execution interface
          </p>
        </div>

        {/* Main Container */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700/50 overflow-hidden">
          {/* Command Input */}
          <div className="p-6 border-b border-gray-700/50">
            <form onSubmit={handleSubmit} className="flex gap-3">
              <div className="flex-1 relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-400 font-mono">
                  $
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  placeholder="Enter command..."
                  disabled={isExecuting}
                  className="w-full bg-gray-900/50 text-gray-100 rounded-xl px-4 pl-8 py-4 font-mono text-sm border border-gray-700/50 focus:border-blue-500/50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              <button
                type="submit"
                disabled={!command.trim() || isExecuting}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-blue-500 disabled:hover:to-purple-600 shadow-lg hover:shadow-xl"
              >
                {isExecuting ? 'Executing...' : 'Execute'}
              </button>
            </form>
          </div>

          {/* Output Area */}
          <div className="relative">
            <div className="flex items-center justify-between px-6 py-3 bg-gray-900/30 border-b border-gray-700/30">
              <span className="text-sm font-semibold text-gray-400">
                Output ({history.length} command{history.length !== 1 ? 's' : ''})
              </span>
              {history.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="text-xs text-gray-400 hover:text-red-400 transition-colors"
                >
                  Clear History
                </button>
              )}
            </div>
            <div
              ref={outputRef}
              className="h-96 overflow-y-auto p-6 bg-gray-900/20 font-mono text-sm"
            >
              {history.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-gray-600 text-4xl mb-3">⌨️</div>
                    <p className="text-gray-500">
                      No commands executed yet
                    </p>
                    <p className="text-gray-600 text-xs mt-2">
                      Enter a command above to get started
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((item, index) => (
                    <div
                      key={index}
                      className="bg-gray-800/40 rounded-lg p-4 border border-gray-700/30"
                    >
                      {/* Command */}
                      <div className="flex items-start gap-2 mb-2">
                        <span className="text-green-400 mt-1">$</span>
                        <div className="flex-1">
                          <p className="text-gray-300">{item.command}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {item.timestamp.toLocaleTimeString()}
                            {item.result.executionTime && (
                              <span className="ml-2">
                                ({item.result.executionTime}ms)
                              </span>
                            )}
                          </p>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            item.result.success
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          {item.result.success ? 'Success' : 'Failed'}
                        </span>
                      </div>

                      {/* Output/Error */}
                      {(item.result.output || item.result.error) && (
                        <div className="mt-3 pl-4 border-l-2 border-gray-700/50">
                          {item.result.error && (
                            <p className="text-red-400 text-sm mb-2">
                              {item.result.error}
                            </p>
                          )}
                          {item.result.output && (
                            <pre className="text-gray-400 text-xs whitespace-pre-wrap break-all">
                              {item.result.output}
                            </pre>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center text-gray-500 text-sm">
          <p className="flex items-center justify-center gap-2">
            <span className="text-yellow-500">⚠️</span>
            Commands are executed on your system. Use with caution.
          </p>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
            <div className="text-center mb-6">
              <div className="text-5xl mb-4">⚡</div>
              <h2 className="text-2xl font-bold text-gray-100 mb-2">
                Confirm Execution
              </h2>
              <p className="text-gray-400 text-sm">
                Are you sure you want to execute this command?
              </p>
            </div>

            <div className="bg-gray-900/50 rounded-lg p-4 mb-6 border border-gray-700/50">
              <p className="font-mono text-sm text-gray-300 break-all">
                <span className="text-green-400">$ </span>
                {command}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={cancelExecution}
                className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-xl transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={executeCommand}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Execute
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
