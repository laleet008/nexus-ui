import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Drawer } from './Drawer';

function renderDrawer(props: Partial<Parameters<typeof Drawer>[0]> = {}) {
  return render(
    <Drawer
      title="Filters"
      description="Narrow down the results."
      trigger={<Button>Filters</Button>}
      footer={<Button variant="primary">Apply</Button>}
      {...props}
    >
      <Checkbox>In stock only</Checkbox>
    </Drawer>,
  );
}

describe('Drawer', () => {
  it('opens a labelled modal dialog at the end edge by default', async () => {
    const user = userEvent.setup();
    renderDrawer();
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    const dialog = screen.getByRole('dialog', { name: 'Filters' });
    expect(dialog).toHaveAttribute('data-placement', 'end');
    expect(dialog).toHaveAccessibleDescription('Narrow down the results.');
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
  });

  it('closes with Escape, the close button and the backdrop', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    renderDrawer({ onOpenChange, placement: 'start', size: 'lg' });
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('button', { name: 'Filters' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await user.click(document.querySelector('[class~="backdrop"]')!);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders a bottom sheet with a handle and can ignore backdrop presses', async () => {
    const user = userEvent.setup();
    renderDrawer({ placement: 'bottom', defaultOpen: true, closeOnBackdrop: false });
    expect(screen.getByRole('dialog')).toHaveAttribute('data-placement', 'bottom');
    expect(document.querySelector('[class~="handle"]')).toBeInTheDocument();
    await user.click(document.querySelector('[class~="backdrop"]')!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('lets the trigger cancel opening', async () => {
    const user = userEvent.setup();
    renderDrawer({ trigger: <Button onClick={(event) => event.preventDefault()}>Filters</Button> });
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { baseElement } = renderDrawer({ defaultOpen: true });
    await expectNoA11yViolations(baseElement);
  });
});
