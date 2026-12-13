import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  type AccordionProps,
} from './Accordion';

function Example(props: Partial<AccordionProps>) {
  return (
    <Accordion {...props}>
      <AccordionItem value="shipping">
        <AccordionTrigger description="3–5 working days">Shipping</AccordionTrigger>
        <AccordionContent>
          Orders ship from Lisbon. <input aria-label="Postcode" />
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger meta={<span>Free</span>}>Returns</AccordionTrigger>
        <AccordionContent>Return within 30 days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="warranty" disabled>
        <AccordionTrigger>Warranty</AccordionTrigger>
        <AccordionContent>Two years.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="contact">
        <AccordionTrigger>Contact</AccordionTrigger>
        <AccordionContent>Write to us.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

const trigger = (name: string | RegExp) => screen.getByRole('button', { name });

describe('Accordion', () => {
  it('renders heading buttons that control labelled regions', () => {
    render(<Example defaultValue={['returns']} headingLevel={2} />);
    const shipping = trigger(/^Shipping/);
    expect(shipping).toHaveAccessibleName('Shipping 3–5 working days');
    expect(shipping.parentElement?.tagName).toBe('H2');
    expect(shipping).toHaveAttribute('aria-expanded', 'false');
    const content = document.getElementById(shipping.getAttribute('aria-controls') ?? '');
    expect(content).toHaveAttribute('hidden', 'until-found');
    expect(content).not.toBeVisible();
    expect(trigger('Returns Free')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region', { name: 'Returns Free' })).toHaveTextContent(
      'Return within 30 days.',
    );
  });

  it('opens one item at a time and can close it', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    await user.click(trigger(/^Shipping/));
    expect(onValueChange).toHaveBeenLastCalledWith(['shipping']);
    expect(screen.getByRole('region', { name: /Shipping/ })).toBeVisible();
    await user.click(trigger(/^Returns/));
    expect(onValueChange).toHaveBeenLastCalledWith(['returns']);
    expect(trigger(/^Shipping/)).toHaveAttribute('aria-expanded', 'false');
    await user.click(trigger(/^Returns/));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it('keeps one item open when not collapsible and marks it', async () => {
    const user = userEvent.setup();
    render(<Example collapsible={false} defaultValue={['shipping']} />);
    const shipping = trigger(/^Shipping/);
    expect(shipping).toHaveAttribute('aria-disabled', 'true');
    await user.click(shipping);
    expect(shipping).toHaveAttribute('aria-expanded', 'true');
    await user.click(trigger(/^Contact/));
    expect(shipping).toHaveAttribute('aria-expanded', 'false');
    expect(shipping).not.toHaveAttribute('aria-disabled');
  });

  it('opens several items with multiple', async () => {
    const user = userEvent.setup();
    render(<Example multiple />);
    await user.click(trigger(/^Shipping/));
    await user.click(trigger(/^Contact/));
    expect(screen.getAllByRole('region')).toHaveLength(2);
    await user.click(trigger(/^Shipping/));
    expect(screen.getAllByRole('region')).toHaveLength(1);
  });

  it('ignores disabled items and cancelled clicks', async () => {
    const user = userEvent.setup();
    render(
      <Accordion>
        <AccordionItem value="a" disabled>
          <AccordionTrigger>A</AccordionTrigger>
          <AccordionContent>Alpha</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger onClick={(event) => event.preventDefault()}>B</AccordionTrigger>
          <AccordionContent>Beta</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    await user.click(trigger('A'));
    await user.click(trigger('B'));
    expect(trigger('A')).toHaveAttribute('aria-expanded', 'false');
    expect(trigger('B')).toHaveAttribute('aria-expanded', 'false');
    expect(trigger('A')).toHaveAttribute('aria-disabled', 'true');
  });

  it('moves between headers with arrows, Home and End only', async () => {
    const user = userEvent.setup();
    render(<Example defaultValue={['shipping']} />);
    await user.tab();
    expect(trigger(/^Shipping/)).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(trigger(/^Returns/)).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(trigger(/^Contact/)).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(trigger(/^Shipping/)).toHaveFocus();
    await user.keyboard('{End}');
    expect(trigger(/^Contact/)).toHaveFocus();
    await user.keyboard('{Home}');
    await user.keyboard('{Enter}');
    expect(trigger(/^Shipping/)).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard(' ');
    expect(trigger(/^Shipping/)).toHaveAttribute('aria-expanded', 'true');
    screen.getByRole('textbox', { name: 'Postcode' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('textbox', { name: 'Postcode' })).toHaveFocus();
  });

  it('opens a closed item when find-in-page matches inside it', () => {
    render(<Example />);
    const content = document.getElementById(
      trigger(/^Contact/).getAttribute('aria-controls') ?? '',
    );
    act(() => {
      content?.dispatchEvent(new Event('beforematch'));
    });
    expect(trigger(/^Contact/)).toHaveAttribute('aria-expanded', 'true');
    expect(content).not.toHaveAttribute('hidden');
  });

  it('works controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<string[]>(['contact']);
      return (
        <>
          <Example value={value} onValueChange={setValue} multiple />
          <output>{value.join(',')}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(trigger(/^Returns/));
    expect(screen.getByRole('status')).toHaveTextContent('contact,returns');
  });

  it('requires its parents', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() =>
      render(
        <Accordion>
          <AccordionTrigger>Orphan</AccordionTrigger>
        </Accordion>,
      ),
    ).toThrow('AccordionItem parts must be rendered inside <AccordionItem>.');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Example defaultValue={['shipping']} variant="separated" />);
    await expectNoA11yViolations(container);
  });
});
