'use client'

import { Component, type ReactNode } from 'react'
import { useStage } from '@/store/useStage'

/**
 * Catches a car model that fails to load inside one view, so the rest of the
 * shared canvas keeps running; the page then explains it in the DOM.
 */
export class ModelBoundary extends Component<{ slug: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.warn(`[3D] model for "${this.props.slug}" could not be loaded`, error)
    useStage.getState().setModelError(this.props.slug)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
