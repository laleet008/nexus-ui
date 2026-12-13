import { createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { FormField } from '../FormField';
import { FileUpload } from './FileUpload';
import { describeAccept, matchesAccept, validateFiles } from './fileValidation';

function makeFile(name: string, size = 1024, type = 'application/pdf') {
  const file = new File(['x'], name, { type, lastModified: 1 });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

function dropFiles(target: Element, files: File[]) {
  const dataTransfer = { files, types: ['Files'], dropEffect: 'none' };
  fireEvent.dragEnter(target, { dataTransfer });
  fireEvent.dragOver(target, { dataTransfer });
  fireEvent.drop(target, { dataTransfer });
}

function getZone(container: HTMLElement) {
  return container.querySelector('[class~="zone"]')!;
}

describe('fileValidation', () => {
  it('matches extensions, exact MIME types and wildcards', () => {
    const png = makeFile('photo.PNG', 10, 'image/png');
    expect(matchesAccept(png, '.png')).toBe(true);
    expect(matchesAccept(png, 'image/*')).toBe(true);
    expect(matchesAccept(png, 'image/png')).toBe(true);
    expect(matchesAccept(png, '.pdf, text/csv')).toBe(false);
    expect(matchesAccept(png, undefined)).toBe(true);
    expect(matchesAccept(png, ' , ')).toBe(true);
  });

  it('describes accept strings for help text', () => {
    expect(describeAccept(undefined)).toBeUndefined();
    expect(describeAccept('.pdf')).toBe('PDF');
    expect(describeAccept('.pdf,image/*,text/csv')).toBe('PDF, image files or CSV');
  });

  it('rejects by type, size, custom rule and count', () => {
    const result = validateFiles(
      [
        makeFile('a.pdf', 100),
        makeFile('b.txt', 100, 'text/plain'),
        makeFile('c.pdf', 5000),
        makeFile('d.pdf', 1),
        makeFile('secret.pdf', 100),
        makeFile('e.pdf', 100),
      ],
      {
        accept: '.pdf',
        maxSize: 1000,
        minSize: 10,
        maxFiles: 2,
        existingCount: 1,
        validate: (file) =>
          file.name.startsWith('secret') ? 'Secret files are not allowed.' : undefined,
      },
    );
    expect(result.accepted.map((file) => file.name)).toEqual(['a.pdf']);
    expect(result.rejected.map((rejection) => rejection.code)).toEqual([
      'file-invalid-type',
      'file-too-large',
      'file-too-small',
      'custom',
      'too-many-files',
    ]);
    expect(result.rejected[1]?.message).toBe('c.pdf is larger than 1000 B.');
    expect(result.rejected[4]?.message).toContain('the limit is 2 files');
  });
});

describe('FileUpload', () => {
  it('labels the native input from the FormField and describes it with the hint', () => {
    render(
      <FormField label="Attachments" description="Invoices only">
        <FileUpload accept=".pdf" maxSize={2 * 1024 * 1024} />
      </FormField>,
    );
    const input = screen.getByLabelText('Attachments');
    expect(input).toHaveAttribute('type', 'file');
    expect(input).toHaveAccessibleDescription('PDF, up to 2 MB Invoices only');
  });

  it('falls back to the drop zone title as the label', () => {
    render(<FileUpload multiple />);
    expect(screen.getByLabelText('Choose files or drag them here')).toHaveAttribute('multiple');
  });

  it('adds selected files, announces them and lists them', async () => {
    const user = userEvent.setup();
    const onFilesChange = vi.fn<(files: File[]) => void>();
    render(<FileUpload aria-label="Upload" multiple onFilesChange={onFilesChange} />);
    await user.upload(screen.getByLabelText('Upload'), [
      makeFile('one.pdf'),
      makeFile('two.pdf', 2048),
    ]);
    expect(onFilesChange).toHaveBeenLastCalledWith([expect.any(File), expect.any(File)]);
    const list = screen.getByRole('list', { name: 'Selected files' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getByText('2 KB')).toBeInTheDocument();
    expect(screen.getByText('Added 2 files.')).toBeInTheDocument();

    await user.upload(screen.getByLabelText('Upload'), [
      makeFile('one.pdf'),
      makeFile('three.pdf'),
    ]);
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByText('Added three.pdf.')).toBeInTheDocument();
  });

  it('replaces the file in single mode', async () => {
    const user = userEvent.setup();
    render(<FileUpload aria-label="Avatar" />);
    await user.upload(screen.getByLabelText('Avatar'), makeFile('first.pdf'));
    await user.upload(screen.getByLabelText('Avatar'), makeFile('second.pdf'));
    expect(screen.queryByText('first.pdf')).not.toBeInTheDocument();
    expect(screen.getByText('second.pdf')).toBeInTheDocument();
  });

  it('shows rejections in an alert and marks the input invalid', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onReject = vi.fn();
    render(
      <FileUpload aria-label="Upload" accept=".pdf" maxSize={500} onReject={onReject} multiple />,
    );
    await user.upload(screen.getByLabelText('Upload'), [
      makeFile('big.pdf', 1000),
      makeFile('notes.txt', 10, 'text/plain'),
    ]);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('big.pdf is larger than 500 B.');
    expect(alert).toHaveTextContent('notes.txt is not an accepted file type.');
    expect(onReject).toHaveBeenCalledOnce();
    const input = screen.getByLabelText('Upload');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')).toContain(alert.id);
  });

  it('removes files and moves focus to the next remove button, then the input', async () => {
    const user = userEvent.setup();
    render(
      <FileUpload
        aria-label="Upload"
        multiple
        defaultValue={[makeFile('a.pdf'), makeFile('b.pdf')]}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Remove a.pdf' }));
    expect(screen.getByRole('button', { name: 'Remove b.pdf' })).toHaveFocus();
    expect(screen.getByText('Removed a.pdf.')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(screen.getByLabelText('Upload')).toHaveFocus();
    expect(screen.queryByRole('list', { name: 'Selected files' })).not.toBeInTheDocument();
  });

  it('accepts dropped files and shows the dragging state', () => {
    const onFilesChange = vi.fn();
    const { container } = render(
      <FileUpload aria-label="Upload" multiple onFilesChange={onFilesChange} />,
    );
    const zone = getZone(container);
    const dataTransfer = { files: [], types: ['Files'], dropEffect: 'none' };
    fireEvent.dragEnter(zone, { dataTransfer });
    expect(zone).toHaveAttribute('data-dragging');
    fireEvent.dragLeave(zone, { dataTransfer });
    expect(zone).not.toHaveAttribute('data-dragging');
    dropFiles(zone, [makeFile('dropped.pdf')]);
    expect(zone).not.toHaveAttribute('data-dragging');
    expect(onFilesChange).toHaveBeenCalledWith([expect.objectContaining({ name: 'dropped.pdf' })]);
  });

  it('ignores drags that do not carry files', () => {
    const { container } = render(<FileUpload aria-label="Upload" />);
    const zone = getZone(container);
    const event = createEvent.dragOver(zone, {
      dataTransfer: { types: ['text/plain'], files: [] },
    });
    fireEvent(zone, event);
    expect(event.defaultPrevented).toBe(false);
    fireEvent.dragEnter(zone, { dataTransfer: { types: ['text/plain'], files: [] } });
    expect(zone).not.toHaveAttribute('data-dragging');
  });

  it('keeps only the first dropped file in single mode', () => {
    const onReject = vi.fn();
    const { container } = render(<FileUpload aria-label="Upload" onReject={onReject} />);
    dropFiles(getZone(container), [makeFile('keep.pdf'), makeFile('extra.pdf')]);
    expect(screen.getByText('keep.pdf')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'extra.pdf was not added: only one file can be selected.',
    );
    expect(onReject).toHaveBeenCalledWith([expect.objectContaining({ code: 'too-many-files' })]);
  });

  it('opens the picker when the zone is clicked, unless disabled', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<FileUpload aria-label="Upload" />);
    const input = screen.getByLabelText<HTMLInputElement>('Upload');
    const click = vi.spyOn(input, 'click');
    await user.click(getZone(container).querySelector('[class~="title"]')!);
    expect(click).toHaveBeenCalledOnce();

    rerender(<FileUpload aria-label="Upload" disabled />);
    await user.click(getZone(container));
    expect(click).toHaveBeenCalledOnce();
    expect(input).toBeDisabled();
    dropFiles(getZone(container), [makeFile('x.pdf')]);
    expect(screen.queryByText('x.pdf')).not.toBeInTheDocument();
  });

  it('shows upload progress, completion and errors per file', () => {
    const files = [makeFile('busy.pdf'), makeFile('done.pdf'), makeFile('failed.pdf')];
    render(
      <FileUpload
        aria-label="Upload"
        multiple
        value={files}
        getFileProgress={(file) => (file.name === 'busy.pdf' ? 42.4 : 100)}
        getFileError={(file) => (file.name === 'failed.pdf' ? 'Server error' : undefined)}
      />,
    );
    const progress = screen.getByRole('progressbar', { name: 'Uploading busy.pdf' });
    expect(progress).toHaveAttribute('aria-valuenow', '42');
    expect(screen.getAllByRole('progressbar')).toHaveLength(1);
    expect(screen.getByText('Uploaded')).toBeInTheDocument();
    expect(screen.getByText('Server error')).toBeInTheDocument();
  });

  it('renders image previews and revokes object URLs', () => {
    const createObjectURL = vi.fn(() => 'blob:preview');
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const image = makeFile('cat.png', 10, 'image/png');
    const { container, unmount } = render(
      <FileUpload aria-label="Upload" value={[image]} showPreviews />,
    );
    expect(container.querySelector('img')).toHaveAttribute('src', 'blob:preview');
    unmount();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  });

  it('works controlled and can hide the list', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [files, setFiles] = useState<File[]>([]);
      return (
        <>
          <FileUpload
            aria-label="Upload"
            value={files}
            onFilesChange={setFiles}
            hideFileList
            multiple
          />
          <output>{files.map((file) => file.name).join(',')}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.upload(screen.getByLabelText('Upload'), makeFile('report.pdf'));
    expect(screen.getByRole('status')).toHaveTextContent('report.pdf');
    expect(screen.queryByRole('list', { name: 'Selected files' })).not.toBeInTheDocument();
  });

  it('syncs files to the native input when DataTransfer is available', () => {
    class FakeDataTransfer {
      list: File[] = [];
      items = { add: (file: File) => this.list.push(file) };
      get files() {
        return this.list;
      }
    }
    const { container } = render(<FileUpload aria-label="Upload" name="docs" />);
    vi.stubGlobal('DataTransfer', FakeDataTransfer);
    try {
      const input = screen.getByLabelText<HTMLInputElement>('Upload');
      const assigned: File[][] = [];
      Object.defineProperty(input, 'files', {
        configurable: true,
        set: (files: File[]) => assigned.push([...files]),
      });
      fireEvent.drop(getZone(container), {
        dataTransfer: { files: [makeFile('synced.pdf')], types: ['Files'] },
      });
      expect(assigned.at(-1)?.map((file) => file.name)).toEqual(['synced.pdf']);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('has no axe violations with files and errors', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = render(
      <FormField label="Documents">
        <FileUpload accept=".pdf" multiple defaultValue={[makeFile('ok.pdf')]} />
      </FormField>,
    );
    await user.upload(screen.getByLabelText('Documents'), makeFile('bad.png', 10, 'image/png'));
    await expectNoA11yViolations(container);
  });
});
