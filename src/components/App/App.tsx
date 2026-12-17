import {
  ArrowRightLeft,
  ArrowUpRight,
  Crop,
  FileText,
  FolderArchive,
  LockKeyhole,
  Shrink,
} from 'lucide-react';
import { useState } from 'react';

import { ArchiveTools } from '../ArchiveTools';
import { DocumentTools } from '../DocumentTools';
import { FileConverter } from '../FileConverter';
import { ImageCompressor } from '../ImageCompressor';
import { ImageEditor } from '../ImageEditor';
import type { ToolTab } from '../ToolTabs';
import { ToolTabs } from '../ToolTabs';

const TABS: ToolTab[] = [
  { id: 'convert', label: 'Convert', icon: ArrowRightLeft },
  { id: 'compress', label: 'Compress', icon: Shrink },
  { id: 'edit', label: 'Edit', icon: Crop },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'archives', label: 'Archives', icon: FolderArchive },
];

export function App() {
  const [activeTab, setActiveTab] = useState('convert');

  return (
    <div className="relative isolate flex min-h-svh flex-col bg-[#071b66] font-sans text-slate-900 dark:text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[linear-gradient(#d5eaff,#d5eaff_360px,#071b66_720px)] dark:bg-[linear-gradient(#1e2b45,#071b66_720px)]"
      >
        <img
          className="h-full max-h-[max(100svh,960px)] min-h-[740px] w-full mask-b-from-90% mask-b-to-100% object-cover object-[30%_center] sm:object-center lg:object-fill dark:brightness-[.45] dark:saturate-150"
          alt=""
          src={`${import.meta.env.BASE_URL}hills.jpg`}
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#051951]/90 via-transparent via-18% to-transparent dark:bg-[#0e236a]/35 dark:from-[#040f31]" />
      </div>
      <a
        href="#tool-panel"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-lg focus:bg-white focus:p-3 focus:text-slate-900"
      >
        Skip to tool
      </a>
      <header className="workspace-width grid grid-cols-[1fr_auto] items-center gap-y-5 pt-5 lg:grid-cols-[1fr_auto_1fr] lg:pt-8">
        <a
          className="inline-flex w-fit items-center gap-2 rounded-lg text-[1.65rem] font-extrabold tracking-[-0.06em]"
          href={import.meta.env.BASE_URL}
          aria-label="convertY home"
        >
          <img
            src={`${import.meta.env.BASE_URL}logo.svg`}
            alt=""
            width={35}
            height={35}
          />
          convertY
        </a>
        <a
          className="col-start-2 row-start-1 flex items-center gap-1.5 justify-self-end rounded-full border border-slate-900/20 px-4 py-2.5 text-sm font-bold transition-colors hover:bg-white/50 lg:col-start-3 dark:border-white/40 dark:hover:bg-white/15"
          href="https://github.com/bharath-akurathi/convertY"
        >
          GitHub <ArrowUpRight aria-hidden="true" size={17} />
        </a>
        <ToolTabs activeTab={activeTab} onChange={setActiveTab} tabs={TABS} />
      </header>
      <main className="workspace-width work-area grid flex-1 content-start items-start gap-7 pb-8 lg:gap-[4%]">
        <div className="intro motion-safe:animate-arrive pt-7 text-center lg:pt-3 lg:pl-2 lg:text-left">
          <h1 className="text-[clamp(2.3rem,11.8vw,4.4rem)] leading-[.96] font-semibold tracking-[-0.06em] lg:text-[clamp(5rem,min(7.6vw,12svh),7.25rem)]">
            File{' '}
            <em className="font-display font-normal tracking-[-0.052em] lg:block">
              workbench
              <span className="text-[#2856fc] dark:text-[#97bfff]">.</span>
            </em>
          </h1>
          <p className="mx-auto mt-4 max-w-[24rem] text-base leading-[1.5] font-medium tracking-[-0.025em] text-balance sm:text-lg lg:mx-0 lg:mt-6 lg:text-xl">
            Convert, compress, and edit files right in your browser.
          </p>
        </div>
        <div
          role="tabpanel"
          aria-labelledby={`tool-tab-${activeTab}`}
          id="tool-panel"
          tabIndex={0}
          className="mx-auto w-full min-w-0 rounded-[2rem]"
        >
          {activeTab === 'convert' && <FileConverter />}
          {activeTab === 'compress' && <ImageCompressor />}
          {activeTab === 'edit' && <ImageEditor />}
          {activeTab === 'documents' && <DocumentTools />}
          {activeTab === 'archives' && <ArchiveTools />}
        </div>
      </main>
      <footer className="workspace-width flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-white/25 py-6 text-xs leading-relaxed font-medium text-white sm:justify-between sm:text-sm">
        <span className="flex items-center gap-2">
          <LockKeyhole size={14} aria-hidden="true" />
          Files never leave your device.
        </span>
        <span>
          Built on{' '}
          <a
            className="underline decoration-white/50 underline-offset-4 hover:decoration-white"
            href="https://github.com/remarkablemark/file-converter"
          >
            remarkablemark/file-converter
          </a>{' '}
          (MIT).
        </span>
      </footer>
    </div>
  );
}
