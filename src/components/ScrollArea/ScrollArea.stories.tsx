import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Box } from '../Box';
import { ScrollArea } from './ScrollArea';

const releases = Array.from(
  { length: 30 },
  (_, index) => `v2.${String(30 - index)}.0 — maintenance release`,
);

const meta = {
  title: 'Layout/ScrollArea',
  component: ScrollArea,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A scrollable region with thin themed scrollbars and edge shadows that show when more content is hidden.',
          whenToUse: [
            'Bounded panels inside a page: activity feeds, long menus, code output, wide tables.',
            'Horizontal carousels of cards on small screens.',
          ],
          whenNotToUse: [
            'Main page content: let the page scroll naturally.',
            'Very long lists: virtualise them (see DataGrid).',
          ],
          keyboard: [
            ['Tab', 'Focuses the region when its content overflows'],
            ['Arrow keys', 'Scroll the focused region'],
            ['Page Up / Page Down', 'Scroll by a page'],
            ['Home / End', 'Jump to the start or end'],
          ],
          accessibility: [
            'The viewport is a named `region` so screen-reader users know what scrolls.',
            'It joins the tab order only when it overflows, so keyboard users can scroll it (WCAG 2.1.1) without extra tab stops otherwise.',
            'Shadows are decorative and hidden in forced-colours mode; native scrollbars remain.',
          ],
        }),
      },
    },
  },
  args: { label: 'Release notes', maxHeight: '14rem', children: null },
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {
  render: (args) => (
    <Box border radius="lg" style={{ maxInlineSize: '22rem' }}>
      <ScrollArea {...args}>
        <ul style={{ margin: 0, padding: 'var(--nx-space-3) var(--nx-space-5)' }}>
          {releases.map((release) => (
            <li key={release} style={{ paddingBlock: 'var(--nx-space-1)' }}>
              {release}
            </li>
          ))}
        </ul>
      </ScrollArea>
    </Box>
  ),
};

export const Horizontal: Story = {
  args: { orientation: 'horizontal', label: 'Featured projects', maxHeight: undefined },
  render: (args) => (
    <Box border radius="lg" style={{ maxInlineSize: '28rem' }}>
      <ScrollArea {...args}>
        <div style={{ display: 'flex', gap: 'var(--nx-space-3)', padding: 'var(--nx-space-3)' }}>
          {Array.from({ length: 10 }, (_, index) => (
            <Box
              key={index}
              padding="6"
              background="accent"
              radius="md"
              style={{ inlineSize: '9rem', flex: 'none' }}
            >
              Project {index + 1}
            </Box>
          ))}
        </div>
      </ScrollArea>
    </Box>
  ),
};

export const NoShadows: Story = { ...Vertical, args: { shadows: false } };

export const NativeScrollbar: Story = { ...Vertical, args: { scrollbar: 'auto' } };

export const NotOverflowing: Story = {
  args: { maxHeight: '20rem' },
  render: (args) => (
    <ScrollArea {...args}>
      <p>Short content does not create a tab stop.</p>
    </ScrollArea>
  ),
};
