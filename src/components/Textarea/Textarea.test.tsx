import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('renders a labelled multi-line field with minRows rows', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(
      <FormField label="Bio">
        <Textarea ref={ref} minRows={4} />
      </FormField>,
    );
    const textarea = screen.getByRole('textbox', { name: 'Bio' });
    expect(ref.current).toBe(textarea);
    expect(textarea).toHaveAttribute('rows', '4');
    expect(textarea).toHaveAttribute('data-resize', 'vertical');
  });

  it('counts characters uncontrolled and announces the remaining count near the limit', async () => {
    const user = userEvent.setup();
    render(
      <Textarea
        aria-label="Note"
        showCount
        maxLength={25}
        countWarningThreshold={5}
        defaultValue="Hello"
      />,
    );
    const textarea = screen.getByRole('textbox', { name: 'Note' });
    expect(screen.getByText('5 / 25 characters')).toBeInTheDocument();
    expect(textarea).toHaveAccessibleDescription('5 / 25 characters');
    await user.type(textarea, ' wonderful world!');
    expect(screen.getByText('22 / 25 characters')).toHaveAttribute('data-warning');
    expect(screen.getByText('3 characters remaining')).toBeInTheDocument();
  });

  it('counts controlled values and shows a count without a limit', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <Textarea
          aria-label="C"
          showCount
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      );
    }
    render(<Controlled />);
    await user.type(screen.getByRole('textbox'), 'abc');
    expect(screen.getByText('3 characters')).toBeInTheDocument();
  });

  it('flags values over the limit', () => {
    render(<Textarea aria-label="Over" showCount maxLength={2} value="abcd" onChange={() => {}} />);
    expect(screen.getByText('4 / 2 characters')).toHaveAttribute('data-over');
    expect(screen.getByText('0 characters remaining')).toBeInTheDocument();
  });

  it('auto-resizes between min and max rows', () => {
    render(
      <Textarea
        aria-label="Grow"
        autoResize
        minRows={2}
        maxRows={4}
        style={{ lineHeight: '20px', paddingTop: '4px', paddingBottom: '4px', borderWidth: 0 }}
      />,
    );
    const textarea = screen.getByRole('textbox', { name: 'Grow' });
    expect(textarea).toHaveAttribute('data-resize', 'none');
    expect(textarea.style.height).toBe('48px');
    Object.defineProperty(textarea, 'scrollHeight', { configurable: true, value: 68 });
    fireEvent.change(textarea, { target: { value: 'a\nb\nc' } });
    expect(textarea.style.height).toBe('68px');
    expect(textarea.style.overflowY).toBe('hidden');
    Object.defineProperty(textarea, 'scrollHeight', { configurable: true, value: 400 });
    fireEvent(window, new Event('resize'));
    expect(textarea.style.height).toBe('88px');
    expect(textarea.style.overflowY).toBe('auto');
  });

  it('inherits disabled and read-only state and keeps custom describedby', () => {
    render(
      <>
        <p id="extra">Extra help</p>
        <FormField label="Locked" disabled readOnly>
          <Textarea aria-describedby="extra" resize="none" />
        </FormField>
      </>,
    );
    const textarea = screen.getByRole('textbox', { name: 'Locked' });
    expect(textarea).toBeDisabled();
    expect(textarea).toHaveAttribute('readonly');
    expect(textarea).toHaveAccessibleDescription('Extra help');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <FormField label="Message" error="Too short">
        <Textarea showCount maxLength={200} />
      </FormField>,
    );
    await expectNoA11yViolations(container);
  });
});
