import { PROFILE } from '../data/profile';

export function BeyondCodeSection() {
  return (
    <section
      id="beyond"
      className="atelier-grid relative bg-[#0B0D10] px-5 py-24 text-[#F4F1EA] sm:px-8 sm:py-28 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.24em] text-[#E85D2A]">
              06 // BEYOND THE SCREEN
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.94] tracking-tight text-[#F4F1EA] sm:text-6xl lg:text-7xl">
              HOW I WORK &amp; LEARN
            </h2>
          </div>
          <p className="font-serif text-xl italic text-[#D9A441]">
            Documentation, competitive sprints, and cloud curiosity.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {PROFILE.beyondScreen.map((item) => (
            <div
              key={item.index}
              className="group flex flex-col justify-between rounded-3xl border border-[#F4F1EA]/12 bg-[#14181F] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#E85D2A]/50"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E85D2A]">
                  <span>{item.tag}</span>
                  <span className="text-[#D9A441]">{item.index}</span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#F4F1EA] transition-colors group-hover:text-[#D9A441] sm:text-3xl">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#F4F1EA]/75 sm:text-base">
                  {item.description}
                </p>
              </div>
              <div className="mt-6 h-[2px] w-10 bg-[#E85D2A]/50 transition-all duration-300 group-hover:w-20 group-hover:bg-[#E85D2A]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
