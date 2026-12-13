import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { FilterIcon } from '../../icons';
import { Button } from '../Button';
import { Checkbox, CheckboxGroup } from '../Checkbox';
import { FormField } from '../FormField';
import { Slider } from '../Slider';
import { VStack } from '../Stack';
import { Switch } from '../Switch';
import { Drawer } from './Drawer';

const meta = {
  title: 'Overlays/Drawer',
  component: Drawer,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A modal panel that slides in from the side or bottom for supporting tasks such as filters, record details or quick settings.',
          whenToUse: [
            'Tasks that relate to the page and benefit from keeping it visible behind (filters, details).',
            'Mobile sheets for secondary actions (placement `bottom`).',
          ],
          whenNotToUse: [
            'Primary navigation that should stay open: use Sidebar.',
            'Short confirmations: use Modal or AlertDialog.',
          ],
          keyboard: [
            ['Tab / Shift + Tab', 'Move through the drawer; focus stays inside'],
            ['Escape', 'Close and return focus to the trigger'],
          ],
          accessibility: [
            'Same semantics as Modal: `role="dialog"`, `aria-modal="true"`, labelled by the title.',
            '`start` and `end` follow the reading direction, so the drawer and its animation mirror in RTL.',
            'Motion is removed when reduced motion is requested.',
          ],
        }),
      },
    },
  },
  args: { title: 'Filters', trigger: <Button startIcon={<FilterIcon />}>Filters</Button> },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Filters: Story = {
  render: function FiltersStory(args) {
    const [open, setOpen] = useState(false);
    return (
      <Drawer
        {...args}
        open={open}
        onOpenChange={setOpen}
        description="Results update when you apply."
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Clear all</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              Apply filters
            </Button>
          </>
        }
      >
        <VStack gap="6">
          <CheckboxGroup label="Category" defaultValue={['tents']}>
            <Checkbox value="tents">Tents</Checkbox>
            <Checkbox value="bags">Sleeping bags</Checkbox>
            <Checkbox value="stoves">Stoves</Checkbox>
          </CheckboxGroup>
          <FormField label="Maximum price">
            <Slider
              defaultValue={250}
              max={500}
              step={10}
              showValue
              formatValue={(value: number) => `$${String(value)}`}
            />
          </FormField>
          <Switch defaultChecked>In stock only</Switch>
        </VStack>
      </Drawer>
    );
  },
};

export const Start: Story = {
  args: {
    placement: 'start',
    size: 'sm',
    children: 'Drawers at the start edge suit navigation-like content.',
  },
};

export const BottomSheet: Story = {
  args: {
    placement: 'bottom',
    title: 'Share',
    trigger: <Button>Share</Button>,
    children: (
      <VStack gap="2">
        <Button fullWidth>Copy link</Button>
        <Button fullWidth>Email</Button>
        <Button fullWidth>Download PDF</Button>
      </VStack>
    ),
  },
};

export const Large: Story = {
  args: {
    size: 'lg',
    title: 'Order #4821',
    trigger: <Button>View order</Button>,
    children: 'Order details go here.',
  },
};
