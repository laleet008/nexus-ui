import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Tab, TabList, TabPanel, Tabs, type TabsProps } from './Tabs';

function Example(props: Partial<TabsProps>) {
  return (
    <Tabs {...props}>
      <TabList aria-label="Account">
        <Tab value="profile">Profile</Tab>
        <Tab value="security">Security</Tab>
        <Tab value="billing" disabled>
          Billing
        </Tab>
        <Tab value="team members">Team</Tab>
      </TabList>
      <TabPanel value="profile">
        <label>
          Name <input />
        </label>
      </TabPanel>
      <TabPanel value="security">Security settings</TabPanel>
      <TabPanel value="billing">Billing settings</TabPanel>
      <TabPanel value="team members">Team settings</TabPanel>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('links tabs and panels and selects the first tab by default', () => {
    render(<Example />);
    const list = screen.getByRole('tablist', { name: 'Account' });
    expect(list).toHaveAttribute('aria-orientation', 'horizontal');
    const profile = screen.getByRole('tab', { name: 'Profile' });
    expect(profile).toHaveAttribute('aria-selected', 'true');
    expect(profile).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Security' })).toHaveAttribute('tabindex', '-1');
    const panel = screen.getByRole('tabpanel', { name: 'Profile' });
    expect(profile).toHaveAttribute('aria-controls', panel.id);
    expect(panel).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Team' }).id).toMatch(/^[\w:«»-]+$/);
    expect(screen.queryByText('Security settings')).not.toBeInTheDocument();
  });

  it('selects tabs as focus moves with automatic activation, skipping disabled ones', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example defaultValue="profile" onValueChange={onValueChange} />);
    await user.tab();
    expect(screen.getByRole('tab', { name: 'Profile' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Security' })).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith('security');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Security settings');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Team' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Profile' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Team' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Profile' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('tab', { name: 'Profile' })).toHaveFocus();
  });

  it('moves focus to the panel with Tab', async () => {
    const user = userEvent.setup();
    render(<Example defaultValue="security" />);
    await user.tab();
    await user.tab();
    expect(screen.getByRole('tabpanel', { name: 'Security' })).toHaveFocus();
  });

  it('waits for Enter or Space with manual activation', async () => {
    const user = userEvent.setup();
    render(<Example activation="manual" />);
    await user.tab();
    await user.keyboard('{ArrowRight}');
    const security = screen.getByRole('tab', { name: 'Security' });
    expect(security).toHaveFocus();
    expect(security).toHaveAttribute('aria-selected', 'false');
    await user.keyboard('{Enter}');
    expect(security).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowLeft} ');
    expect(screen.getByRole('tab', { name: 'Profile' })).toHaveAttribute('aria-selected', 'true');
  });

  it('ignores clicks on disabled tabs and handlers that cancel', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="a">
        <TabList aria-label="Letters">
          <Tab value="a">A</Tab>
          <Tab value="b" disabled>
            B
          </Tab>
          <Tab value="c" onClick={(event) => event.preventDefault()}>
            C
          </Tab>
        </TabList>
        <TabPanel value="a">Panel A</TabPanel>
        <TabPanel value="b">Panel B</TabPanel>
        <TabPanel value="c">Panel C</TabPanel>
      </Tabs>,
    );
    await user.click(screen.getByRole('tab', { name: 'B' }));
    await user.click(screen.getByRole('tab', { name: 'C' }));
    expect(screen.getByRole('tab', { name: 'A' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'B' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('uses up and down arrows when vertical, and mirrors arrows in RTL', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Example orientation="vertical" />);
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('tab', { name: 'Security' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Security' })).toHaveFocus();
    unmount();
    render(
      <div dir="rtl">
        <Example />
      </div>,
    );
    await user.tab();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Security' })).toHaveFocus();
  });

  it('works controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState('security');
      return (
        <>
          <Example value={value} onValueChange={setValue} />
          <output>{value}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(screen.getByRole('tab', { name: 'Security' })).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('tab', { name: 'Team' }));
    expect(screen.getByRole('status')).toHaveTextContent('team members');
  });

  it('keeps hidden panels mounted when asked', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Example keepMounted />);
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Ada');
    await user.click(screen.getByRole('tab', { name: 'Security' }));
    expect(screen.getByText('Security settings')).toBeVisible();
    await user.click(screen.getByRole('tab', { name: 'Profile' }));
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Ada');
    rerender(
      <Tabs defaultValue="one">
        <TabList aria-label="Numbers">
          <Tab value="one">One</Tab>
          <Tab value="two">Two</Tab>
        </TabList>
        <TabPanel value="one">First</TabPanel>
        <TabPanel value="two" keepMounted>
          Second
        </TabPanel>
      </Tabs>,
    );
    expect(screen.getByText('Second')).not.toBeVisible();
  });

  it('skips a disabled first tab when choosing the default', () => {
    render(
      <Tabs>
        <TabList aria-label="Letters">
          <Tab value="a" disabled>
            A
          </Tab>
          <Tab value="b" icon={<span>★</span>} badge={<span>3</span>}>
            B
          </Tab>
        </TabList>
        <TabPanel value="a">Panel A</TabPanel>
        <TabPanel value="b">Panel B</TabPanel>
      </Tabs>,
    );
    expect(screen.getByRole('tab', { name: 'B 3' })).toHaveAttribute('aria-selected', 'true');
  });

  it('throws outside Tabs', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Tab value="x">X</Tab>)).toThrow(
      'Tabs parts must be rendered inside <Tabs>.',
    );
  });

  it('has no axe violations', async () => {
    const { container } = render(<Example variant="enclosed" />);
    await expectNoA11yViolations(container);
  });
});
