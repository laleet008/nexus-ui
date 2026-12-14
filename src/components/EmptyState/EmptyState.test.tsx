import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders a heading, description, extra content and actions', () => {
    render(
      <EmptyState
        title="No projects yet"
        description="Projects group your tasks and files."
        icon={<svg data-testid="icon" />}
        actions={<button type="button">Create project</button>}
      >
        <p>Or import from another tool.</p>
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'No projects yet' })).toBeInTheDocument();
    expect(screen.getByText('Projects group your tasks and files.')).toBeInTheDocument();
    expect(screen.getByText('Or import from another tool.')).toBeInTheDocument();
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button', { name: 'Create project' })).toBeInTheDocument();
  });

  it('uses the given heading level, size and variant', () => {
    const { container } = render(
      <EmptyState title="No results" headingLevel={4} size="sm" variant="dashed" />,
    );
    expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent('No results');
    expect(container.firstElementChild).toHaveAttribute('data-size', 'sm');
    expect(container.firstElementChild).toHaveAttribute('data-variant', 'dashed');
    expect(container.querySelector('p')).toBeNull();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <EmptyState title="Inbox zero" description="Nothing needs your attention." />,
    );
    await expectNoA11yViolations(container);
  });
});
