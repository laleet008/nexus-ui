import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { AspectRatio } from '../AspectRatio';
import { Button } from '../Button';
import { Card, CardHeader, CardMedia } from '../Card';
import { Text } from '../Typography';
import { Carousel, CarouselSlide } from './Carousel';

function scene(hue: number, label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="hsl(${String(hue)} 55% 62%)"/><path d="M0 180 90 80l60 60 40-35 130 75z" fill="hsl(${String(hue)} 45% 36%)"/><text x="24" y="44" font-family="sans-serif" font-size="22" font-weight="600" fill="white">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const places = [
  { name: 'Lisbon', hue: 200, blurb: 'Tiled façades, trams and pastel de nata.' },
  { name: 'Dolomites', hue: 140, blurb: 'Hut-to-hut hiking under limestone towers.' },
  { name: 'Kyoto', hue: 20, blurb: 'Temples and maple leaves in late autumn.' },
  { name: 'Tromsø', hue: 260, blurb: 'Northern lights from a warm cabin.' },
  { name: 'Marrakesh', hue: 35, blurb: 'Souks, riads and the Atlas on the horizon.' },
];

const meta = {
  title: 'Data display/Carousel',
  component: Carousel,
  subcomponents: { CarouselSlide },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A slide show following the WAI-ARIA carousel pattern. Previous/next buttons, slide pickers and swipe move between slides; `autoplay` rotates them and always comes with a stop button.',
          whenToUse: [
            'A small set of related, equally important items: featured trips, product photos, testimonials.',
          ],
          whenNotToUse: [
            'Content people must see: slides after the first are often missed. Use a grid or list instead.',
            'Many items to browse: use a grid with Pagination.',
          ],
          keyboard: [
            [
              'Tab',
              'Moves through the rotation, previous/next and slide picker buttons, then the visible slide content',
            ],
            ['Enter / Space', 'Presses the focused button'],
          ],
          accessibility: [
            'The carousel is a region named by `aria-label`, announced as “carousel”; each slide is a group announced as “slide” and named “2 of 5”.',
            'Slides out of view are `inert`, so Tab never lands on hidden links.',
            'Automatic rotation stops while the pointer is over the carousel or focus is inside it, stays off with reduced motion, and can be switched off with the first button (WCAG 2.2.2).',
            'While rotating, slide changes are not announced; when stopped, the slide area is a polite live region so manual changes are read.',
            'Slide picker targets are 24×24 px even though the dots look smaller (WCAG 2.5.8). In RTL, arrows and swipe direction flip.',
          ],
        }),
      },
    },
  },
  args: { 'aria-label': 'Featured destinations' },
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

function placeSlides(withLinks = false) {
  return places.map((place) => (
    <CarouselSlide key={place.name}>
      <AspectRatio ratio={16 / 9}>
        <img src={scene(place.hue, place.name)} alt={`${place.name}: ${place.blurb}`} />
      </AspectRatio>
      {withLinks && (
        <Text size="sm" style={{ marginBlockStart: '0.5rem' }}>
          <a href={`#${place.name}`}>Explore {place.name}</a>
        </Text>
      )}
    </CarouselSlide>
  ));
}

export const Default: Story = {
  render: (args) => (
    <div style={{ maxInlineSize: '40rem' }}>
      <Carousel {...args}>{placeSlides(true)}</Carousel>
    </div>
  ),
};

export const Autoplay: Story = {
  args: { autoplay: 4000, loop: true },
  render: (args) => (
    <div style={{ maxInlineSize: '40rem' }}>
      <Carousel {...args}>{placeSlides()}</Carousel>
    </div>
  ),
};

export const MultipleSlides: Story = {
  args: { slidesPerView: 3 },
  render: (args) => (
    <Carousel {...args}>
      {places.map((place) => (
        <CarouselSlide key={place.name}>
          <Card>
            <CardMedia ratio={16 / 9}>
              <img src={scene(place.hue, place.name)} alt="" />
            </CardMedia>
            <CardHeader title={place.name} description={place.blurb}>
              <a href={`#${place.name}`}>View trip</a>
            </CardHeader>
          </Card>
        </CarouselSlide>
      ))}
    </Carousel>
  ),
};

function ControlledDemo() {
  const [index, setIndex] = useState(2);
  return (
    <div style={{ display: 'grid', gap: '1rem', maxInlineSize: '40rem' }}>
      <Carousel aria-label="Destinations" index={index} onIndexChange={setIndex} loop>
        {placeSlides()}
      </Carousel>
      <Text size="sm" aria-live="polite">
        Showing {places[index]?.name}
      </Text>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => {
          setIndex(0);
        }}
        style={{ justifySelf: 'start' }}
      >
        Back to start
      </Button>
    </div>
  );
}

export const Controlled: Story = { render: () => <ControlledDemo /> };

export const WithoutIndicators: Story = {
  args: { showIndicators: false },
  render: (args) => (
    <div style={{ maxInlineSize: '40rem' }}>
      <Carousel {...args}>{placeSlides()}</Carousel>
    </div>
  ),
};

export const RightToLeft: Story = {
  args: { 'aria-label': 'وجهات مميزة' },
  render: (args) => (
    <div dir="rtl" style={{ maxInlineSize: '40rem' }}>
      <Carousel
        {...args}
        labels={{
          previous: 'الشريحة السابقة',
          next: 'الشريحة التالية',
          slide: (position, total) => `${String(position)} من ${String(total)}`,
          goTo: (position) => `الشريحة ${String(position)}`,
          indicators: 'اختر شريحة',
        }}
      >
        {placeSlides()}
      </Carousel>
    </div>
  ),
};
