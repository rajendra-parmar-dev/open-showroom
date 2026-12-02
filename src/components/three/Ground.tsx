'use client'

import { ContactShadows } from '@react-three/drei'
import { usePrefersDark } from '@/hooks/useMediaQuery'

/**
 * A soft shadow under the tyres. frames={1} renders the depth pass once and
 * keeps the texture, so it costs nothing per frame (the car never moves).
 */
export function Ground({ length, night }: { length: number; night?: boolean }) {
  const prefersDark = usePrefersDark()
  const dark = night ?? prefersDark
  return (
    <ContactShadows
      position={[0, 0.002, 0]}
      scale={length * 2.3}
      blur={2.2}
      far={1.5}
      opacity={dark ? 0.75 : 0.6}
      resolution={1024}
      frames={1}
      color={dark ? '#000000' : '#1E2226'}
    />
  )
}
