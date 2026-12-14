'use client';

import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface SharePanelErrorBoundaryProps {
  children: ReactNode;
  resetKey: string;
  title: string;
  description: string;
}

interface SharePanelErrorBoundaryState {
  hasError: boolean;
}

export class SharePanelErrorBoundary extends Component<
  SharePanelErrorBoundaryProps,
  SharePanelErrorBoundaryState
> {
  state: SharePanelErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SharePanelErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[SharePanel] render error', error, info.componentStack);
  }

  componentDidUpdate(prevProps: SharePanelErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full rounded-xl border border-border/60 bg-card/95 p-6 text-center">
          <p className="text-sm font-medium text-foreground">{this.props.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{this.props.description}</p>
        </div>
      );
    }

    return this.props.children;
  }
}
