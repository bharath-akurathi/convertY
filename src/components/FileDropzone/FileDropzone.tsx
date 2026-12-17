import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';

import { FileArtwork } from './FileArtwork';

export interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
  compact?: boolean;
  hint?: string;
}

export function FileDropzone({
  onFileSelect,
  disabled = false,
  compact = false,
  hint = 'Images, video, and audio',
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  function handleClick() {
    inputRef.current?.click();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleClick();
    }
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      onFileSelect(selectedFile);
    }

    event.target.value = '';
  }

  function handleDragEnter(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(true);
  }

  function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!disabled && !dragActive) {
      setDragActive(true);
    }
  }

  function handleDragLeave(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    const files = event.dataTransfer.files;
    const droppedFile = files.length > 0 ? files[0] : null;

    if (!disabled && droppedFile) {
      onFileSelect(droppedFile);
    }
  }

  return (
    <div
      data-drag-active={dragActive}
      data-compact={compact}
      className="group hover:border-brand-600 hover:bg-brand-50 data-[drag-active=true]:border-brand-700 data-[drag-active=true]:bg-brand-100 dark:data-[drag-active=true]:bg-brand-950 relative flex min-h-72 cursor-pointer flex-col items-center justify-center gap-3 rounded-[1.35rem] border border-dashed border-slate-400 bg-white/35 px-4 py-6 text-center outline-offset-4 transition-colors aria-disabled:cursor-not-allowed aria-disabled:opacity-55 data-[compact=true]:min-h-11 data-[compact=true]:border-transparent data-[compact=true]:bg-transparent data-[compact=true]:p-0 sm:min-h-80 dark:border-slate-500 dark:bg-slate-800/60 dark:hover:bg-slate-800 [&>*]:pointer-events-none"
      onClick={disabled ? undefined : handleClick}
      onKeyDown={disabled ? undefined : handleKeyDown}
      onDragEnter={disabled ? undefined : handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label={compact ? 'Choose another file' : 'Choose file'}
    >
      <FileArtwork />
      <div className="group-data-[compact=true]:hidden">
        <p className="text-2xl font-bold tracking-[-0.045em]">
          {dragActive ? 'Release to select your file' : 'Drop your file here'}
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {hint}
        </p>
      </div>
      <span className="primary-action mt-2 px-7 text-sm group-data-[compact=true]:mt-0">
        <Plus aria-hidden="true" size={19} />
        {compact ? 'Choose another file' : 'Choose file'}
      </span>

      <input
        disabled={disabled}
        ref={inputRef}
        className="hidden"
        type="file"
        onChange={handleChange}
        aria-hidden
      />
    </div>
  );
}
