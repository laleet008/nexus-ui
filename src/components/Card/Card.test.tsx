import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AnchorHTMLAttributes } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Button } from '../Button';
import { Card, CardBody, CardFooter, CardHeader, CardMedia, CardTitle } from './Card';

function RouterLink({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...props} data-router="">
      {children}
    </a>
  );
}

describe('Card', () => {
  it('renders an article with variant, padding and orientation', () => {
    render(
      <Card variant="elevated" padding="lg" orientation="horizontal" selected aria-label="Plan">
        <CardBody>Body</CardBody>
      </Card>,
    );
    const card = screen.getByRole('article', { name: 'Plan' });
    expect(card).toHaveAttribute('data-variant', 'elevated');
    expect(card).toHaveAttribute('data-padding', 'lg');
    expect(card).toHaveAttribute('data-orientation', 'horizontal');
    expect(card).toHaveAttribute('data-selected');
  });

  it('can render as another element', () => {
    render(
      <Card as="section" aria-label="Usage">
        <CardBody>Body</CardBody>
      </Card>,
    );
    expect(screen.getByRole('region', { name: 'Usage' })).toHaveAttribute(
      'data-variant',
      'outlined',
    );
  });

  it('builds a header with heading level, description, media and action', () => {
    render(
      <Card>
        <CardHeader
          title="Quarterly report"
          headingLevel={2}
          description="Updated today"
          media={<span data-testid="media" />}
          action={<Button size="sm">Share</Button>}
        />
      </Card>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Quarterly report' })).toBeInTheDocument();
    expect(screen.getByText('Updated today')).toBeInTheDocument();
    expect(screen.getByTestId('media')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Share' })).toBeInTheDocument();
  });

  it('makes the title a link, with a custom link component and click handler', async () => {
    const user = userEvent.setup();
    const onLinkClick = vi.fn((event: { preventDefault: () => void }) => {
      event.preventDefault();
    });
    render(
      <Card>
        <CardHeader>
          <CardTitle level={4} href="/trips/lisbon" linkAs={RouterLink} onLinkClick={onLinkClick}>
            Lisbon weekend
          </CardTitle>
        </CardHeader>
        <CardFooter justify="between" divided>
          <Button size="sm">Save</Button>
        </CardFooter>
      </Card>,
    );
    const link = screen.getByRole('link', { name: 'Lisbon weekend' });
    expect(link).toHaveAttribute('href', '/trips/lisbon');
    expect(link).toHaveAttribute('data-router');
    expect(link.closest('h4')).toBeInTheDocument();
    await user.click(link);
    expect(onLinkClick).toHaveBeenCalledTimes(1);
    const footer = screen.getByRole('button', { name: 'Save' }).parentElement;
    expect(footer).toHaveAttribute('data-justify', 'between');
    expect(footer).toHaveAttribute('data-divided');
  });

  it('wraps media in an aspect ratio when asked', () => {
    const { container } = render(
      <Card>
        <CardMedia ratio={2}>
          <img src="/a.png" alt="" />
        </CardMedia>
        <CardMedia>
          <img src="/b.png" alt="" />
        </CardMedia>
      </Card>,
    );
    const [first, second] = Array.from(container.querySelectorAll('img'));
    expect(first?.parentElement?.getAttribute('style')).toContain('--nx-aspect-ratio: 2');
    expect(second?.parentElement?.getAttribute('style')).toBeNull();
  });

  it('shows a busy skeleton while loading', () => {
    render(
      <Card loading loadingLabel="Loading trip" aria-label="Trip">
        <CardBody>Real content</CardBody>
      </Card>,
    );
    const card = screen.getByRole('article', { name: 'Trip' });
    expect(card).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Loading trip')).toBeInTheDocument();
    expect(screen.queryByText('Real content')).not.toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Card>
        <CardMedia ratio={16 / 9}>
          <img src="/a.png" alt="" />
        </CardMedia>
        <CardHeader title={<a href="/x">Linked</a>} description="Description" />
        <CardBody>
          <p>Body text</p>
        </CardBody>
        <CardFooter justify="end">
          <Button>Action</Button>
        </CardFooter>
      </Card>,
    );
    await expectNoA11yViolations(container);
  });
});
