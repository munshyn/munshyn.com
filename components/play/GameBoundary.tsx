'use client'

import { Component, type ReactNode } from 'react'

/**
 * Catches a Canvas or Game failure (blocklisted GPU, context creation error) so /play can show
 * the no-webgl fallback instead of a loader that never finishes. Renders nothing itself.
 */
export class GameBoundary extends Component<{ onError: (e: unknown) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    this.props.onError(error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
