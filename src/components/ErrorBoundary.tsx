import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  override componentDidCatch(error: Error) {
    console.error('ShanLab ErrorBoundary caught:', error);
  }

  override render() {
    if (this.state.hasError) {
      let displayMsg = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && typeof parsed.error === 'string') {
          displayMsg = `Database permission or sync issue (${parsed.operationType || 'read'}): ${parsed.error}`;
        }
      } catch {
        // Plain text fallback
      }

      return (
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#07080D] text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white dark:bg-[#0D1019] border border-slate-200 dark:border-white/15 rounded-2xl p-8">
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
              ShanLab · Recovery
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white mb-3">
              Something interrupted the studio view
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6 break-words">
              {displayMsg}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors cursor-pointer"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
