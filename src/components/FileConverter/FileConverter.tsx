import {
  AudioLines,
  ChevronDown,
  Clapperboard,
  FileCheck2,
  Image as ImageIcon,
  ImagePlus,
  SlidersHorizontal,
} from 'lucide-react';
import { useState } from 'react';

import { useConverter } from '../../hooks/useConverter';
import { formatBytes } from '../../utils/download';
import { getOutputFormats } from '../../utils/formats';
import { BatchQueue } from '../BatchQueue';
import { ConversionProgress } from '../ConversionProgress';
import { FileDropzone } from '../FileDropzone';
import { FormatSelector } from '../FormatSelector';
import { OptionsPanel } from '../OptionsPanel';

const FORMAT_GROUPS = [
  {
    category: 'image',
    label: 'Image outputs',
    icon: ImageIcon,
    color: 'bg-[#e7eedc] text-[#446444] dark:bg-[#334835] dark:text-[#c2dcb5]',
  },
  {
    category: 'video',
    label: 'Video outputs',
    icon: Clapperboard,
    color: 'bg-[#f3e4d9] text-[#80513b] dark:bg-[#4d382e] dark:text-[#efc2a7]',
  },
  {
    category: 'audio',
    label: 'Audio outputs',
    icon: AudioLines,
    color: 'bg-[#eae4f1] text-[#695681] dark:bg-[#41384f] dark:text-[#d4c4e6]',
  },
] as const;

export function FileConverter() {
  const converter = useConverter();
  const [downloaded, setDownloaded] = useState(false);
  const [batchMode, setBatchMode] = useState(false);
  const [sampleError, setSampleError] = useState<string | null>(null);

  const isBusy =
    converter.status === 'loading' || converter.status === 'converting';

  async function handleSampleFile() {
    setSampleError(null);

    try {
      const response = await fetch(`${import.meta.env.BASE_URL}sample.png`);

      if (!response.ok) {
        throw new Error('Sample file could not be loaded');
      }

      const blob = await response.blob();
      converter.setFile(new File([blob], 'sample.png', { type: 'image/png' }));
    } catch {
      setSampleError(
        'Could not load the sample file. Please upload your own file instead.',
      );
    }
  }

  function handleDownload() {
    converter.download();
    setDownloaded(true);
    window.setTimeout(() => {
      setDownloaded(false);
    }, 2000);
  }

  function renderPreview(
    url: string | null,
    label: string,
    category = converter.category,
  ) {
    /* v8 ignore next 3 */
    if (!url) {
      return null;
    }

    /* v8 ignore next 3 */
    if (!category) {
      return null;
    }

    if (category === 'image') {
      return (
        <img
          alt={label}
          className="max-h-64 rounded-md object-contain"
          src={url}
        />
      );
    }

    if (category === 'video') {
      return (
        <video
          className="max-h-64 w-full rounded-md"
          controls
          preload="metadata"
          src={url}
        />
      );
    }

    return <audio className="w-full" controls preload="metadata" src={url} />;
  }

  return (
    <div className="space-y-4">
      <div className="tool-surface">
        <div className="flex items-center justify-between gap-2">
          <h2 className="tool-title">File converter</h2>
          <label className="relative flex min-h-9 cursor-pointer items-center gap-2 text-xs font-semibold sm:text-sm">
            <span>
              Batch
              <span className="sr-only min-[380px]:not-sr-only">{' mode'}</span>
            </span>
            <input
              className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              aria-label="Batch mode"
              checked={batchMode}
              disabled={isBusy}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                setBatchMode(event.target.checked);
              }}
              type="checkbox"
            />
            <span
              aria-hidden="true"
              className="peer-checked:bg-brand-700 peer-focus-visible:outline-brand-600 dark:peer-checked:bg-brand-600 relative h-4.5 w-8 rounded-full bg-slate-300 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:opacity-50 after:absolute after:top-0.5 after:left-0.5 after:size-3.5 after:rounded-full after:bg-white after:shadow-xs after:transition-transform peer-checked:after:translate-x-3.5 dark:bg-slate-600"
            />
          </label>
        </div>
        {batchMode ? (
          <BatchQueue />
        ) : (
          <>
            {converter.file ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="bg-brand-100 text-brand-800 dark:text-brand-200 flex size-10 shrink-0 items-center justify-center rounded-xl dark:bg-slate-700">
                    <FileCheck2 size={19} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold [overflow-wrap:anywhere]">
                      {converter.file.name}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {formatBytes(converter.file.size)}
                    </p>
                  </div>
                </div>
                <FileDropzone
                  disabled={isBusy}
                  compact
                  onFileSelect={converter.setFile}
                />
                {converter.isLargeFile && (
                  <p className="basis-full text-sm text-amber-700 dark:text-amber-400">
                    Large file: conversion may be slow or fail.
                  </p>
                )}
              </div>
            ) : (
              <>
                <FileDropzone
                  disabled={isBusy}
                  onFileSelect={converter.setFile}
                />
                <div className="relative -my-1 flex flex-wrap items-center justify-between gap-x-2 text-xs font-semibold text-slate-600 max-[365px]:justify-center sm:text-sm dark:text-slate-300">
                  <button
                    className="text-brand-700 decoration-brand-300 dark:text-brand-300 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md font-bold underline-offset-4 hover:underline disabled:opacity-50"
                    disabled={isBusy}
                    onClick={() => {
                      void handleSampleFile();
                    }}
                    type="button"
                  >
                    <ImagePlus size={16} aria-hidden="true" />
                    Try a sample image
                  </button>
                  <details className="group">
                    <summary className="flex min-h-9 cursor-pointer list-none items-center gap-1 hover:underline [&::-webkit-details-marker]:hidden">
                      Output formats
                      <ChevronDown
                        size={15}
                        className="group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="absolute right-0 bottom-full z-10 mb-2 grid w-[min(18rem,78vw)] gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                      {FORMAT_GROUPS.map(
                        ({ category, label, icon: Icon, color }) => (
                          <div
                            key={category}
                            className="flex items-center gap-2"
                          >
                            <span
                              className={`grid size-9 shrink-0 place-items-center rounded-xl ${color}`}
                            >
                              <Icon size={18} aria-hidden="true" />
                            </span>
                            <div>
                              <h3 className="text-sm font-bold">{label}</h3>
                              <p className="text-xs leading-relaxed">
                                {getOutputFormats(category)
                                  .map((format) => format.label)
                                  .join(' · ')}
                              </p>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  </details>
                </div>
              </>
            )}
            {sampleError && (
              <p
                className="rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200"
                role="alert"
              >
                {sampleError}
              </p>
            )}

            <ConversionProgress
              error={converter.error}
              progress={converter.progress}
              status={converter.status}
            />

            {converter.category && (
              <section className="grid gap-5 border-t border-slate-200 pt-5 lg:grid-cols-[1.1fr_1fr] dark:border-slate-700">
                <div className="min-w-0 space-y-5 rounded-xl bg-slate-50 p-4 sm:p-5 dark:bg-slate-800">
                  <h2 className="text-xl font-semibold">Output settings</h2>

                  <FormatSelector
                    category={converter.category}
                    disabled={isBusy}
                    onChange={converter.setOutputFormat}
                    value={converter.outputFormat}
                  />

                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Output filename
                    <input
                      className="field-control"
                      disabled={isBusy}
                      onChange={(event) => {
                        converter.setOutputFilename(event.target.value);
                      }}
                      type="text"
                      value={converter.outputFilename}
                    />
                  </label>

                  <details className="group rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-600 dark:bg-slate-900">
                    <summary className="flex min-h-6 cursor-pointer list-none items-center gap-2 rounded text-sm font-bold [&::-webkit-details-marker]:hidden">
                      <SlidersHorizontal size={16} aria-hidden="true" />
                      Advanced options
                      <ChevronDown
                        aria-hidden="true"
                        size={16}
                        className="ml-auto group-open:rotate-180"
                      />
                    </summary>
                    <div className="mt-4">
                      <OptionsPanel
                        category={converter.category}
                        disabled={isBusy}
                        onChange={converter.updateOptions}
                        options={converter.options}
                        outputFormat={converter.outputFormat}
                      />
                    </div>
                  </details>

                  <button
                    className={
                      isBusy
                        ? 'w-full cursor-pointer rounded-md bg-red-600 px-4 py-2 font-medium text-white shadow-xs transition-colors hover:bg-red-500 focus:ring-2 focus:ring-red-500 focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-50'
                        : 'primary-action w-full'
                    }
                    disabled={!isBusy && !converter.outputFormat}
                    onClick={() => {
                      if (isBusy) {
                        converter.cancel();
                      } else {
                        void converter.convert();
                      }
                    }}
                    type="button"
                  >
                    {isBusy ? 'Cancel' : 'Convert'}
                  </button>
                </div>

                <div className="min-w-0 space-y-5 rounded-xl bg-slate-50 p-4 sm:p-5 dark:bg-slate-800">
                  <h2 className="text-xl font-semibold">Preview</h2>

                  {converter.inputUrl && (
                    <div>
                      <p className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-400">
                        Original
                      </p>
                      {renderPreview(converter.inputUrl, 'Original preview')}
                    </div>
                  )}

                  {converter.outputUrl && (
                    <div>
                      <p className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-400">
                        Converted
                      </p>
                      {renderPreview(
                        converter.outputUrl,
                        'Converted preview',
                        converter.outputFormat === 'gif'
                          ? 'image'
                          : converter.category,
                      )}
                    </div>
                  )}

                  {converter.status === 'done' && converter.outputUrl && (
                    <button
                      className="primary-action w-full"
                      onClick={handleDownload}
                      type="button"
                    >
                      {downloaded ? 'Downloaded ✓' : 'Download'}
                    </button>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
