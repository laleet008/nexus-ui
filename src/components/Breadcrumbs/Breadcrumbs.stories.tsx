import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { FolderIcon, HomeIcon } from '../../icons';
import { VStack } from '../Stack';
import { BreadcrumbItem, Breadcrumbs } from './Breadcrumbs';

const meta = {
  title: 'Navigation/Breadcrumbs',
  component: Breadcrumbs,
  subcomponents: { BreadcrumbItem },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Shows where the current page sits in the site hierarchy and links back up it. Long trails collapse their middle levels behind a button.',
          whenToUse: [
            'Pages nested two or more levels deep, such as a file inside folders or a product inside categories.',
          ],
          whenNotToUse: [
            'Flat sites or step-by-step flows: use Stepper for progress through steps.',
            'As the main navigation: pair it with Navbar or Sidebar.',
          ],
          keyboard: [
            ['Tab', 'Move between links and the “show more” button'],
            ['Enter', 'Follow a link, or reveal collapsed levels (focus moves to the first one)'],
          ],
          accessibility: [
            'A `nav` landmark named “Breadcrumb” (change with `aria-label`) containing an ordered list.',
            'The current page has `aria-current="page"`; without `href` it is plain text.',
            'Separators are hidden from assistive technology; chevrons flip in right-to-left layouts.',
            'The collapse button is named with the number of hidden levels.',
          ],
        }),
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof Breadcrumbs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Breadcrumbs>
      <BreadcrumbItem href="#home">Home</BreadcrumbItem>
      <BreadcrumbItem href="#settings">Settings</BreadcrumbItem>
      <BreadcrumbItem current>Notifications</BreadcrumbItem>
    </Breadcrumbs>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <Breadcrumbs>
      <BreadcrumbItem href="#home" icon={<HomeIcon />}>
        Home
      </BreadcrumbItem>
      <BreadcrumbItem href="#drive" icon={<FolderIcon />}>
        Shared drive
      </BreadcrumbItem>
      <BreadcrumbItem href="#marketing" icon={<FolderIcon />}>
        Marketing
      </BreadcrumbItem>
      <BreadcrumbItem current>Launch plan.docx</BreadcrumbItem>
    </Breadcrumbs>
  ),
};

const deepTrail = [
  'Home',
  'Workspaces',
  'Acme',
  'Projects',
  'Website redesign',
  'Design system',
  'Tokens',
];

export const Collapsed: Story = {
  render: () => (
    <Breadcrumbs maxItems={4}>
      {deepTrail.map((level, index) =>
        index === deepTrail.length - 1 ? (
          <BreadcrumbItem key={level} current>
            {level}
          </BreadcrumbItem>
        ) : (
          <BreadcrumbItem key={level} href={`#${level}`}>
            {level}
          </BreadcrumbItem>
        ),
      )}
    </Breadcrumbs>
  ),
};

export const SeparatorsAndSizes: Story = {
  render: () => (
    <VStack gap="4" align="start">
      <Breadcrumbs separator="/" size="sm">
        <BreadcrumbItem href="#docs">Docs</BreadcrumbItem>
        <BreadcrumbItem href="#guides">Guides</BreadcrumbItem>
        <BreadcrumbItem current>Theming</BreadcrumbItem>
      </Breadcrumbs>
      <Breadcrumbs separator="·">
        <BreadcrumbItem href="#shop">Shop</BreadcrumbItem>
        <BreadcrumbItem href="#outdoor">Outdoor</BreadcrumbItem>
        <BreadcrumbItem current>Tents</BreadcrumbItem>
      </Breadcrumbs>
    </VStack>
  ),
};

export const LongLabels: Story = {
  render: () => (
    <div style={{ maxInlineSize: '24rem' }}>
      <Breadcrumbs>
        <BreadcrumbItem href="#home">Home</BreadcrumbItem>
        <BreadcrumbItem href="#reports">Quarterly financial reports and forecasts</BreadcrumbItem>
        <BreadcrumbItem current>Revenue by region, fourth quarter 2026 (draft)</BreadcrumbItem>
      </Breadcrumbs>
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Breadcrumbs aria-label="مسار التنقل">
        <BreadcrumbItem href="#home">الرئيسية</BreadcrumbItem>
        <BreadcrumbItem href="#settings">الإعدادات</BreadcrumbItem>
        <BreadcrumbItem current>الإشعارات</BreadcrumbItem>
      </Breadcrumbs>
    </div>
  ),
};
