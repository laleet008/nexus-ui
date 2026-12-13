import { render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField, useFieldControl, useFormField } from './FormField';

function DemoInput(props: { id?: string; invalid?: boolean; describedBy?: string }) {
  const field = useFieldControl(props);
  return (
    <input
      id={field.id}
      aria-describedby={field.describedBy}
      aria-invalid={field.invalid || undefined}
      required={field.required}
      disabled={field.disabled}
      readOnly={field.readOnly}
    />
  );
}

describe('FormField', () => {
  it('labels the control and links the description', () => {
    render(
      <FormField label="Email" description="We never share it.">
        <DemoInput />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('We never share it.');
    expect(input).not.toBeInvalid();
  });

  it('marks the control invalid and describes it with the error', () => {
    render(
      <FormField label="Email" description="Work address" error="Enter a valid email">
        <DemoInput />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Work address Enter a valid email');
    expect(screen.getByText('Enter a valid email').closest('[data-invalid]')).toBeInTheDocument();
  });

  it('passes required, disabled and read-only state to the control', () => {
    const { rerender } = render(
      <FormField label="Name" required>
        <DemoInput />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toBeRequired();
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
    rerender(
      <FormField label="Name" disabled readOnly>
        <DemoInput />
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Name' })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('readonly');
  });

  it('shows an optional indicator when asked', () => {
    render(
      <FormField label="Nickname" necessityIndicator="optional">
        <DemoInput />
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Nickname (optional)' })).toBeInTheDocument();
  });

  it('lets explicit control props win over context', () => {
    render(
      <FormField label="Code" error="Wrong code" controlId="code-field">
        <DemoInput id="code-field" invalid={false} describedBy="hint" />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Code' });
    expect(input).toHaveAttribute('id', 'code-field');
    expect(input).not.toBeInvalid();
    expect(input).toHaveAttribute('aria-describedby', 'hint');
  });

  it('visually hides the label but keeps the accessible name', () => {
    render(
      <FormField label="Search" hideLabel>
        <DemoInput />
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();
    const label = screen.getByText('Search');
    expect(label.tagName).toBe('LABEL');
    expect(label).toHaveClass('root');
  });

  it('renders a label action beside the label', () => {
    render(
      <FormField label="Password" labelAction={<a href="#reset">Forgot password?</a>}>
        <DemoInput />
      </FormField>,
    );
    expect(screen.getByRole('link', { name: 'Forgot password?' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Password' })).toBeInTheDocument();
  });

  it('renders a fieldset with legend for groups', () => {
    render(
      <FormField label="Plan" group description="Billed monthly" error="Pick a plan" disabled>
        <label>
          <input type="radio" name="plan" /> Basic
        </label>
      </FormField>,
    );
    const group = screen.getByRole('group', { name: 'Plan' });
    expect(group.tagName).toBe('FIELDSET');
    expect(group).toHaveAccessibleDescription('Billed monthly Pick a plan');
    expect(group).toBeDisabled();
  });

  it('exposes context only inside the field', () => {
    expect(renderHook(() => useFormField()).result.current).toBeNull();
    const standalone = renderHook(() => useFieldControl());
    expect(standalone.result.current.invalid).toBe(false);
    expect(standalone.result.current.describedBy).toBeUndefined();
  });

  it('ignores empty error values', () => {
    render(
      <FormField label="City" error="">
        <DemoInput />
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'City' })).not.toBeInvalid();
  });

  it('has no axe violations in both layouts', async () => {
    const { container } = render(
      <form>
        <FormField label="First name" required description="As on your ID" error="Required">
          <DemoInput />
        </FormField>
        <FormField label="Last name" layout="horizontal">
          <DemoInput />
        </FormField>
      </form>,
    );
    await expectNoA11yViolations(container);
  });
});
