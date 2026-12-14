import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { MapPinIcon, MoreIcon, StarIcon } from '../../icons';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Grid } from '../Grid';
import { IconButton } from '../IconButton';
import { HStack } from '../Stack';
import { Text } from '../Typography';
import { Card, CardBody, CardFooter, CardHeader, CardMedia, CardTitle } from './Card';

function scene(hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="hsl(${String(hue)} 60% 70%)"/><circle cx="124" cy="24" r="12" fill="hsl(${String(hue + 40)} 90% 85%)"/><path d="M0 90 50 40l30 30 20-18 60 38z" fill="hsl(${String(hue)} 45% 40%)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const meta = {
  title: 'Data display/Card',
  component: Card,
  subcomponents: { CardHeader, CardTitle, CardMedia, CardBody, CardFooter },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A container for one subject. Compose `CardMedia`, `CardHeader` (or `CardTitle`), `CardBody` and `CardFooter`. Renders an `article` by default; use `as` for another element.',
          whenToUse: [
            'Browsable collections: trips, products, articles.',
            'Dashboard panels that group a heading with its content.',
          ],
          whenNotToUse: [
            'Dense, comparable records: use Table or List.',
            'Wrapping a whole page section just for a border: use Box.',
          ],
          keyboard: [
            ['Tab', 'Moves to the title link, then to any actions in the header or footer'],
          ],
          accessibility: [
            'Each card has a heading (`headingLevel`), so screen reader users can jump between cards.',
            'To make a card clickable, give `CardTitle` an `href`: one link named by the title is stretched over the card. Never wrap the whole card in a link, which would read every word as the link name.',
            'Header actions and footer controls are raised above the stretched link, so they stay separately clickable and focusable.',
            'A `selected` card is shown with a border; say so in text as well (for example a “Current plan” badge).',
            'While `loading`, the card is `aria-busy` and announces `loadingLabel`.',
          ],
        }),
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card {...args} style={{ maxInlineSize: '22rem' }}>
      <CardHeader title="Team workspace" description="12 members · Created March 2026" />
      <CardBody>
        <p>Shared projects, files and billing for the design team.</p>
      </CardBody>
      <CardFooter justify="end">
        <Button variant="secondary" size="sm">
          Manage
        </Button>
        <Button size="sm">Open</Button>
      </CardFooter>
    </Card>
  ),
};

export const Variants: Story = {
  render: () => (
    <Grid columns={{ base: 1, md: 3 }} gap="4">
      {(['outlined', 'elevated', 'filled'] as const).map((variant) => (
        <Card key={variant} variant={variant}>
          <CardHeader title={variant} description={`variant="${variant}"`} />
        </Card>
      ))}
    </Grid>
  ),
};

export const Padding: Story = {
  render: () => (
    <Grid columns={{ base: 1, md: 4 }} gap="4">
      {(['none', 'sm', 'md', 'lg'] as const).map((padding) => (
        <Card key={padding} padding={padding}>
          <CardBody>padding=&quot;{padding}&quot;</CardBody>
        </Card>
      ))}
    </Grid>
  ),
};

const trips = [
  { title: 'Lisbon long weekend', place: 'Portugal', price: '€640', rating: '4.8', hue: 200 },
  { title: 'Hiking the Dolomites', place: 'Italy', price: '€1,120', rating: '4.9', hue: 140 },
  { title: 'Kyoto in autumn', place: 'Japan', price: '€2,300', rating: '4.7', hue: 20 },
];

export const ClickableCards: Story = {
  render: () => (
    <Grid columns={{ base: 1, md: 3 }} gap="4">
      {trips.map((trip) => (
        <Card key={trip.title}>
          <CardMedia ratio={16 / 9}>
            <img src={scene(trip.hue)} alt="" />
          </CardMedia>
          <CardHeader
            action={
              <IconButton label={`More actions for ${trip.title}`} icon={<MoreIcon />} size="sm" />
            }
          >
            <CardTitle href="#trip">{trip.title}</CardTitle>
            <HStack gap="1" align="center">
              <MapPinIcon aria-hidden="true" />
              <Text size="sm" tone="muted">
                {trip.place}
              </Text>
            </HStack>
          </CardHeader>
          <CardFooter justify="between">
            <Text weight="semibold">{trip.price}</Text>
            <Badge icon={<StarIcon />} label={`Rated ${trip.rating} out of 5`}>
              {trip.rating}
            </Badge>
          </CardFooter>
        </Card>
      ))}
    </Grid>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <Card orientation="horizontal" style={{ maxInlineSize: '40rem' }}>
      <CardMedia>
        <img src={scene(260)} alt="" style={{ blockSize: '100%', objectFit: 'cover' }} />
      </CardMedia>
      <CardHeader title="Northern lights tour" description="Tromsø, Norway · 4 nights" />
      <CardBody>
        <p>Chase the aurora with a small group, with warm suits and hot drinks included.</p>
      </CardBody>
      <CardFooter justify="end" divided>
        <Button size="sm">Book</Button>
      </CardFooter>
    </Card>
  ),
};

export const WithHeaderMedia: Story = {
  render: () => (
    <Card style={{ maxInlineSize: '26rem' }}>
      <CardHeader
        media={<Avatar name="Margaret Hamilton" decorative />}
        title="Margaret Hamilton"
        description="Commented 2 hours ago"
        action={<IconButton label="Comment actions" icon={<MoreIcon />} size="sm" />}
      />
      <CardBody>
        <p>The retry logic looks good. Can we add a test for the timeout path?</p>
      </CardBody>
    </Card>
  ),
};

export const Selected: Story = {
  render: () => (
    <Grid columns={{ base: 1, md: 2 }} gap="4">
      <Card>
        <CardHeader title="Starter" description="€0 / month" />
      </Card>
      <Card selected>
        <CardHeader title="Team" description="€12 / user / month">
          <Badge tone="accent" style={{ alignSelf: 'start' }}>
            Current plan
          </Badge>
        </CardHeader>
      </Card>
    </Grid>
  ),
};

export const Loading: Story = {
  render: () => (
    <Card loading loadingLabel="Loading trip" style={{ maxInlineSize: '22rem' }}>
      <CardBody>Never shown while loading.</CardBody>
    </Card>
  ),
};
