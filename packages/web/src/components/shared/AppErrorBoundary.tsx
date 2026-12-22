import React from 'react';
import { reportCrash } from '../../lib/errorReporting';
import styles from './AppErrorBoundary.module.css';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
  /** Changes on every navigation, so moving on from a broken page clears it. */
  resetKey: string;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    reportCrash(error, 'boundary');
  }

  componentDidUpdate(previous: AppErrorBoundaryProps) {
    if (this.state.hasError && previous.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className={styles.page} role="alert">
        <h1 className={styles.heading}>Something went wrong</h1>
        <p className={styles.message}>This page couldn't be shown. Try reloading it.</p>
        <div className={styles.actions}>
          <button
            type="button"
            className={`btn btn--primary ${styles.action}`}
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
          {/* A full load, not a router link: after a deploy the old page's
              chunks are gone, and only a fresh index.html names the new ones. */}
          <a href="/" className={`btn btn--secondary ${styles.action}`}>
            Go to the home page
          </a>
        </div>
      </div>
    );
  }
}
