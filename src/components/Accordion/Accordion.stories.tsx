import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { CreditCardIcon, MapPinIcon } from '../../icons';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { FormField } from '../FormField';
import { Input } from '../Input';
import { HStack, VStack } from '../Stack';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  type AccordionProps,
} from './Accordion';

const meta = {
  title: 'Navigation/Accordion',
  component: Accordion,
  subcomponents: { AccordionItem, AccordionTrigger, AccordionContent },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Headings that each reveal a section, following the WAI-ARIA accordion pattern. One or many sections can be open; closed content stays searchable with the browser’s find-in-page.',
          whenToUse: [
            'Long pages of reference content, such as FAQs, where people look for one answer.',
            'Optional groups of settings that would crowd a form if always shown.',
          ],
          whenNotToUse: [
            'Content everyone needs to read: leave it visible.',
            'Switching between peer views: use Tabs.',
            'A single show/hide toggle for a small detail: a disclosure button is lighter.',
          ],
          keyboard: [
            ['Enter / Space', 'Open or close the focused section'],
            ['Tab', 'Move through headers and into open content'],
            ['↓ / ↑', 'Next or previous header, wrapping'],
            ['Home / End', 'First or last header'],
          ],
          accessibility: [
            'Each trigger is a button inside a real heading (`headingLevel`, default 3) with `aria-expanded` and `aria-controls`.',
            'Open content is a region labelled by its heading.',
            'When the open item cannot be closed (`collapsible={false}`) its button has `aria-disabled`, as the APG recommends.',
            'Closed content uses `hidden="until-found"`: find-in-page opens the section with the match.',
          ],
        }),
      },
    },
  },
  args: { children: null },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

const faqs = [
  {
    value: 'cancel',
    question: 'Can I cancel at any time?',
    answer:
      'Yes. Cancel from Billing in your workspace settings. You keep access until the end of the period you paid for.',
  },
  {
    value: 'seats',
    question: 'How are seats counted?',
    answer:
      'A seat is anyone who signed in during the billing month. Guests with view-only access are free.',
  },
  {
    value: 'export',
    question: 'Can I export my data?',
    answer:
      'Owners can export every project as CSV or JSON from Settings → Data. Exports include comments and history.',
  },
  {
    value: 'sso',
    question: 'Do you support single sign-on?',
    answer: 'SAML and OIDC single sign-on are available on the Business plan.',
  },
];

function Faq(props: Omit<AccordionProps, 'children'>) {
  return (
    <Accordion {...props}>
      {faqs.map((faq) => (
        <AccordionItem key={faq.value} value={faq.value}>
          <AccordionTrigger>{faq.question}</AccordionTrigger>
          <AccordionContent>{faq.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export const Bordered: Story = {
  render: () => <Faq defaultValue={['cancel']} />,
};

export const Separated: Story = {
  render: () => <Faq variant="separated" />,
};

export const Plain: Story = {
  render: () => <Faq variant="plain" />,
};

export const Multiple: Story = {
  render: () => <Faq multiple defaultValue={['cancel', 'export']} />,
};

export const AlwaysOneOpen: Story = {
  name: 'Always one open',
  render: () => <Faq collapsible={false} defaultValue={['seats']} />,
};

export const Sizes: Story = {
  render: () => (
    <VStack gap="6" align="stretch">
      <Faq size="sm" />
      <Faq size="lg" />
    </VStack>
  ),
};

export const WithIconsAndDetails: Story = {
  render: () => (
    <Accordion variant="separated" defaultValue={['address']}>
      <AccordionItem value="contact">
        <AccordionTrigger
          icon={<Avatar name="Ana Lima" size="xs" decorative />}
          description="Ana Lima, ana@example.com"
          meta={<Badge tone="success">Complete</Badge>}
        >
          Contact
        </AccordionTrigger>
        <AccordionContent>
          <FormField label="Full name">
            <Input defaultValue="Ana Lima" />
          </FormField>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="address">
        <AccordionTrigger
          icon={<MapPinIcon />}
          description="Needed for delivery"
          meta={
            <Badge tone="danger" dot>
              Incomplete
            </Badge>
          }
        >
          Delivery address
        </AccordionTrigger>
        <AccordionContent>
          <VStack gap="3" align="stretch">
            <FormField label="Street">
              <Input />
            </FormField>
            <FormField label="Postcode">
              <Input />
            </FormField>
          </VStack>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="payment" disabled>
        <AccordionTrigger icon={<CreditCardIcon />} description="Add an address first">
          Payment
        </AccordionTrigger>
        <AccordionContent>Card details</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

function ControlledExample() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <VStack gap="3" align="stretch">
      <HStack gap="2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setValue(faqs.map((faq) => faq.value))}
        >
          Expand all
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setValue([])}>
          Collapse all
        </Button>
      </HStack>
      <Faq multiple value={value} onValueChange={setValue} />
    </VStack>
  );
}

export const Controlled: Story = {
  render: () => <ControlledExample />,
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Accordion defaultValue={['a']}>
        <AccordionItem value="a">
          <AccordionTrigger>هل يمكنني الإلغاء في أي وقت؟</AccordionTrigger>
          <AccordionContent>نعم، من صفحة الفوترة في إعدادات مساحة العمل.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>كيف تُحسب المقاعد؟</AccordionTrigger>
          <AccordionContent>المقعد هو أي شخص سجّل الدخول خلال الشهر.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  ),
};
