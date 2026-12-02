import { beforeEach, describe, expect, it } from 'vitest'
import { useShowroom } from './useShowroom'

describe('showroom store', () => {
  beforeEach(() => {
    useShowroom.setState(useShowroom.getInitialState(), true)
  })

  it('changes paint to a known id', () => {
    useShowroom.getState().setPaint('ember-red')
    expect(useShowroom.getState().paintId).toBe('ember-red')
  })

  it('ignores an unknown paint id', () => {
    useShowroom.getState().setPaint('neon-pink')
    expect(useShowroom.getState().paintId).toBe('tidewater-blue')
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
    useShowroom.setState({ paintId: 'ember-red', view: 'inside', activeHotspot: 'cabin', headlightsOn: true, introDone: true })
    useShowroom.getState().loadCar('sorrel', 'sage-green')
    expect(useShowroom.getState()).toMatchObject({ carId: 'sorrel', paintId: 'sage-green', view: 'outside', activeHotspot: null, headlightsOn: false, introDone: false })
  })
})
