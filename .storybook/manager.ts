import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Nexus UI',
    colorPrimary: '#5a43e6',
    colorSecondary: '#5a43e6',
    fontBase: 'ui-sans-serif, system-ui, sans-serif',
  }),
});
