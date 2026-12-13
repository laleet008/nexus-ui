import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { Pagination } from './Pagination';

const meta = {
  title: 'Navigation/Pagination',
  component: Pagination,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Moves between pages of results. Shows the pages around the current one with ellipses for gaps, and switches to “Page 3 of 10” in narrow containers.',
          whenToUse: [
            'Long lists or tables where people need to know where they are and jump to a page.',
            'Search results that should have shareable URLs per page (`getPageHref`).',
          ],
          whenNotToUse: [
            'Feeds read top to bottom: load more on demand instead.',
            'Fewer than two pages: hide pagination entirely.',
          ],
          keyboard: [
            ['Tab', 'Move between page controls'],
            ['Enter / Space', 'Go to the page'],
          ],
          accessibility: [
            'A `nav` landmark named “Pagination” (change it when a page has several).',
            'Page buttons are named “Page 4”; the current one has `aria-current="page"`.',
            'Previous/Next are disabled at the ends; when the pressed one becomes disabled, focus moves to the current page instead of being lost.',
            'Ellipses are hidden from assistive technology. Translate every label with `labels`.',
            'Changing page does not move focus to the results: announce the change or move focus there yourself if the page content updates in place.',
          ],
        }),
      },
    },
  },
  args: { totalPages: 12, defaultPage: 6 },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FirstAndLast: Story = {
  args: { totalPages: 40, defaultPage: 18, showFirstLast: true },
};

export const MoreSiblings: Story = {
  args: { totalPages: 50, defaultPage: 25, siblingCount: 2, boundaryCount: 2 },
};

export const Ghost: Story = {
  args: { variant: 'ghost' },
};

export const Sizes: Story = {
  render: () => (
    <VStack gap="4" align="start">
      <Pagination totalPages={8} defaultPage={3} size="sm" aria-label="Small pagination" />
      <Pagination totalPages={8} defaultPage={3} aria-label="Medium pagination" />
      <Pagination totalPages={8} defaultPage={3} size="lg" aria-label="Large pagination" />
    </VStack>
  ),
};

export const Compact: Story = {
  args: { layout: 'compact' },
};

export const NarrowContainer: Story = {
  render: () => (
    <div style={{ inlineSize: '20rem', resize: 'horizontal', overflow: 'auto', padding: '0.5rem' }}>
      <Text size="sm" tone="muted">
        Drag the corner: the page list appears when there is room.
      </Text>
      <Pagination totalPages={12} defaultPage={6} />
    </div>
  ),
};

export const AsLinks: Story = {
  args: { getPageHref: (page: number) => `?page=${String(page)}` },
};

export const Disabled: Story = {
  args: { disabled: true },
};

const results = Array.from({ length: 47 }, (_, index) => `Result ${String(index + 1)}`);

function ResultsExample() {
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const visible = results.slice((page - 1) * pageSize, page * pageSize);
  return (
    <VStack gap="4" align="start">
      <ol start={(page - 1) * pageSize + 1} style={{ margin: 0 }}>
        {visible.map((result) => (
          <li key={result}>{result}</li>
        ))}
      </ol>
      <Text size="sm" tone="muted" aria-live="polite">
        Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, results.length)} of{' '}
        {results.length}
      </Text>
      <Pagination
        totalPages={Math.ceil(results.length / pageSize)}
        page={page}
        onPageChange={setPage}
      />
    </VStack>
  );
}

export const WithResults: Story = {
  render: () => <ResultsExample />,
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Pagination
        totalPages={10}
        defaultPage={4}
        aria-label="ترقيم الصفحات"
        labels={{
          previous: 'الصفحة السابقة',
          next: 'الصفحة التالية',
          page: (page) => `الصفحة ${String(page)}`,
          summary: (page, total) => `الصفحة ${String(page)} من ${String(total)}`,
        }}
      />
    </div>
  ),
};
