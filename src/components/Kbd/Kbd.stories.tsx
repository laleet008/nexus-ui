import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Kbd } from './Kbd';

const meta = {
  title: 'Utilities/Kbd',
  component: Kbd,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Shows a key or keyboard shortcut. Pass `keys` for combinations; named keys render as familiar symbols.',
          whenToUse: [
            'Documenting shortcuts in menus, tooltips and help text.',
            'Hinting at a shortcut next to a search field or command palette trigger.',
          ],
          whenNotToUse: ['Displaying code or file names: use a code element instead.'],
          accessibility: [
            'Uses the semantic `<kbd>` element; combinations nest `<kbd>` inside `<kbd>` per the HTML spec.',
            'Symbol keys are wrapped in `<abbr title>` so their full name is available.',
            'The visual separator is hidden from screen readers to avoid "plus" noise.',
          ],
        }),
      },
    },
  },
  args: { keys: ['mod', 'k'] },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Shortcut: Story = {};

export const SingleKey: Story = { args: { keys: undefined, children: 'Esc' } };

export const Small: Story = { args: { keys: ['shift', 'enter'], size: 'sm' } };

export const NamedKeys: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--nx-space-2)', flexWrap: 'wrap' }}>
      {[
        'mod',
        'ctrl',
        'alt',
        'shift',
        'enter',
        'esc',
        'tab',
        'space',
        'backspace',
        'up',
        'down',
        'left',
        'right',
      ].map((key) => (
        <Kbd key={key} keys={[key]} />
      ))}
    </div>
  ),
};

export const InText: Story = {
  render: () => (
    <p>
      Press <Kbd keys={['mod', 'shift', 'p']} /> to open the command palette, or{' '}
      <Kbd keys={['esc']} /> to close it.
    </p>
  ),
};
