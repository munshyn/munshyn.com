import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { content } from '@/content';
import { DISTRICTS } from '@/world/logic/districts';
import { useGame } from '@/world/store';
import type { Placed } from '@/world/logic/slots';
import { Nameplate } from '@/world/hud/Nameplate';
import { Hotbar } from '@/world/hud/Hotbar';
import { Prompt } from '@/world/hud/Prompt';
import { Panel } from '@/world/hud/Panel';
import { ControlsCard } from '@/world/hud/ControlsCard';
import { Toast } from '@/world/hud/Toast';
import { Hud } from '@/world/hud/Hud';
import { IntroPanel } from '@/world/hud/panels/IntroPanel';
import { SkillPanel } from '@/world/hud/panels/SkillPanel';
import { ProjectPanel } from '@/world/hud/panels/ProjectPanel';
import { ContactPanel } from '@/world/hud/panels/ContactPanel';
import { SignpostPanel } from '@/world/hud/panels/SignpostPanel';

const seed = (p: Partial<ReturnType<typeof useGame.getState>> = {}) =>
  useGame.setState({
    visited: ['rooftop', 'market'],
    district: 'market',
    nearby: null,
    panel: null,
    toast: null,
    travelTo: null,
    settings: { sound: true, quality: 'auto', reducedMotion: false, showControls: true },
    ...p,
  });

beforeEach(() => seed());
afterEach(cleanup);

const nestjs = content.skills.find((s) => s.name === 'NestJS')!;
const skillPlaced: Placed = { kind: 'skill', district: 'market', pos: [0, 0, 0], size: 'large', skill: nestjs };

describe('Nameplate', () => {
  it('shows name and role on desktop', () => {
    render(<Nameplate isMobile={false} />);
    expect(screen.getByText('Husny')).toBeInTheDocument();
    expect(screen.getByText('Software Developer')).toBeInTheDocument();
  });
  it('shows the visited chip on mobile and toggles the map', () => {
    const onToggle = vi.fn();
    render(<Nameplate isMobile mapOpen={false} onToggleMap={onToggle} />);
    const chip = screen.getByRole('button', { name: /places found/i });
    expect(chip).toHaveTextContent('2 / 5');
    fireEvent.click(chip);
    expect(onToggle).toHaveBeenCalled();
  });
});

describe('Hotbar', () => {
  it('lists 8 slots in district order with phase-3 slots disabled', () => {
    render(<Hotbar isMobile={false} />);
    const slots = screen.getAllByRole('button');
    expect(slots).toHaveLength(8);
    const order = DISTRICTS.filter((d) => d.id !== 'lab');
    order.forEach((d, i) => {
      const name = d.phase === 3 ? `${d.name} (opens later)` : d.name;
      expect(slots[i]).toHaveAccessibleName(name);
      if (d.phase === 3) expect(slots[i]).toBeDisabled();
    });
  });
  it('marks the current district and visited ticks', () => {
    render(<Hotbar isMobile={false} />);
    expect(screen.getByRole('button', { name: 'Market Street' })).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('button', { name: 'Rooftop' }).textContent).toContain('✓');
    expect(screen.getByRole('button', { name: 'Plaza' }).textContent).not.toContain('✓');
  });
  it('only phase-3 slots carry the Later marker', () => {
    render(<Hotbar isMobile={false} />);
    expect(screen.getByRole('button', { name: 'Darkroom (opens later)' }).textContent).toContain('Later');
    expect(screen.getByRole('button', { name: 'Plaza' }).textContent).not.toContain('Later');
    expect(screen.getByRole('button', { name: 'Rooftop' }).textContent).not.toContain('Later');
  });
  it('clicking a visited slot closes any panel then requests travel; unvisited does not', () => {
    const order: string[] = [];
    useGame.setState({
      requestTravel: (d) => order.push(`travel:${d}`),
      closePanel: () => order.push('close'),
    });
    render(<Hotbar isMobile={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Rooftop' }));
    expect(order).toEqual(['close', 'travel:rooftop']);
    order.length = 0;
    fireEvent.click(screen.getByRole('button', { name: 'Plaza' }));
    expect(order).toEqual([]);
  });
  it('on mobile renders nothing until opened, and a pick closes it', () => {
    const requestTravel = vi.fn();
    const onClose = vi.fn();
    useGame.setState({ requestTravel });
    const { container, rerender } = render(<Hotbar isMobile open={false} onClose={onClose} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<Hotbar isMobile open onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Rooftop' }));
    expect(requestTravel).toHaveBeenCalledWith('rooftop');
    expect(onClose).toHaveBeenCalled();
  });
});

describe('Prompt', () => {
  it('shows the E keycap on desktop', () => {
    seed({ nearby: skillPlaced });
    const { container } = render(<Prompt isMobile={false} />);
    expect(screen.getByRole('button', { name: 'Read the NestJS sign' })).toBeInTheDocument();
    expect(container.querySelector('.keycap')?.textContent).toBe('E');
  });
  it('has no keycap on touch and floats at the given point', () => {
    seed({ nearby: skillPlaced });
    const { container } = render(<Prompt isMobile screen={[120, 300]} />);
    expect(container.querySelector('.keycap')).toBeNull();
    expect(screen.getByRole('button', { name: 'Read the NestJS sign' }).closest('[data-hud]')).toHaveStyle({ left: '120px' });
  });
  it('renders nothing with nothing nearby', () => {
    const { container } = render(<Prompt isMobile={false} />);
    expect(container).toBeEmptyDOMElement();
  });
  it('clicking opens the panel and tracks it once', () => {
    const track = vi.fn();
    (window as unknown as { umami: { track: typeof track } }).umami = { track };
    seed({ nearby: skillPlaced });
    render(<Prompt isMobile={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Read the NestJS sign' }));
    expect(useGame.getState().panel).toEqual({ kind: 'skill', key: 'NestJS' });
    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('panel-open', { panel: 'skill' });
    delete (window as unknown as { umami?: unknown }).umami;
  });
});

describe('Panel', () => {
  const mount = (isMobile: boolean, onClose = vi.fn()) => {
    const r = render(
      <>
        <div id="game-root" tabIndex={-1} />
        <Panel title="Hello" eyebrow="Somewhere" isMobile={isMobile} onClose={onClose}>
          <p>body</p>
        </Panel>
      </>,
    );
    return { ...r, onClose };
  };
  it('is a labelled modal dialog and Esc closes it', () => {
    const { onClose } = mount(false);
    const dlg = screen.getByRole('dialog', { name: 'Hello' });
    expect(dlg).toHaveAttribute('aria-modal', 'true');
    expect(dlg.className).not.toContain('sheet');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
  it('moves focus into the dialog on open', () => {
    mount(false);
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
  });
  it('returns focus to #game-root when the panel unmounts alone', () => {
    const { rerender } = render(
      <>
        <div id="game-root" tabIndex={-1} />
        <Panel title="Hello" isMobile={false} onClose={() => {}}>
          x
        </Panel>
      </>,
    );
    rerender(<div id="game-root" tabIndex={-1} />);
    expect(document.activeElement).toBe(document.getElementById('game-root'));
  });
  it('mobile variant is a sheet that closes on a 60px downward swipe', () => {
    const { onClose } = mount(true);
    expect(screen.getByRole('dialog').className).toContain('sheet');
    const grab = screen.getByTestId('sheet-grab');
    const ev = (type: string, y: number, id = 1) => {
      const e = new MouseEvent(type, { bubbles: true, clientY: y, clientX: 10 });
      Object.assign(e, { pointerId: id });
      act(() => {
        grab.dispatchEvent(e);
      });
    };
    ev('pointerdown', 100);
    ev('pointermove', 130);
    expect(onClose).not.toHaveBeenCalled();
    ev('pointermove', 170);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('ignores a second pointer during a swipe', () => {
    const { onClose } = mount(true);
    const grab = screen.getByTestId('sheet-grab');
    const ev = (type: string, y: number, id: number) => {
      const e = new MouseEvent(type, { bubbles: true, clientY: y });
      Object.assign(e, { pointerId: id });
      act(() => {
        grab.dispatchEvent(e);
      });
    };
    ev('pointerdown', 100, 1);
    ev('pointermove', 200, 2);
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('panel content', () => {
  it('SkillPanel shows name, years and blurb', () => {
    render(<SkillPanel skill={{ ...nestjs, blurb: 'Services behind the card program' }} />);
    expect(screen.getByRole('heading', { name: 'NestJS' })).toBeInTheDocument();
    expect(screen.getByTestId('skill-years')).toHaveTextContent('3 years');
    expect(screen.getByText('Services behind the card program')).toBeInTheDocument();
  });
  it('SkillPanel works without years', () => {
    render(<SkillPanel skill={content.skills.find((s) => s.name === 'Git')!} />);
    expect(screen.getByRole('heading', { name: 'Git' })).toBeInTheDocument();
    expect(screen.queryByTestId('skill-years')).toBeNull();
  });
  it('ProjectPanel shows title, stack and only real links', () => {
    const site = content.projects.find((p) => p.slug === 'this-site')!;
    const { unmount } = render(<ProjectPanel project={site} />);
    expect(screen.getByRole('heading', { name: 'This website' })).toBeInTheDocument();
    expect(screen.getByText('React Three Fiber')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Source code' })).toHaveAttribute('href', 'https://github.com/munshyn/munshyn.com');
    unmount();
    const overwatch = content.projects.find((p) => p.slug === 'overwatch-editor')!;
    render(<ProjectPanel project={overwatch} />);
    expect(screen.queryByRole('link')).toBeNull();
  });
  it('ContactPanel reuses ContactLinks and skips the TODO résumé', () => {
    render(<ContactPanel />);
    expect(screen.getByRole('link', { name: 'Email me' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'GitHub' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Résumé PDF/ })).toBeNull();
  });
  it('IntroPanel shows name, role, pitch and location', () => {
    render(<IntroPanel />);
    expect(screen.getByRole('heading', { name: content.profile.name })).toBeInTheDocument();
    expect(screen.getByText(content.profile.role)).toBeInTheDocument();
    expect(screen.getByText(content.profile.pitch)).toBeInTheDocument();
    expect(screen.getByText(content.profile.location)).toBeInTheDocument();
  });
  it('SignpostPanel lists districts, closing the panel before travel for visited ones', () => {
    const order: string[] = [];
    useGame.setState({
      requestTravel: (d) => order.push(`travel:${d}`),
      closePanel: () => order.push('close'),
    });
    render(<SignpostPanel />);
    expect(screen.getAllByRole('listitem')).toHaveLength(8);
    fireEvent.click(screen.getByRole('button', { name: /Rooftop/ }));
    expect(order).toEqual(['close', 'travel:rooftop']);
    expect(screen.queryByRole('button', { name: /Plaza/ })).toBeNull();
    expect(within(screen.getByRole('list')).getByText('Plaza')).toBeInTheDocument();
  });
});

describe('ControlsCard', () => {
  it('shows keycaps on desktop', () => {
    const { container } = render(<ControlsCard isMobile={false} />);
    const keys = [...container.querySelectorAll('.keycap')].map((k) => k.textContent);
    expect(keys).toEqual(['W', 'A', 'S', 'D', 'Shift', 'Space', 'E', 'M', 'R']);
  });
  it('shows the touch line exactly on touch', () => {
    const { container } = render(<ControlsCard isMobile />);
    expect(container.querySelector('.keycap')).toBeNull();
    expect(screen.getByText('Drag to walk · tap to go there · tap signs to read')).toBeInTheDocument();
  });
  it('dismissing writes showControls false', () => {
    render(<ControlsCard isMobile={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(useGame.getState().settings.showControls).toBe(false);
  });
  it('on touch it auto-dismisses after the first move intent', () => {
    render(<ControlsCard isMobile />);
    act(() => useGame.getState().setIntent({ walkTo: [3, 4] }));
    expect(useGame.getState().settings.showControls).toBe(false);
  });
  it('on desktop a move intent does not dismiss it', () => {
    render(<ControlsCard isMobile={false} />);
    act(() => useGame.getState().setIntent({ dir: [0, -1], run: false }));
    expect(useGame.getState().settings.showControls).toBe(true);
  });
  it('is hidden when showControls is false', () => {
    seed({ settings: { sound: true, quality: 'auto', reducedMotion: false, showControls: false } });
    const { container } = render(<ControlsCard isMobile={false} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('Toast', () => {
  it('the all-found toast offers a Contact button that opens the Contact panel', () => {
    seed({ toast: { title: "You've seen the whole town", body: 'Say hi?', action: 'contact' } });
    render(<Toast />);
    fireEvent.click(screen.getByRole('button', { name: 'Contact' }));
    expect(useGame.getState().panel).toEqual({ kind: 'contact', key: 'contact' });
    expect(useGame.getState().toast).toBeNull();
  });
  it('other toasts have no button', () => {
    seed({ toast: { title: 'New place found', body: 'Market Street, 2 of 5' } });
    render(<Toast />);
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('shows the new-place toast and dismisses on a timer', () => {
    vi.useFakeTimers();
    seed({ toast: { title: 'New place found', body: 'Market Street, 2 of 5' } });
    render(<Toast />);
    expect(screen.getByText('New place found')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(useGame.getState().toast).toBeNull();
    vi.useRealTimers();
  });
});

describe('Hud on touch', () => {
  const touch = () =>
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('coarse'),
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  afterEach(() => vi.unstubAllGlobals());

  it('the chip is named "Map, N of 5 places found" and opens the grid', () => {
    touch();
    render(<Hud />);
    fireEvent.click(screen.getByRole('button', { name: 'Map, 2 of 5 places found' }));
    expect(screen.getByRole('group', { name: 'Fast travel' })).toBeInTheDocument();
  });
  it('opening Contact closes the grid', () => {
    touch();
    render(<Hud />);
    fireEvent.click(screen.getByRole('button', { name: /places found/ }));
    expect(screen.getByRole('group', { name: 'Fast travel' })).toBeInTheDocument();
    act(() => useGame.getState().openPanel({ kind: 'contact', key: 'contact' }));
    expect(screen.queryByRole('group', { name: 'Fast travel' })).toBeNull();
  });
  it('Esc and an outside tap close the grid', () => {
    touch();
    render(<Hud />);
    const chip = () => screen.getByRole('button', { name: /places found/ });
    fireEvent.click(chip());
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('group', { name: 'Fast travel' })).toBeNull();
    fireEvent.click(chip());
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('group', { name: 'Fast travel' })).toBeNull();
  });
});

describe('Hud', () => {
  it('a locked slot click announces "Not found yet" in a polite live region and refocuses the game', () => {
    vi.useFakeTimers();
    const root = document.createElement('div');
    root.id = 'game-root';
    root.tabIndex = -1;
    document.body.appendChild(root);
    render(<Hud />);
    const slot = screen.getByRole('button', { name: 'Plaza' });
    slot.focus();
    fireEvent.click(slot);
    const live = document.querySelector('.hud [role="status"].sr-only')!;
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.textContent).toBe('Not found yet');
    expect(document.activeElement).toBe(root);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(live.textContent).toBe('');
    root.remove();
    vi.useRealTimers();
  });
  it('a hotbar travel click hands focus back to #game-root', () => {
    const root = document.createElement('div');
    root.id = 'game-root';
    root.tabIndex = -1;
    document.body.appendChild(root);
    render(<Hotbar isMobile={false} />);
    const slot = screen.getByRole('button', { name: 'Rooftop' });
    slot.focus();
    fireEvent.click(slot);
    expect(document.activeElement).toBe(root);
    root.remove();
  });
  it('the desktop controls card lists Shift (run) and R (my work)', () => {
    render(<ControlsCard isMobile={false} />);
    expect(screen.getByText('Shift')).toBeInTheDocument();
    expect(screen.getByText('R')).toBeInTheDocument();
    expect(document.body.textContent).toMatch(/run/);
    expect(document.body.textContent).toMatch(/my work/);
  });
  it('renders the settings panel from the store and edits settings', () => {
    seed({ panel: { kind: 'settings' } });
    render(<Hud />);
    const dlg = screen.getByRole('dialog', { name: 'Settings' });
    fireEvent.click(within(dlg).getByLabelText('Low'));
    expect(useGame.getState().settings.quality).toBe('low');
    // no Sound toggle until audio exists (Phase 3)
    expect(within(dlg).queryByLabelText('Sound')).toBeNull();
    fireEvent.click(within(dlg).getByLabelText('Reduced motion'));
    expect(useGame.getState().settings.reducedMotion).toBe(true);
  });
  it('top-right has My work (link) and Contact (opens panel)', () => {
    render(<Hud />);
    expect(screen.getByRole('link', { name: /My work/ })).toHaveAttribute('href', '/#work');
    fireEvent.click(screen.getByRole('button', { name: 'Contact' }));
    expect(useGame.getState().panel).toEqual({ kind: 'contact', key: 'contact' });
  });
  it('every interactive element is inside [data-hud]', () => {
    seed({ nearby: skillPlaced });
    const { container } = render(<Hud />);
    for (const el of container.querySelectorAll('button, a, input')) expect(el.closest('[data-hud]')).not.toBeNull();
  });
  it('never renders TODO, +60 or tel:', () => {
    const panels: NonNullable<ReturnType<typeof useGame.getState>['panel']>[] = [
      { kind: 'contact', key: 'contact' },
      { kind: 'intro', key: 'intro' },
      { kind: 'signpost', key: 'signpost' },
      { kind: 'settings' },
      ...content.projects.filter((p) => !JSON.stringify(p).includes('TODO')).map((p) => ({ kind: 'project' as const, key: p.slug })),
      ...content.skills.map((s) => ({ kind: 'skill' as const, key: s.name })),
    ];
    for (const panel of panels) {
      seed({ panel, nearby: skillPlaced });
      const { container, unmount } = render(<Hud />);
      const html = container.innerHTML;
      expect(html).not.toContain('TODO');
      expect(html).not.toContain('+60');
      expect(html).not.toContain('tel:');
      unmount();
    }
  });
});
