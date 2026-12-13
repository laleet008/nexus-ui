import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { Switch } from './Switch';

describe('Switch', () => {
  it('renders a switch role and toggles with click and Space', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    render(
      <Switch ref={ref} onCheckedChange={onCheckedChange}>
        Wi-Fi
      </Switch>,
    );
    const toggle = screen.getByRole('switch', { name: 'Wi-Fi' });
    expect(ref.current).toBe(toggle);
    expect(toggle).not.toBeChecked();
    await user.click(toggle);
    expect(toggle).toBeChecked();
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    await user.keyboard(' ');
    expect(toggle).not.toBeChecked();
  });

  it('is named by its label only and described by its description', () => {
    render(
      <Switch description="Use less data on cellular networks" defaultChecked>
        Low data mode
      </Switch>,
    );
    const toggle = screen.getByRole('switch', { name: 'Low data mode' });
    expect(toggle).toBeChecked();
    expect(toggle).toHaveAccessibleDescription('Use less data on cellular networks');
  });

  it('stays controlled and calls onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Switch checked={false} onChange={onChange}>
        Controlled
      </Switch>,
    );
    await user.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalled();
    expect(screen.getByRole('switch')).not.toBeChecked();
  });

  it('supports label position, size and disabled', () => {
    render(
      <Switch labelPosition="start" size="sm" disabled>
        Bluetooth
      </Switch>,
    );
    const toggle = screen.getByRole('switch', { name: 'Bluetooth' });
    expect(toggle).toBeDisabled();
    const label = toggle.closest('label');
    expect(label).toHaveAttribute('data-label-position', 'start');
    expect(label).toHaveAttribute('data-size', 'sm');
  });

  it('can be labelled by FormField', () => {
    render(
      <FormField label="Public profile" description="Anyone can see your projects">
        <Switch />
      </FormField>,
    );
    const toggle = screen.getByRole('switch', { name: 'Public profile' });
    expect(toggle).toHaveAccessibleDescription('Anyone can see your projects');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Switch defaultChecked>Notifications</Switch>
        <Switch aria-label="Dark mode" />
      </div>,
    );
    await expectNoA11yViolations(container);
  });
});
