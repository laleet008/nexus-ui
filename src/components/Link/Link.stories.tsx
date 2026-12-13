import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Link } from './Link';

const meta = {
  title: 'Utilities/Link',
  component: Link,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Navigates to a URL. Use `as` to render a router link; `external` adds safe `rel` values and tells users a new tab opens.',
          whenToUse: [
            'Moving to another page, section or resource.',
            'Inline references inside paragraphs (`default`) or calls to action outside prose (`standalone`).',
          ],
          whenNotToUse: [
            'Triggering an action on the current page (submitting, opening a dialog): use Button.',
          ],
          keyboard: [['Enter', 'Follows the link']],
          accessibility: [
            'Inline links are underlined so they are not identified by colour alone (WCAG 1.4.1).',
            'External links append visually hidden text, e.g. "(opens in a new tab)" (WCAG 3.2.5).',
            '`current` sets `aria-current="page"` for navigation lists.',
            'In forced-colours mode links use the system `LinkText` colour.',
          ],
        }),
      },
    },
  },
  args: { href: '#', children: 'Read the documentation' },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Subtle: Story = { args: { variant: 'subtle' } };

export const Standalone: Story = { args: { variant: 'standalone', children: 'View all invoices' } };

export const External: Story = {
  args: {
    href: 'https://www.w3.org/WAI/ARIA/apg/',
    external: true,
    children: 'ARIA Authoring Practices',
  },
};

export const Current: Story = { args: { current: true, children: 'Dashboard' } };

export const InProse: Story = {
  render: () => (
    <p style={{ maxInlineSize: '60ch' }}>
      Nexus UI follows the{' '}
      <Link href="https://www.w3.org/TR/WCAG22/" external>
        WCAG 2.2
      </Link>{' '}
      guidelines. See the <Link href="#">accessibility statement</Link> for details, or{' '}
      <Link href="#" variant="subtle">
        contact support
      </Link>
      .
    </p>
  ),
};
