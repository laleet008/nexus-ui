import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CopyIcon } from '../../icons';
import { expectNoA11yViolations } from '../../test/axe';
import { Button } from '../Button';
import { Modal } from '../Modal';
import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function setup() {
    return userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
  }

  it('shows after the hover delay and describes the trigger', async () => {
    const user = setup();
    render(
      <Tooltip content="Copies the link to your clipboard" delay={300}>
        <Button aria-describedby="extra">Copy</Button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: 'Copy' });
    await user.hover(trigger);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Copies the link to your clipboard');
    expect(trigger.getAttribute('aria-describedby')).toBe(`extra ${tooltip.id}`);
    await user.unhover(trigger);
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-describedby', 'extra');
  });

  it('shows immediately on keyboard focus and hides on blur', async () => {
    const user = setup();
    render(
      <Tooltip content="Archive">
        <Button>Archive</Button>
      </Tooltip>,
    );
    await user.tab();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.tab();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('stays open while the pointer is over the tooltip (hoverable)', async () => {
    const user = setup();
    render(
      <Tooltip content="Hover me too" delay={0}>
        <Button>Trigger</Button>
      </Tooltip>,
    );
    await user.hover(screen.getByRole('button'));
    const tooltip = screen.getByRole('tooltip');
    fireEvent.pointerLeave(screen.getByRole('button'));
    fireEvent.pointerEnter(tooltip);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.pointerLeave(tooltip);
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('is dismissed by Escape without closing an enclosing dialog', async () => {
    const user = setup();
    render(
      <Modal title="Settings" defaultOpen>
        <Tooltip content="More info">
          <Button>Help</Button>
        </Tooltip>
      </Modal>,
    );
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Help' })).toHaveFocus();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('labels icon-only triggers when type is label', () => {
    render(
      <Tooltip content="Copy link" type="label">
        <button type="button">
          <CopyIcon />
        </button>
      </Tooltip>,
    );
    expect(screen.getByRole('button', { name: 'Copy link' })).toBeInTheDocument();
  });

  it('skips the delay when moving quickly between tooltips', async () => {
    const user = setup();
    render(
      <>
        <Tooltip content="First" delay={500}>
          <Button>One</Button>
        </Tooltip>
        <Tooltip content="Second" delay={500}>
          <Button>Two</Button>
        </Tooltip>
      </>,
    );
    await user.hover(screen.getByRole('button', { name: 'One' }));
    act(() => {
      vi.advanceTimersByTime(500);
    });
    await user.unhover(screen.getByRole('button', { name: 'One' }));
    act(() => {
      vi.advanceTimersByTime(130);
    });
    await user.hover(screen.getByRole('button', { name: 'Two' }));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Second');
  });

  it('ignores touch pointers, keeps child handlers and can be disabled', async () => {
    const onPointerEnter = vi.fn();
    const onFocus = vi.fn();
    const { rerender } = render(
      <Tooltip content="Hint" delay={0}>
        <Button onPointerEnter={onPointerEnter} onFocus={onFocus}>
          Touch
        </Button>
      </Tooltip>,
    );
    fireEvent.pointerEnter(screen.getByRole('button'), { pointerType: 'touch' });
    expect(onPointerEnter).toHaveBeenCalled();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    rerender(
      <Tooltip content="Hint" delay={0} disabled>
        <Button onFocus={onFocus}>Touch</Button>
      </Tooltip>,
    );
    const user = setup();
    await user.tab();
    expect(onFocus).toHaveBeenCalled();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('leaves the trigger name alone while a label tooltip is disabled', () => {
    const { rerender } = render(
      <Tooltip content="Inbox" type="label" disabled>
        <a href="#inbox">Inbox (4 unread)</a>
      </Tooltip>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAccessibleName('Inbox (4 unread)');
    expect(link).not.toHaveAttribute('aria-labelledby');
    rerender(
      <Tooltip content="Inbox" type="label">
        <a href="#inbox">Inbox (4 unread)</a>
      </Tooltip>,
    );
    expect(screen.getByRole('link')).toHaveAccessibleName('Inbox');
  });

  it('has no axe violations while visible', async () => {
    const user = setup();
    const { baseElement } = render(
      <Tooltip content="Saves a copy">
        <Button>Save</Button>
      </Tooltip>,
    );
    await user.tab();
    await expectNoA11yViolations(baseElement);
  });
});
