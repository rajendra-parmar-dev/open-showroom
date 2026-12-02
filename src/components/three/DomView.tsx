'use client'

import { View } from '@react-three/drei'
import type { ForwardRefExoticComponent, HTMLAttributes, ReactNode, RefAttributes } from 'react'

/**
 * drei's <View> used from the DOM side: it renders a div and draws its 3D
 * children into that div's rectangle on the shared canvas. drei's own types
 * only list View's props; outside a canvas it also passes ordinary div
 * attributes (tabIndex, role, aria-*, pointer handlers) through to the div.
 */
export const DomView = View as unknown as ForwardRefExoticComponent<
  HTMLAttributes<HTMLDivElement> & { index?: number; frames?: number; visible?: boolean; children?: ReactNode } & RefAttributes<HTMLElement>
>
