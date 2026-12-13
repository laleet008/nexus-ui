import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { MapPinIcon, SearchIcon } from '../../icons';
import type { ListboxOption } from '../../primitives/listbox';
import { FormField } from '../FormField';
import { Combobox } from './Combobox';

const countries: ListboxOption[] = [
  'Argentina',
  'Australia',
  'Austria',
  'Belgium',
  'Brazil',
  'Canada',
  'Chile',
  'China',
  'Colombia',
  'Côte d’Ivoire',
  'Denmark',
  'Egypt',
  'Finland',
  'France',
  'Germany',
  'Ghana',
  'Greece',
  'India',
  'Indonesia',
  'Ireland',
  'Italy',
  'Japan',
  'Kenya',
  'Mexico',
  'Morocco',
  'Netherlands',
  'New Zealand',
  'Nigeria',
  'Norway',
  'Peru',
  'Poland',
  'Portugal',
  'South Africa',
  'Spain',
  'Sweden',
  'Switzerland',
  'Türkiye',
  'United Kingdom',
  'United States',
  'Vietnam',
].map((name) => ({ value: name.toLowerCase().replace(/\W+/g, '-'), label: name }));

const airports: ListboxOption[] = [
  {
    value: 'LHR',
    label: 'London Heathrow',
    description: 'LHR · United Kingdom',
    keywords: ['LHR'],
  },
  {
    value: 'CDG',
    label: 'Paris Charles de Gaulle',
    description: 'CDG · France',
    keywords: ['CDG'],
  },
  {
    value: 'AMS',
    label: 'Amsterdam Schiphol',
    description: 'AMS · Netherlands',
    keywords: ['AMS'],
  },
  { value: 'FRA', label: 'Frankfurt', description: 'FRA · Germany', keywords: ['FRA'] },
  { value: 'JFK', label: 'New York JFK', description: 'JFK · United States', keywords: ['JFK'] },
  { value: 'HND', label: 'Tokyo Haneda', description: 'HND · Japan', keywords: ['HND'] },
];

const meta = {
  title: 'Selection and dates/Combobox',
  component: Combobox,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A text input that filters a list of suggestions as people type. Works with local options, server results and free text.',
          whenToUse: [
            'Choosing from a long list (countries, people, products) where typing is faster than scrolling.',
            'Search fields that suggest known values but may accept new ones (`allowCustomValue`).',
          ],
          whenNotToUse: [
            'Short lists: a Select is simpler.',
            'Choosing several values: use MultiSelect.',
          ],
          keyboard: [
            ['Typing', 'Filter the list and highlight the first match'],
            ['↓ / ↑', 'Open the list, or move through matches'],
            ['Alt + ↓', 'Open the list without moving the highlight'],
            ['Page Up / Page Down', 'Move 10 options'],
            ['Enter', 'Select the highlighted option (or keep the typed text if allowed)'],
            ['Alt + ↑', 'Select the highlighted option and close'],
            ['Escape', 'Close and restore the text; press again to clear'],
            ['Home / End', 'Move the text cursor (the input keeps normal editing keys)'],
          ],
          accessibility: [
            'Implements the WAI-ARIA combobox with `aria-autocomplete="list"`; focus stays in the input while `aria-activedescendant` tracks the highlighted option.',
            'The number of results is announced politely after typing pauses.',
            'The clear and toggle buttons are pointer conveniences (`tabindex="-1"`); Escape and arrow keys do the same from the keyboard.',
            'Matching text is shown in bold with an underline, not colour alone.',
          ],
        }),
      },
    },
  },
  args: { options: countries, 'aria-label': 'Country' },
  decorators: [
    (Story) => <div style={{ maxInlineSize: '22rem', minBlockSize: '20rem' }}>{Story()}</div>,
  ],
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <FormField label="Country" description="Start typing to filter the list.">
      <Combobox {...args} aria-label={undefined} placeholder="Search countries" />
    </FormField>
  ),
};

export const WithDescriptionsAndKeywords: Story = {
  args: {
    'aria-label': 'Departure airport',
    options: airports,
    startAdornment: <MapPinIcon />,
    placeholder: 'City or airport code',
  },
};

export const FreeText: Story = {
  args: {
    'aria-label': 'Job title',
    allowCustomValue: true,
    options: ['Designer', 'Engineer', 'Product manager', 'Researcher', 'Writer'].map((label) => ({
      value: label,
      label,
    })),
    placeholder: 'Pick or type a title',
  },
};

export const AsyncSearch: Story = {
  render: function AsyncSearchStory() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<ListboxOption[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      if (query.trim() === '') {
        setResults([]);
        return undefined;
      }
      setLoading(true);
      const timer = window.setTimeout(() => {
        setResults(
          countries.filter((country) => country.label.toLowerCase().includes(query.toLowerCase())),
        );
        setLoading(false);
      }, 600);
      return () => {
        window.clearTimeout(timer);
      };
    }, [query]);

    return (
      <FormField label="Country (server search)" description="Results arrive after a short delay.">
        <Combobox
          options={results}
          filter={null}
          loading={loading}
          onInputValueChange={setQuery}
          startAdornment={<SearchIcon />}
          emptyMessage={query ? 'No countries found' : 'Type to search'}
        />
      </FormField>
    );
  },
};

export const Invalid: Story = {
  render: (args) => (
    <FormField label="Country" error="Choose a country from the list." required>
      <Combobox {...args} aria-label={undefined} />
    </FormField>
  ),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'france' } };
