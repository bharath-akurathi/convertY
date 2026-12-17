import { ArrowUp, AudioLines } from 'lucide-react';

export function FileArtwork() {
  return (
    <div
      aria-hidden="true"
      className="relative mb-2 h-24 w-30 -rotate-6 select-none group-data-[compact=true]:hidden"
    >
      <span className="absolute inset-x-1 bottom-0 h-[72%] rounded-xl bg-linear-to-br from-[#608bff] to-[#1431c3] shadow-[0_12px_16px_-8px_#163ed982] before:absolute before:-top-2 before:left-0 before:h-5 before:w-12 before:rounded-t-lg before:bg-[#5a83fb]" />
      <span className="absolute top-0 right-4 grid h-18 w-14 rotate-13 place-items-start justify-center rounded-lg border border-white/60 bg-linear-to-br from-[#ffdfae] to-[#ff9776] pt-2 text-[#913d2b] shadow-md motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:translate-x-2 motion-safe:group-hover:-translate-y-3 motion-safe:group-hover:rotate-22">
        <AudioLines size={24} strokeWidth={1.7} />
      </span>
      <span className="absolute top-1 left-4 h-16 w-15 -rotate-8 rounded-lg bg-white p-1 shadow-md motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:-translate-x-1 motion-safe:group-hover:-translate-y-4 motion-safe:group-hover:-rotate-15">
        <span className="block h-11 rounded bg-[url('/hills.jpg')] bg-cover bg-left" />
      </span>
      <span className="absolute inset-x-0 bottom-0 grid h-[61%] -skew-x-5 place-items-center rounded-xl border border-white/40 bg-linear-to-b from-[#72a6ff]/90 via-[#4076ff] to-[#214de5] text-white shadow-[inset_0_1px_2px_#ffffff99,0_3px_6px_#18389936] backdrop-blur-xs motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:translate-y-1">
        <ArrowUp size={29} strokeWidth={2.3} />
      </span>
    </div>
  );
}
