import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Step, Stepper, type StepperProps } from './Stepper';

function Checkout(props: Partial<StepperProps>) {
  return (
    <Stepper activeStep={1} aria-label="Checkout progress" {...props}>
      <Step title="Cart" />
      <Step title="Shipping" description="Address and delivery" />
      <Step title="Gift message" optional />
      <Step title="Payment" />
    </Stepper>
  );
}

describe('Stepper', () => {
  it('lists steps with their position and status for assistive technology', () => {
    render(<Checkout />);
    const list = screen.getByRole('list', { name: 'Checkout progress' });
    const items = screen.getAllByRole('listitem');
    expect(list).toContainElement(items[0] ?? null);
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent('Step 1 of 4: Cart, completed');
    expect(items[1]).toHaveTextContent('Step 2 of 4: Shipping, current Address and delivery');
    expect(items[2]).toHaveTextContent('Step 3 of 4: Gift message, not started (Optional)');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(items[0]).not.toHaveAttribute('aria-current');
    expect(items[0]).toHaveAttribute('data-status', 'complete');
    expect(items[3]).toHaveAttribute('data-status', 'upcoming');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows an error status while keeping the step current', () => {
    render(
      <Stepper activeStep={1} aria-label="Signup">
        <Step title="Account" />
        <Step title="Profile" status="error" />
        <Step title="Done" icon={<span data-testid="flag" />} />
      </Stepper>,
    );
    const items = screen.getAllByRole('listitem');
    expect(items[1]).toHaveTextContent('Profile, has errors');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(screen.getByTestId('flag')).toBeInTheDocument();
    expect(items[2]?.querySelector('[class~="connector"]')).toBeNull();
  });

  it('makes reached steps clickable in linear mode', async () => {
    const user = userEvent.setup();
    const onStepClick = vi.fn();
    render(<Checkout activeStep={2} onStepClick={onStepClick} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: 'Step 1 of 4: Cart, completed' }));
    expect(onStepClick).toHaveBeenCalledWith(0);
    expect(screen.queryByRole('button', { name: /Payment/ })).not.toBeInTheDocument();
  });

  it('allows any step in non-linear mode', async () => {
    const user = userEvent.setup();
    const onStepClick = vi.fn();
    render(<Checkout linear={false} onStepClick={onStepClick} orientation="vertical" size="sm" />);
    expect(screen.getAllByRole('button')).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: /Payment/ }));
    expect(onStepClick).toHaveBeenCalledWith(3);
  });

  it('translates its spoken labels', () => {
    render(
      <Checkout
        labels={{
          position: (step, total) => `Paso ${String(step)} de ${String(total)}`,
          status: {
            complete: 'completado',
            current: 'actual',
            upcoming: 'pendiente',
            error: 'error',
          },
          optional: 'Opcional',
        }}
      />,
    );
    expect(screen.getAllByRole('listitem')[2]).toHaveTextContent(
      'Paso 3 de 4: Gift message, pendiente (Opcional)',
    );
  });

  it('requires a Stepper', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Step title="Alone" />)).toThrow('Step must be rendered inside <Stepper>.');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Checkout onStepClick={() => undefined} />);
    await expectNoA11yViolations(container);
  });
});
