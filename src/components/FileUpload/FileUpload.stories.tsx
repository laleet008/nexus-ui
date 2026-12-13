import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { FormField } from '../FormField';
import { FileUpload } from './FileUpload';

const meta = {
  title: 'Inputs/FileUpload',
  component: FileUpload,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Lets people choose files with the system dialog or by dropping them on the zone. Validates type, size and count, lists selected files with remove buttons and can show upload progress.',
          whenToUse: [
            'Attaching documents or images to a form.',
            'Uploading files that need validation before they are sent.',
          ],
          whenNotToUse: [
            'Choosing a profile picture with cropping: pair a single-file FileUpload with a dedicated editor.',
          ],
          keyboard: [
            ['Tab', 'Focus the file input (the drop zone shows the focus ring)'],
            ['Enter / Space', 'Open the system file dialog'],
            ['Tab (in the list)', 'Move between remove buttons'],
            ['Enter / Space on remove', 'Remove the file and move focus to the next one'],
          ],
          accessibility: [
            'The native `<input type="file">` stays in the tab order, so every user gets the platform dialog. Dragging is an optional shortcut (WCAG 2.5.7).',
            'The hint (accepted types and limits) and any rejection messages are linked with `aria-describedby`.',
            'Rejections appear in a `role="alert"` region; additions and removals are announced in a polite live region.',
            'Removing a file moves focus to the next remove button, or back to the input when the list is empty.',
          ],
        }),
      },
    },
  },
  args: { 'aria-label': 'Attachments' },
  decorators: [(Story) => <div style={{ maxInlineSize: '32rem' }}>{Story()}</div>],
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const MultipleWithLimits: Story = {
  render: (args) => (
    <FormField label="Receipts" description="Attach every receipt for this claim.">
      <FileUpload
        {...args}
        aria-label={undefined}
        multiple
        accept=".pdf,image/*"
        maxSize={5 * 1024 * 1024}
        maxFiles={4}
      />
    </FormField>
  ),
};

export const ImagePreviews: Story = {
  args: {
    'aria-label': 'Gallery images',
    multiple: true,
    accept: 'image/*',
    showPreviews: true,
    title: 'Drop photos here or click to browse',
  },
};

export const Compact: Story = { args: { size: 'sm' } };

export const WithError: Story = {
  render: () => (
    <FormField label="Contract" error="Upload the signed contract to continue." required>
      <FileUpload accept=".pdf" />
    </FormField>
  ),
};

export const Disabled: Story = { args: { disabled: true } };

export const SimulatedUpload: Story = {
  render: function SimulatedUploadStory() {
    const [files, setFiles] = useState<File[]>([]);
    const [progress, setProgress] = useState<Record<string, number>>({});

    useEffect(() => {
      const pending = files.filter((file) => (progress[file.name] ?? 0) < 100);
      if (pending.length === 0) return undefined;
      const timer = window.setTimeout(() => {
        setProgress((previous) => {
          const next = { ...previous };
          for (const file of pending) next[file.name] = Math.min(100, (next[file.name] ?? 0) + 20);
          return next;
        });
      }, 400);
      return () => {
        window.clearTimeout(timer);
      };
    }, [files, progress]);

    return (
      <FormField label="Project files" description="Files upload as soon as you add them.">
        <FileUpload
          multiple
          value={files}
          onFilesChange={setFiles}
          getFileProgress={(file) => progress[file.name] ?? 0}
          getFileError={(file) =>
            file.name.includes('fail') ? 'Upload failed. Try again.' : undefined
          }
        />
      </FormField>
    );
  },
};
