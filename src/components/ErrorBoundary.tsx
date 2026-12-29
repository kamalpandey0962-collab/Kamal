import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Achat Lite UI ErrorBoundary:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    let friendly = 'Something unexpected happened while loading Achat Lite.';
    if (this.state.errorMessage.includes('Quota exceeded')) {
      friendly = 'Firestore free-tier daily quota has been reached. Quota resets at midnight Pacific.';
    } else if (this.state.errorMessage.includes('permission')) {
      friendly = 'Access permission check failed for this action. Please sign in again or contact an admin.';
    }

    return (
      <div className="min-h-screen bg-[#FAF9FC] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#E8E3F2] rounded-3xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#1E1433] mb-2">
            Unable to complete request
          </h1>
          <p className="text-sm text-[#5B4F73] leading-relaxed mb-6">{friendly}</p>
          <button
            onClick={() => {
              this.setState({ hasError: false, errorMessage: '' });
              window.location.reload();
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Reload Achat Lite
          </button>
        </div>
      </div>
    );
  }
}
