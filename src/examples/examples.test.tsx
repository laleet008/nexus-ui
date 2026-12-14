import { composeStories } from '@storybook/react-vite';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../test/axe';
import * as admin from './AdminDashboard.stories';
import * as booking from './BookingFlow.stories';
import * as settings from './SettingsPage.stories';

const { AdminDashboard } = composeStories(admin);
const { BookingFlow } = composeStories(booking);
const { SettingsPage } = composeStories(settings);

afterEach(() => {
  localStorage.clear();
});

describe('Admin dashboard example', () => {
  it('renders without axe violations', async () => {
    const { container } = render(<AdminDashboard />);
    expect(screen.getByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it('switches the date range and runs commands from the palette', async () => {
    const user = userEvent.setup();
    render(<AdminDashboard />);
    const revenue = () => screen.getByText('Revenue').closest('dl');
    expect(revenue()).toHaveTextContent('vs previous 30 days');
    await user.click(screen.getByRole('button', { name: '7 days' }));
    expect(screen.getByRole('button', { name: '7 days' })).toHaveAttribute('aria-pressed', 'true');
    expect(revenue()).toHaveTextContent('vs previous 7 days');

    await user.click(screen.getByRole('button', { name: /Search…/ }));
    const palette = await screen.findByRole('dialog', { name: 'Command palette' });
    await user.type(within(palette).getByRole('combobox'), 'export');
    await user.keyboard('{Enter}');
    expect(await screen.findByText('Export started')).toBeInTheDocument();
  });
});

describe('Booking flow example', () => {
  it('renders without axe violations', async () => {
    const { container } = render(<BookingFlow />);
    expect(screen.getByRole('heading', { level: 1, name: 'Book Casa Azul' })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it('summarises errors, marks the step and focuses the first invalid field', async () => {
    const user = userEvent.setup();
    render(<BookingFlow />);
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText('Fix 2 problems to continue')).toBeInTheDocument();
    expect(screen.getAllByText('Choose a room.').length).toBeGreaterThan(0);
    await waitFor(() => {
      expect(screen.getByRole('textbox', { name: /Check-in/ })).toHaveFocus();
    });

    await user.click(screen.getByRole('radio', { name: /Loft suite/ }));
    expect(screen.getByText('Fix 1 problem to continue')).toBeInTheDocument();
    const summary = screen.getByRole('complementary', { name: 'Your booking' });
    expect(within(summary).getByText('Loft suite')).toBeInTheDocument();
  });
});

describe('Settings page example', () => {
  it('renders without axe violations', async () => {
    const { container } = render(<SettingsPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it('turns on two-factor authentication with a verified code', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);
    await user.click(screen.getByRole('tab', { name: 'Security' }));
    await user.click(screen.getByRole('switch', { name: 'Require a code at sign-in' }));
    const dialog = await screen.findByRole('dialog', { name: 'Enter the 6-digit code' });
    const boxes = within(dialog).getAllByRole('textbox');
    await user.click(boxes[0] as HTMLElement);
    await user.keyboard('111111');
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('didn’t match');

    await user.click(boxes[0] as HTMLElement);
    await user.keyboard('{Control>}a{/Control}{Backspace}');
    await user.paste('123456');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getByRole('switch', { name: 'Require a code at sign-in' })).toBeChecked();
    expect(await screen.findByText('Two-factor authentication is on')).toBeInTheDocument();
  });

  it('signs out other sessions', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);
    await user.click(screen.getByRole('tab', { name: 'Security' }));
    await user.click(screen.getByRole('button', { name: 'Sign out Windows · Firefox' }));
    expect(
      screen.queryByRole('button', { name: 'Sign out Windows · Firefox' }),
    ).not.toBeInTheDocument();
    expect(await screen.findByText('Signed out Windows · Firefox')).toBeInTheDocument();
  });
});
