import { Component } from "react";
import { AlertTriangleIcon, RefreshCwIcon } from "lucide-react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled UI error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-base-100 bg-mesh">
          <div className="surface-card p-8 max-w-sm w-full text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-error/10 text-error">
              <AlertTriangleIcon className="size-7" strokeWidth={1.8} />
            </div>
            <h3 className="font-semibold text-lg mb-1.5">Something went wrong</h3>
            <p className="text-sm text-base-content/60 mb-6">
              This page ran into an unexpected error. Try refreshing.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="btn btn-primary rounded-xl normal-case font-semibold gap-2 w-full shadow-glow"
            >
              <RefreshCwIcon className="size-4" />
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
