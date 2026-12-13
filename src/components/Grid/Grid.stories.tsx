import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { Box } from '../Box';
import { Grid, GridItem } from './Grid';

function Cell({ label }: { label: string }) {
  return (
    <Box padding="4" background="accent" radius="md">
      {label}
    </Box>
  );
}

const cells = Array.from({ length: 6 }, (_, index) => (
  <Cell key={index} label={`Cell ${String(index + 1)}`} />
));

const meta = {
  title: 'Layout/Grid',
  component: Grid,
  subcomponents: { GridItem },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'CSS grid with token gaps. Set a column count (optionally per breakpoint) or `minChildWidth` for fluid auto-fit columns. `GridItem` spans columns and rows.',
          whenToUse: [
            'Dashboards, card galleries and form layouts with aligned columns.',
            'Responsive layouts that change column count by breakpoint.',
          ],
          whenNotToUse: ['A single row or column of items: use Stack.', 'Tabular data: use Table.'],
          accessibility: [
            'Grid changes layout only; reading and focus order follow the DOM (WCAG 1.3.2).',
            'Fluid columns reflow to a single column at 320px wide without horizontal scrolling (WCAG 1.4.10).',
          ],
        }),
      },
    },
  },
  args: { columns: 3, gap: '4', children: cells },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FixedColumns: Story = {};

export const ResponsiveColumns: Story = {
  args: { columns: { base: 1, sm: 2, lg: 3 } },
};

export const Fluid: Story = {
  args: { minChildWidth: '12rem' },
  parameters: {
    docs: { description: { story: 'Resize the canvas: columns are added as space allows.' } },
  },
};

export const Spanning: Story = {
  render: () => (
    <Grid columns={4} gap="3">
      <GridItem colSpan="full">
        <Cell label="Full width header" />
      </GridItem>
      <GridItem colSpan={{ base: 'full', md: 3 }} rowSpan={2}>
        <Box padding="4" background="info" radius="md" style={{ blockSize: '100%' }}>
          Main (spans 3 columns and 2 rows from md)
        </Box>
      </GridItem>
      <GridItem colSpan={{ base: 'full', md: 1 }}>
        <Cell label="Side A" />
      </GridItem>
      <GridItem colSpan={{ base: 'full', md: 1 }}>
        <Cell label="Side B" />
      </GridItem>
    </Grid>
  ),
};
