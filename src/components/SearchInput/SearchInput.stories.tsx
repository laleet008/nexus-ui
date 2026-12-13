import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { SearchInput } from './SearchInput';

const COUNTRIES = [
  'Argentina',
  'Australia',
  'Austria',
  'Belgium',
  'Brazil',
  'Canada',
  'Chile',
  'Denmark',
  'Egypt',
  'Finland',
  'France',
  'Germany',
  'Ghana',
  'India',
  'Japan',
  'Kenya',
  'Mexico',
  'Norway',
  'Peru',
  'Portugal',
  'Spain',
  'Sweden',
];

const meta = {
  title: 'Inputs/SearchInput',
  component: SearchInput,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A search field with a clear button, Escape to clear, optional debounced search-as-you-type and a global focus shortcut.',
          whenToUse: ['Filtering lists and tables, or searching a site or app section.'],
          whenNotToUse: [
            'Choosing a value from suggestions: use Combobox.',
            'Global navigation by command: use CommandPalette.',
          ],
          keyboard: [
            ['Enter', 'Runs the search'],
            ['Escape', 'Clears the field (when not empty)'],
            ['/ (configurable)', 'Focuses the field from anywhere, unless typing in another field'],
          ],
          accessibility: [
            'Uses `type="search"`, exposed as a `searchbox`; wrap it in a `<search>` landmark or a form with `role="search"`.',
            'The shortcut is announced through `aria-keyshortcuts` and never fires while typing in other fields or with modifier keys.',
            'The clear button has an accessible name and focus returns to the field after clearing.',
            'Announce result counts separately in a live region near the results.',
          ],
        }),
      },
    },
  },
  args: { 'aria-label': 'Search projects', placeholder: 'Search projects' },
  decorators: [(Story) => <div style={{ maxInlineSize: '24rem' }}>{Story()}</div>],
} satisfies Meta<typeof SearchInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithShortcut: Story = { args: { shortcut: '/' } };

export const Loading: Story = { args: { loading: true, defaultValue: 'design tokens' } };

export const Disabled: Story = { args: { disabled: true } };

export const LiveFiltering: Story = {
  render: function LiveFilteringStory() {
    const [query, setQuery] = useState('');
    const results = useMemo(
      () => COUNTRIES.filter((country) => country.toLowerCase().includes(query.toLowerCase())),
      [query],
    );
    return (
      <search style={{ display: 'grid', gap: 'var(--nx-space-3)' }}>
        <SearchInput
          aria-label="Filter countries"
          placeholder="Filter countries"
          debounce={150}
          onSearch={setQuery}
        />
        <p role="status" style={{ margin: 0 }}>
          {results.length} {results.length === 1 ? 'country' : 'countries'}
        </p>
        <ul style={{ margin: 0 }}>
          {results.map((country) => (
            <li key={country}>{country}</li>
          ))}
        </ul>
      </search>
    );
  },
};
