import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { CloseIcon } from '../../icons';
import { VisuallyHidden } from './VisuallyHidden';

const meta = {
  title: 'Utilities/VisuallyHidden',
  component: VisuallyHidden,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Hides content from sight while keeping it available to screen readers and other assistive technology.',
          whenToUse: [
            'Give icon-only controls an accessible name.',
            'Add context that sighted users infer from layout, such as "(opens in new tab)".',
            'Build skip links with the `focusable` prop.',
          ],
          whenNotToUse: [
            'Hiding content from everyone: use `hidden` or conditional rendering.',
            'Naming a control that already has a visible label: duplicate names are noisy.',
          ],
          accessibility: [
            'Uses a clip-path technique that screen readers announce; `display: none` would remove it from the accessibility tree.',
            'With `focusable`, the content becomes visible when it receives keyboard focus (WCAG 2.4.7).',
          ],
        }),
      },
    },
  },
  args: { children: 'Only screen readers announce this' },
} satisfies Meta<typeof VisuallyHidden>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <p>
      There is hidden text after this sentence. <VisuallyHidden {...args} />
    </p>
  ),
};

export const IconButtonLabel: Story = {
  render: () => (
    <button type="button">
      <CloseIcon />
      <VisuallyHidden>Close</VisuallyHidden>
    </button>
  ),
};

export const SkipLink: Story = {
  render: () => (
    <div>
      <p>Press Tab to reveal the skip link.</p>
      <VisuallyHidden as="a" href="#content" focusable>
        Skip to main content
      </VisuallyHidden>
      <main id="content">Main content</main>
    </div>
  ),
};
