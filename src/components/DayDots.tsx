// The mark's four dots, flat and small, as a marker of where a section sits in
// the day (DESIGN.md, section 4): the orange one is him, at this place. It's
// decorative; the time of day beside it says the same in words.
export function DayDots({ at }: { at: number }) {
  return (
    <svg className="day-dots" viewBox="0 0 38 10" width="38" height="10" aria-hidden="true" focusable="false">
      {[5, 14.33, 23.67, 33].map((x, i) => (
        <circle key={x} cx={x} cy="5" r="3.4" className={i === at ? "him" : undefined} />
      ))}
    </svg>
  );
}
