import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_PAINT_ID, PAINTS } from '../data/paints'
import { useShowroom } from './useShowroom'

describe('showroom store', () => {
  beforeEach(() => {
    useShowroom.setState(useShowroom.getInitialState(), true)
  })

  it('changes paint to a known id', () => {
    useShowroom.getState().setPaint(PAINTS[1].id)
    expect(useShowroom.getState().paintId).toBe(PAINTS[1].id)
  })

  it('ignores an unknown paint id', () => {
    useShowroom.getState().setPaint('neon-pink')
    expect(useShowroom.getState().paintId).toBe(DEFAULT_PAINT_ID)
  })

  it('closes the open hotspot when the view changes', () => {
    useShowroom.getState().openHotspot('wheels')
    useShowroom.getState().setView('inside')
    expect(useShowroom.getState().activeHotspot).toBeNull()
  })

  it('selecting a feature moves to its view and can switch the lights on', () => {
    useShowroom.getState().selectFeature('cabin', 'inside')
    expect(useShowroom.getState()).toMatchObject({ activeHotspot: 'cabin', view: 'inside', headlightsOn: false })
    useShowroom.getState().selectFeature('headlamps', 'outside', { lightsOn: true })
    expect(useShowroom.getState()).toMatchObject({ activeHotspot: 'headlamps', view: 'outside', headlightsOn: true })
  })

  it('a marker opens details without moving the camera; a card also frames the feature', () => {
    useShowroom.getState().openHotspot('wheels')
    expect(useShowroom.getState()).toMatchObject({ activeHotspot: 'wheels', cameraFeature: null })
    useShowroom.getState().selectFeature('paint', 'outside')
    expect(useShowroom.getState()).toMatchObject({ activeHotspot: 'paint', cameraFeature: 'paint' })
    useShowroom.getState().closeFeature()
    expect(useShowroom.getState()).toMatchObject({ activeHotspot: null, cameraFeature: null, view: 'outside' })
  })

  it('loading a car resets the previous car’s state', () => {
    useShowroom.setState({ paintId: PAINTS[1].id, view: 'inside', activeHotspot: 'cabin', headlightsOn: true, introDone: true })
    useShowroom.getState().loadCar('hilux', PAINTS[2].id)
    expect(useShowroom.getState()).toMatchObject({ carId: 'hilux', paintId: PAINTS[2].id, view: 'outside', activeHotspot: null, headlightsOn: false, introDone: false })
  })
})
