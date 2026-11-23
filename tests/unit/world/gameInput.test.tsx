import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { useRef } from 'react';
import { shouldIgnoreKey } from '@/world/logic/input';
import { useGameInput } from '@/world/useGameInput';
import { useGame } from '@/world/store';
import { swallowTap } from '@/world/hud/open';
import type { PickFn } from '@/world/scene/Picker';

const pick = vi.fn<PickFn>(() => ({ type: 'ground', x: 1, z: 2 }));

function Host() {
  const surface = useRef<HTMLDivElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const pickRef = useRef<PickFn | null>(pick);
  const jumpRef = useRef(false);
  useGameInput({ surface, stick, knob, pickRef, jumpRef });
  return (
    <div>
      <div ref={surface} data-testid="surface">
        <div role="dialog" data-hud data-testid="dlg" />
        <div data-testid="world" />
      </div>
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

  it('Space and W on a focused input do nothing and are not prevented', () => {
    const { getByTestId } = render(<Host />);
    const w = press(getByTestId('field'), 'KeyW');
    const sp = press(getByTestId('field'), 'Space');
    expect(w.defaultPrevented).toBe(false);
    expect(sp.defaultPrevented).toBe(false);
    expect(useGame.getState().intent).toBeNull();
  });

  it('on a focused HUD button WASD still walks, but Space is left to the button', () => {
    const { getByTestId } = render(<Host />);
    const sp = press(getByTestId('hud-btn'), 'Space');
    expect(sp.defaultPrevented).toBe(false);
    press(getByTestId('hud-btn'), 'KeyW');
    expect(useGame.getState().intent).toEqual({ dir: [0, -1], run: false });
    press(getByTestId('hud-btn'), 'KeyW', 'keyup');
    expect(useGame.getState().intent).toBeNull();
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

  it('settle() does nothing while a panel is open', () => {
    render(<Host />);
    press(document.body, 'KeyW');
    useGame.getState().openPanel({ kind: 'settings' });
    // a stale direction intent that settle() would normally clear on key-up
    useGame.setState({ intent: { dir: [1, 0], run: false } });
    press(document.body, 'KeyW', 'keyup');
    expect(useGame.getState().intent).toEqual({ dir: [1, 0], run: false });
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

const ptr = (el: Element, type: string, init: { x?: number; y?: number; id?: number } = {}, t = 0) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: init.x ?? 0, clientY: init.y ?? 0, button: 0 });
  Object.assign(e, { pointerId: init.id ?? 1, pointerType: 'touch' });
  Object.defineProperty(e, 'timeStamp', { value: t });
  el.dispatchEvent(e);
  return e;
};

describe('useGameInput pointer', () => {
  beforeEach(() => {
    pick.mockClear();
    useGame.setState({ intent: null, panel: null });
  });
  afterEach(cleanup);

  it('a tap outside an open panel closes it and is consumed (no pick, no walk)', () => {
    const { getByTestId } = render(<Host />);
    useGame.getState().openPanel({ kind: 'settings' });
    const world = getByTestId('world');
    ptr(world, 'pointerdown', { x: 5, y: 5 }, 0);
    ptr(world, 'pointerup', { x: 5, y: 5 }, 50);
    expect(useGame.getState().panel).toBeNull();
    expect(pick).not.toHaveBeenCalled();
    expect(useGame.getState().intent).toBeNull();
  });

  it('a tap inside the dialog (a HUD target) leaves the panel open', () => {
    const { getByTestId } = render(<Host />);
    useGame.getState().openPanel({ kind: 'settings' });
    ptr(getByTestId('dlg'), 'pointerdown', { x: 5, y: 5 }, 0);
    expect(useGame.getState().panel).toEqual({ kind: 'settings' });
  });

  it('a tap with no panel open still walks', () => {
    const { getByTestId } = render(<Host />);
    const world = getByTestId('world');
    ptr(world, 'pointerdown', { x: 5, y: 5 }, 0);
    ptr(world, 'pointerup', { x: 5, y: 5 }, 50);
    expect(pick).toHaveBeenCalledTimes(1);
    expect(useGame.getState().intent).toEqual({ walkTo: [1, 2] });
  });

  it('the tap that closed the map grid is swallowed once', () => {
    const { getByTestId } = render(<Host />);
    const world = getByTestId('world');
    const mark = (e: Event) => swallowTap(e);
    document.addEventListener('pointerdown', mark, true);
    ptr(world, 'pointerdown', { x: 5, y: 5 }, 0);
    ptr(world, 'pointerup', { x: 5, y: 5 }, 50);
    document.removeEventListener('pointerdown', mark, true);
    expect(pick).not.toHaveBeenCalled();
    // the next tap is a normal one
    ptr(world, 'pointerdown', { x: 5, y: 5 }, 100);
    ptr(world, 'pointerup', { x: 5, y: 5 }, 150);
    expect(pick).toHaveBeenCalledTimes(1);
  });

  it('pointercancel drops the thumb but keeps held keys walking', () => {
    const { getByTestId } = render(<Host />);
    const world = getByTestId('world');
    press(document.body, 'KeyW');
    ptr(world, 'pointerdown', { x: 100, y: 100 }, 0);
    ptr(world, 'pointermove', { x: 160, y: 100 }, 20);
    expect(useGame.getState().intent).toMatchObject({ dir: [1, 0] }); // the thumb owns the intent
    ptr(world, 'pointercancel', { x: 160, y: 100 }, 40);
    expect(useGame.getState().intent).toEqual({ dir: [0, -1], run: false }); // keys take over again
    // and no tap is produced by the cancelled touch
    ptr(world, 'pointerup', { x: 160, y: 100 }, 60);
    expect(pick).not.toHaveBeenCalled();
  });
});
