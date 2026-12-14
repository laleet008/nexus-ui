import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Tag, TagGroup } from './Tag';

function Filters({ initial = ['Design', 'Research', 'Ops'] }: { initial?: string[] }) {
  const [tags, setTags] = useState(initial);
  return (
    <>
      <button type="button">Before</button>
      <TagGroup aria-label="Active filters" emptyText="No filters">
        {tags.map((tag) => (
          <Tag
            key={tag}
            onRemove={() => {
              setTags((current) => current.filter((item) => item !== tag));
            }}
          >
            {tag}
          </Tag>
        ))}
      </TagGroup>
    </>
  );
}

describe('Tag', () => {
  it('renders a static tag with tone, variant, size and icon', () => {
    render(
      <Tag tone="info" variant="outline" size="lg" icon={<svg data-testid="icon" />}>
        Docs
      </Tag>,
    );
    const tag = screen.getByText('Docs').parentElement;
    expect(tag).toHaveAttribute('data-tone', 'info');
    expect(tag).toHaveAttribute('data-variant', 'outline');
    expect(tag).toHaveAttribute('data-size', 'lg');
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('names the remove button after the tag and removes on click, Backspace and Delete', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <Tag onRemove={onRemove} removeLabel="Delete">
        Design
      </Tag>,
    );
    const button = screen.getByRole('button', { name: 'Delete Design' });
    await user.click(button);
    await user.keyboard('{Backspace}');
    await user.keyboard('{Delete}');
    expect(onRemove).toHaveBeenCalledTimes(3);
  });

  it('toggles when selectable, uncontrolled and controlled', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const { rerender } = render(
      <Tag defaultSelected onSelectedChange={onSelectedChange}>
        Open
      </Tag>,
    );
    const toggle = screen.getByRole('button', { name: 'Open' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(onSelectedChange).toHaveBeenCalledWith(false);

    rerender(
      <Tag selected onSelectedChange={onSelectedChange}>
        Open
      </Tag>,
    );
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(onSelectedChange).toHaveBeenLastCalledWith(false);
  });

  it('removes a selectable tag with Backspace from its toggle', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <Tag selected={false} onSelectedChange={vi.fn()} onRemove={onRemove}>
        Closed
      </Tag>,
    );
    screen.getByRole('button', { name: 'Closed' }).focus();
    await user.keyboard('{Backspace}');
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Remove Closed' })).toBeInTheDocument();
  });

  it('does nothing while disabled', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onSelectedChange = vi.fn();
    render(
      <Tag disabled defaultSelected={false} onSelectedChange={onSelectedChange} onRemove={onRemove}>
        Locked
      </Tag>,
    );
    await user.click(screen.getByRole('button', { name: 'Locked' }));
    await user.click(screen.getByRole('button', { name: 'Remove Locked' }));
    expect(onRemove).not.toHaveBeenCalled();
    expect(onSelectedChange).not.toHaveBeenCalled();
    expect(screen.getByText('Locked').closest('[data-disabled]')).toBeInTheDocument();
  });
});

describe('TagGroup', () => {
  it('renders a named list of tags', () => {
    render(<Filters />);
    const list = screen.getByRole('list', { name: 'Active filters' });
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(list).not.toHaveAttribute('data-empty');
  });

  it('moves focus to the next tag, then the previous, then the list', async () => {
    const user = userEvent.setup();
    render(<Filters />);
    await user.click(screen.getByRole('button', { name: 'Remove Research' }));
    expect(screen.getByRole('button', { name: 'Remove Ops' })).toHaveFocus();
    await user.keyboard('{Backspace}');
    expect(screen.getByRole('button', { name: 'Remove Design' })).toHaveFocus();
    await user.keyboard('{Delete}');
    const list = screen.getByRole('list', { name: 'Active filters' });
    expect(list).toHaveFocus();
    expect(list).toHaveAttribute('data-empty');
    expect(screen.getByText('No filters')).toBeInTheDocument();
  });

  it('keeps focus where it is when the parent does not remove the tag', async () => {
    const user = userEvent.setup();
    render(
      <TagGroup aria-label="Fixed">
        <Tag onRemove={vi.fn()}>Stays</Tag>
        <Tag onRemove={vi.fn()}>Also stays</Tag>
      </TagGroup>,
    );
    const button = screen.getByRole('button', { name: 'Remove Stays' });
    await user.click(button);
    expect(button).toHaveFocus();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <Filters />
        <Tag defaultSelected onSelectedChange={vi.fn()} tone="success">
          Selected
        </Tag>
      </>,
    );
    await expectNoA11yViolations(container);
  });
});
