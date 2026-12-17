import type { LucideIcon } from 'lucide-react';

export interface ToolTab {
  id: string;
  label: string;
  icon: LucideIcon;
}

export interface ToolTabsProps {
  tabs: ToolTab[];
  activeTab: string;
  onChange: (id: string) => void;
}

export function ToolTabs({ tabs, activeTab, onChange }: ToolTabsProps) {
  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = (index + 1) % tabs.length;
        break;
      case 'ArrowLeft':
        next = (index + tabs.length - 1) % tabs.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const id = tabs[next].id;
    document.getElementById(`tool-tab-${id}`)?.focus();
    onChange(id);
  }

  return (
    <nav
      aria-label="Tools"
      className="col-span-2 row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1"
    >
      <div
        className="grid grid-cols-[repeat(5,auto)] gap-0.5 rounded-[1.4rem] border border-white/60 bg-white/35 p-1 shadow-[0_4px_16px_#3457a008] backdrop-blur-xl sm:rounded-full dark:border-white/20 dark:bg-slate-950/45"
        role="tablist"
        aria-label="File tools"
      >
        {tabs.map(({ id, label, icon: Icon }, index) => {
          const isActive = id === activeTab;
          return (
            <button
              id={`tool-tab-${id}`}
              aria-controls="tool-panel"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              className="flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-0.5 py-2.5 text-[clamp(0.625rem,2.8vw,0.75rem)] font-semibold tracking-tight transition-colors hover:bg-white/45 aria-selected:bg-white aria-selected:text-[#204bda] aria-selected:shadow-[0_2px_6px_#11295215] sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 sm:py-3 sm:text-sm dark:hover:bg-slate-800 dark:aria-selected:bg-white"
              key={id}
              onClick={() => {
                onChange(id);
              }}
              onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
                handleKeyDown(event, index);
              }}
              role="tab"
              type="button"
            >
              <Icon
                aria-hidden="true"
                className="size-4 sm:size-[18px]"
                strokeWidth={1.8}
              />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
