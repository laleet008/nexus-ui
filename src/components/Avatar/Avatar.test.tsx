import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { Avatar, AvatarGroup } from './Avatar';
import { colorFromName, getInitials } from './avatarUtils';

describe('avatar utilities', () => {
  it('builds initials from the first and last word', () => {
    expect(getInitials('ada lovelace')).toBe('AL');
    expect(getInitials('  Grace  Brewster Murray Hopper ')).toBe('GH');
    expect(getInitials('Prince')).toBe('P');
    expect(getInitials('   ')).toBe('');
    expect(getInitials('Émile 🦊zola')).toBe('É🦊');
  });

  it('derives a stable colour from a name', () => {
    expect(colorFromName('Ada Lovelace')).toBe(colorFromName('Ada Lovelace'));
    const colours = new Set(
      ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Ken'].map(colorFromName),
    );
    expect(colours.size).toBeGreaterThan(1);
  });
});

describe('Avatar', () => {
  it('shows initials as a named image', () => {
    render(<Avatar name="Ada Lovelace" size="lg" shape="square" />);
    const avatar = screen.getByRole('img', { name: 'Ada Lovelace' });
    expect(avatar).toHaveTextContent('AL');
    expect(avatar).toHaveAttribute('data-size', 'lg');
    expect(avatar).toHaveAttribute('data-shape', 'square');
    expect(avatar).toHaveAttribute('data-state', 'fallback');
    expect(avatar).toHaveAttribute('data-color', colorFromName('Ada Lovelace'));
  });

  it('hides the image until it loads, and falls back when it fails', () => {
    const { container, rerender } = render(<Avatar name="Ada Lovelace" src="/ada.png" />);
    const avatar = screen.getByRole('img', { name: 'Ada Lovelace' });
    const image = container.querySelector('img');
    expect(image).toHaveAttribute('alt', '');
    expect(avatar).toHaveAttribute('data-state', 'loading');
    expect(avatar).toHaveTextContent('AL');

    if (!image) throw new Error('image missing');
    fireEvent.load(image);
    expect(avatar).toHaveAttribute('data-state', 'loaded');
    expect(avatar).not.toHaveTextContent('AL');

    rerender(<Avatar name="Ada Lovelace" src="/broken.png" />);
    expect(avatar).toHaveAttribute('data-state', 'loading');
    const broken = container.querySelector('img');
    if (!broken) throw new Error('image missing');
    fireEvent.error(broken);
    expect(container.querySelector('img')).not.toBeInTheDocument();
    expect(avatar).toHaveAttribute('data-state', 'fallback');
    expect(avatar).toHaveTextContent('AL');
  });

  it('uses a custom fallback, or an icon without a name', () => {
    const { rerender, container } = render(<Avatar name="Acme" fallback="🏢" />);
    expect(screen.getByRole('img', { name: 'Acme' })).toHaveTextContent('🏢');
    rerender(<Avatar />);
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute('data-color', 'neutral');
  });

  it('adds the status to the accessible name, with translatable words', () => {
    const { rerender } = render(<Avatar name="Ada" status="busy" />);
    expect(screen.getByRole('img', { name: 'Ada, Busy' })).toBeInTheDocument();
    rerender(<Avatar name="Ada" status="away" statusLabels={{ away: 'Abwesend' }} />);
    expect(screen.getByRole('img', { name: 'Ada, Abwesend' })).toBeInTheDocument();
  });

  it('can be decorative', () => {
    const { container } = render(<Avatar name="Ada" decorative />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <Avatar name="Ada Lovelace" status="online" />
        <Avatar name="Grace Hopper" src="/grace.png" />
      </>,
    );
    await expectNoA11yViolations(container);
  });
});

describe('AvatarGroup', () => {
  const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Linus T'];

  it('caps visible avatars and names the overflow', () => {
    render(
      <AvatarGroup aria-label="Attendees" max={3} size="sm" shape="square">
        {people.map((person) => (
          <Avatar key={person} name={person} />
        ))}
      </AvatarGroup>,
    );
    const group = screen.getByRole('group', { name: 'Attendees' });
    expect(group.children).toHaveLength(4);
    const more = screen.getByRole('img', { name: '2 more' });
    expect(more).toHaveTextContent('+2');
    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toHaveAttribute('data-size', 'sm');
    expect(screen.getByRole('img', { name: 'Ada Lovelace' })).toHaveAttribute(
      'data-shape',
      'square',
    );
  });

  it('counts from total and lets avatars override the group size', () => {
    render(
      <AvatarGroup aria-label="Team" total={40} moreLabel={(count) => `${String(count)} others`}>
        <Avatar name="Ada" size="xl" />
        <Avatar name="Grace" />
      </AvatarGroup>,
    );
    expect(screen.getByRole('img', { name: '38 others' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Ada' })).toHaveAttribute('data-size', 'xl');
    expect(screen.getByRole('img', { name: 'Grace' })).toHaveAttribute('data-size', 'md');
  });

  it('shows no counter when everyone fits', async () => {
    const { container } = render(
      <AvatarGroup aria-label="Pair" max={5}>
        <Avatar name="Ada" />
        <Avatar name="Grace" />
      </AvatarGroup>,
    );
    expect(screen.queryByRole('img', { name: /more/ })).not.toBeInTheDocument();
    await expectNoA11yViolations(container);
  });
});
