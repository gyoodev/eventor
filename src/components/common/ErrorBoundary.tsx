import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message?: string;
}

/**
 * Catches render-time errors so a single broken page cannot blank the whole app.
 * Keeps the shell (navbar/footer) usable by offering a reload + home action.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Keep the technical detail in the console for debugging, never in the UI.
    console.error('[Eventor] Unhandled render error:', error, info.componentStack);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: undefined });
    if (typeof window !== 'undefined') window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md text-center bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/40 p-8 sm:p-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-amber-500/25">
            <span className="text-2xl" role="img" aria-label="warning">
              ⚠️
            </span>
          </div>
          <h1 className="text-xl font-black text-slate-900 tracking-tight mb-2">
            Нещо се обърка
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed mb-6">
            Страницата не успя да се зареди. Опитайте отново или се върнете към началната страница.
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 transition-all shadow-md shadow-cyan-600/20 cursor-pointer"
            >
              Презареди страницата
            </button>
            <a
              href="/"
              className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-2xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all"
            >
              Към началото
            </a>
          </div>
        </div>
      </div>
    );
  }
}
