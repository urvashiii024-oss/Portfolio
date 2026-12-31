const corner =
  "pointer-events-none absolute h-3.5 w-3.5 border-bubble opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-active:opacity-100";

export function ViewfinderCorners() {
  return (
    <>
      <span aria-hidden="true" className={`${corner} left-1 top-1 border-l-2 border-t-2`} />
      <span aria-hidden="true" className={`${corner} right-1 top-1 border-r-2 border-t-2`} />
      <span aria-hidden="true" className={`${corner} bottom-1 left-1 border-b-2 border-l-2`} />
      <span aria-hidden="true" className={`${corner} bottom-1 right-1 border-b-2 border-r-2`} />
    </>
  );
}
