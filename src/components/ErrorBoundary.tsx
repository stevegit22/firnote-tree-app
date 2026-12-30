import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = 'Something unexpected happened while rendering this view.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = parsed.error.includes('permission')
          ? 'This action needs permission from the tree owner.'
          : parsed.error;
      }
    } catch {
      if (error.message && error.message.length < 180) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B1713] text-[#F5EFE4] flex items-center justify-center px-6">
          <div className="max-w-md w-full border border-[#D4A857]/25 bg-[#11231D] p-8 rounded-2xl text-center">
            <h1 className="font-display text-2xl font-semibold text-[#FAF6EE] mb-2">
              Unable to load this scene
            </h1>
            <p className="text-sm text-[#C9C1B2] mb-6 leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign(window.location.pathname)}
              className="px-5 py-2.5 rounded-lg bg-[#D4A857] text-[#141A16] font-semibold text-sm hover:bg-[#E1BA6F] transition-colors cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
