import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { useRef } from 'react';
import { shouldIgnoreKey } from '@/world/logic/input';
import { useGameInput } from '@/world/useGameInput';
import { useGame } from '@/world/store';

function Host() {
  const surface = useRef<HTMLDivElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const pickRef = useRef(null);
  const jumpRef = useRef(false);
  useGameInput({ surface, stick, knob, pickRef, jumpRef });
  return (
    <div>
      <div ref={surface} />
      <div ref={stick} />
      <div ref={knob} />
      <input data-testid="field" />
      <div data-hud>
        <button data-testid="hud-btn">x</button>
      </div>
    </div>
  );
}

const press = (el: Element | Window, code: string, type = 'keydown') => {
  const e = new KeyboardEvent(type, { code, bubbles: true, cancelable: true });
  el.dispatchEvent(e);
  return e;
};

describe('shouldIgnoreKey', () => {
  it('ignores form controls, buttons, HUD and dialogs', () => {
    for (const html of ['<input>', '<textarea></textarea>', '<select></select>', '<button></button>', '<div contenteditable="true"></div>', '<div data-hud><span></span></div>', '<div role="dialog"><p></p></div>']) {
      const d = document.createElement('div');
      d.innerHTML = html;
      const el = d.firstElementChild!;
      expect(shouldIgnoreKey(el.firstElementChild ?? el)).toBe(true);
    }
    expect(shouldIgnoreKey(document.body)).toBe(false);
    expect(shouldIgnoreKey(null)).toBe(false);
  });
});

describe('useGameInput keyboard', () => {
  beforeEach(() => useGame.setState({ intent: null, panel: null }));
  afterEach(cleanup);

  it('Space and W on a focused input or HUD button do nothing and are not prevented', () => {
    const { getByTestId } = render(<Host />);
    for (const id of ['field', 'hud-btn']) {
      const w = press(getByTestId(id), 'KeyW');
      const sp = press(getByTestId(id), 'Space');
      expect(w.defaultPrevented).toBe(false);
      expect(sp.defaultPrevented).toBe(false);
      expect(useGame.getState().intent).toBeNull();
    }
  });

  it('W on the body moves, and Space is consumed', () => {
    render(<Host />);
    press(document.body, 'KeyW');
    expect(useGame.getState().intent).toEqual({ dir: [0, -1], run: false });
    expect(press(document.body, 'Space').defaultPrevented).toBe(true);
    press(document.body, 'KeyW', 'keyup');
    expect(useGame.getState().intent).toBeNull();
  });

  it('focusing a HUD control while a key is held stops the cat and drops the key', () => {
    const { getByTestId } = render(<Host />);
    press(document.body, 'KeyW');
    expect(useGame.getState().intent).not.toBeNull();
    act(() => getByTestId('hud-btn').focus());
    expect(useGame.getState().intent).toBeNull();
    // a stale held key must not come back when another key is released
    press(document.body, 'KeyD');
    press(document.body, 'KeyD', 'keyup');
    expect(useGame.getState().intent).toBeNull();
  });

  it('with a panel open, releasing one of two held keys leaves intent null', () => {
    render(<Host />);
    press(document.body, 'KeyW');
    press(document.body, 'KeyD');
    useGame.getState().openPanel({ kind: 'settings' });
    expect(useGame.getState().intent).toBeNull();
    press(document.body, 'KeyD', 'keyup');
    expect(useGame.getState().intent).toBeNull();
  });
});
