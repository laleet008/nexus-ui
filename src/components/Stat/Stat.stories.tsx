import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { ChartIcon, CreditCardIcon, UsersIcon, WarningIcon } from '../../icons';
import { HStack } from '../Stack';
import { Sparkline } from './Sparkline';
import { Stat, StatGroup } from './Stat';

const meta = {
  title: 'Data display/Stat',
  component: Stat,
  subcomponents: { StatGroup, Sparkline },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A headline number with its label, change against a named period and an optional 12-point trend. Numbers are formatted with `Intl.NumberFormat` (compact by default: 1,284 → 1.3K). Put several in a `StatGroup` for a KPI row.',
          whenToUse: [
            'Dashboard KPIs: revenue, active users, error rate.',
            'A single current value where a chart would be overkill.',
          ],
          whenNotToUse: [
            'Comparing many values against each other: use a chart or Table.',
            'A ratio against a limit: use Progress as a meter.',
          ],
          accessibility: [
            'Each stat is a description list: the label is the term and the value, change and trend are its descriptions.',
            'The change is read in words (“Up 12.4% vs last month”) and shown with an arrow, so colour is not the only cue. Set `increaseIsGood={false}` for metrics where a rise is bad (errors, churn): the colour follows the meaning, not the direction.',
            'The sparkline is hidden from assistive technology; a text summary (start, end, low and high) is read instead. Change its wording with `labels.trend`.',
            'Pass `locale` so numbers match the page language.',
          ],
        }),
      },
    },
  },
  args: {
    label: 'Monthly revenue',
    value: 48_250,
    delta: 0.124,
    deltaLabel: 'vs last month',
    locale: 'en-GB',
    format: { style: 'currency', currency: 'EUR', notation: 'compact', maximumFractionDigits: 1 },
  },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithTrend: Story = {
  args: {
    variant: 'card',
    trend: [31, 33, 32, 36, 35, 38, 40, 39, 42, 44, 46, 48.25],
    format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 },
  },
};

export const Sentiment: Story = {
  render: () => (
    <StatGroup aria-label="Sentiment examples">
      <Stat label="Sign-ups" value={1284} delta={0.08} deltaLabel="vs last week" locale="en-GB" />
      <Stat
        label="Error rate"
        value="0.42%"
        delta={0.15}
        increaseIsGood={false}
        deltaLabel="vs last week"
        locale="en-GB"
      />
      <Stat
        label="Churn"
        value="1.9%"
        delta={-0.1}
        increaseIsGood={false}
        deltaLabel="vs last week"
        locale="en-GB"
      />
      <Stat label="NPS" value={52} delta={0} deltaLabel="vs last week" locale="en-GB" />
    </StatGroup>
  ),
};

export const KpiRow: Story = {
  render: () => (
    <StatGroup aria-label="Key metrics" divided>
      <Stat
        icon={<UsersIcon />}
        label="Active users"
        value={12_940}
        delta={0.032}
        deltaLabel="vs last month"
        trend={[10.1, 10.4, 10.2, 10.9, 11.3, 11.1, 11.8, 12.0, 12.2, 12.5, 12.7, 12.94].map(
          (value) => value * 1000,
        )}
        locale="en-GB"
      />
      <Stat
        icon={<CreditCardIcon />}
        label="Revenue"
        value={48_250}
        format={{ style: 'currency', currency: 'EUR', notation: 'compact' }}
        delta={0.124}
        deltaLabel="vs last month"
        locale="en-GB"
      />
      <Stat
        icon={<WarningIcon />}
        label="Failed payments"
        value={37}
        delta={-0.18}
        increaseIsGood={false}
        deltaLabel="vs last month"
        locale="en-GB"
      />
      <Stat
        icon={<ChartIcon />}
        label="Conversion"
        value={0.0342}
        format={{ style: 'percent', maximumFractionDigits: 2 }}
        helpText="Visitors who started a trial"
        locale="en-GB"
      />
    </StatGroup>
  ),
};

export const Sizes: Story = {
  render: () => (
    <HStack gap="8" align="end" wrap>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Stat key={size} size={size} label={`size="${size}"`} value={1284} locale="en-GB" />
      ))}
    </HStack>
  ),
};

export const Loading: Story = {
  args: { loading: true, variant: 'card', labels: { loading: 'Loading revenue' } },
};

export const SparklineOnly: Story = {
  render: () => (
    <div style={{ inlineSize: '10rem' }}>
      <Sparkline data={[4, 6, 5, 8, 7, 9, 12, 10, 13, 15, 14, 17]} area />
    </div>
  ),
};
