import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { CopyIcon, EditIcon, FileIcon, FolderIcon, TrashIcon } from '../../icons';
import { Box } from '../Box';
import {
  MenuCheckboxItem,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from '../Menu';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from './ContextMenu';

const meta = {
  title: 'Overlays/ContextMenu',
  component: ContextMenu,
  subcomponents: { ContextMenuTrigger, ContextMenuContent },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A Menu that opens at the pointer on right-click, or below the focused element with Shift+F10 or the Menu key. Fill it with the same item parts as Menu.',
          whenToUse: [
            'Shortcuts to actions on an object people already point at, such as files on a canvas or rows in a list.',
          ],
          whenNotToUse: [
            'As the only way to reach an action: right-click is hard to discover and missing on most touch screens. Offer the same actions in a visible Menu or toolbar too.',
          ],
          keyboard: [
            ['Shift + F10 / Menu key', 'Open below the focused element and focus the first item'],
            ['↓ / ↑ / Home / End', 'Move between items'],
            ['Enter / Space', 'Run the item'],
            ['→ / ←', 'Open or close a submenu (mirrored in RTL)'],
            ['Escape', 'Close and return focus to the element that was focused'],
          ],
          accessibility: [
            'The menu has no visible trigger, so `ContextMenuContent` requires an `aria-label`.',
            'The trigger area should contain focusable content so the keyboard shortcut has somewhere to start.',
            'Set `disabled` to let the browser’s own context menu appear, for example over editable text.',
          ],
        }),
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

const files = ['brief.pdf', 'budget.xlsx', 'moodboard.png'];

function FileListExample() {
  const [last, setLast] = useState('none');
  const [showHidden, setShowHidden] = useState(false);
  return (
    <VStack gap="3" align="stretch" style={{ maxInlineSize: '24rem' }}>
      <ContextMenu>
        <ContextMenuTrigger>
          <Box padding="3" border radius="md">
            <VStack
              gap="1"
              align="stretch"
              as="ul"
              style={{ listStyle: 'none', margin: 0, padding: 0 }}
            >
              {files.map((file) => (
                <li key={file}>
                  <button
                    type="button"
                    style={{ all: 'unset', cursor: 'default', display: 'flex', gap: '0.5rem' }}
                  >
                    <FileIcon aria-hidden="true" /> {file}
                  </button>
                </li>
              ))}
            </VStack>
          </Box>
        </ContextMenuTrigger>
        <ContextMenuContent aria-label="File actions">
          <MenuItem icon={<EditIcon />} shortcut={['F2']} onSelect={() => setLast('Rename')}>
            Rename
          </MenuItem>
          <MenuItem icon={<CopyIcon />} onSelect={() => setLast('Duplicate')}>
            Duplicate
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger icon={<FolderIcon />}>Move to</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem onSelect={() => setLast('Move to Projects')}>Projects</MenuItem>
              <MenuItem onSelect={() => setLast('Move to Archive')}>Archive</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuCheckboxItem checked={showHidden} onCheckedChange={setShowHidden}>
            Show hidden files
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuItem icon={<TrashIcon />} destructive onSelect={() => setLast('Delete')}>
            Delete
          </MenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <Text size="sm" tone="muted">
        Right-click a file, or focus one and press Shift+F10. Last action: {last}.
      </Text>
    </VStack>
  );
}

export const Default: Story = {
  render: () => <FileListExample />,
};

export const Disabled: Story = {
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger disabled>
        <Box padding="4" border radius="md">
          <Text>The browser’s own menu appears here.</Text>
        </Box>
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Unused">
        <MenuItem>Never shown</MenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
};
