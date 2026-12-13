import type { Decorator, Preview } from '@storybook/react-vite';
import { useEffect } from 'react';
import '../src/tokens/index.css';
import '../src/styles/base.css';
import './preview.css';

function GlobalsSync({
  theme,
  direction,
  motion,
}: {
  theme: string;
  direction: string;
  motion: string;
}) {
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
    root.setAttribute('dir', direction);
    if (motion === 'system') root.removeAttribute('data-motion');
    else root.setAttribute('data-motion', motion);
  }, [theme, direction, motion]);
  return null;
}

const withGlobals: Decorator = (Story, context) => (
  <>
    <GlobalsSync
      theme={String(context.globals.theme ?? 'system')}
      direction={String(context.globals.direction ?? 'ltr')}
      motion={String(context.globals.motion ?? 'system')}
    />
    <Story />
  </>
);

const preview: Preview = {
  decorators: [withGlobals],
  globalTypes: {
    theme: {
      description: 'Colour scheme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'system', title: 'Follow OS' },
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: 'Text direction',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'ltr', title: 'Left to right' },
          { value: 'rtl', title: 'Right to left' },
        ],
        dynamicTitle: true,
      },
    },
    motion: {
      description: 'Motion preference',
      toolbar: {
        title: 'Motion',
        icon: 'lightning',
        items: [
          { value: 'system', title: 'Follow OS' },
          { value: 'reduce', title: 'Reduced' },
          { value: 'full', title: 'Full' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    direction: 'ltr',
    motion: 'system',
  },
  parameters: {
    layout: 'padded',
    controls: {
      expanded: true,
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    backgrounds: { disable: true },
    a11y: { test: 'error' },
    options: {
      storySort: {
        order: [
          'Introduction',
          'Foundations',
          'Utilities',
          'Layout',
          'Inputs',
          'Selection and dates',
          'Overlays',
          'Navigation',
          'Feedback',
          'Data display',
          'Examples',
        ],
      },
    },
  },
  tags: ['autodocs'],
};

export default preview;
