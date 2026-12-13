import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { AspectRatio } from './AspectRatio';

const landscape =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 225"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#5a43e6"/><stop offset="1" stop-color="#00aef0"/></linearGradient></defs><rect width="400" height="225" fill="url(#g)"/><path d="M0 180 120 90l70 60 60-40 150 70v55H0Z" fill="#0d1017" opacity=".55"/><circle cx="310" cy="60" r="24" fill="#fff" opacity=".85"/></svg>`,
  );

const meta = {
  title: 'Layout/AspectRatio',
  component: AspectRatio,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Reserves space at a fixed ratio so media does not shift the layout while loading. Media children fill the box.',
          whenToUse: ['Images, video embeds, maps and thumbnails in cards and galleries.'],
          whenNotToUse: [
            'Text content, which needs to grow with its content and the user’s font size.',
          ],
          accessibility: [
            'Always give images meaningful `alt` text (or `alt=""` when decorative) and iframes a `title`.',
            'Reserving space avoids unexpected movement, which helps users with cognitive and motor impairments.',
          ],
        }),
      },
    },
  },
  args: { ratio: 16 / 9 },
} satisfies Meta<typeof AspectRatio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Widescreen: Story = {
  render: (args) => (
    <div style={{ maxInlineSize: '32rem' }}>
      <AspectRatio {...args}>
        <img src={landscape} alt="Illustrated mountains under a violet sky" />
      </AspectRatio>
    </div>
  ),
};

export const Square: Story = { ...Widescreen, args: { ratio: 1 } };

export const Portrait: Story = { ...Widescreen, args: { ratio: 3 / 4 } };

export const Contain: Story = { ...Widescreen, args: { ratio: 1, fit: 'contain' } };
