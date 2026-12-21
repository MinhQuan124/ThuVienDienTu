export default function Tooltip({ label, children }) {
  return (
    <div className="relative group inline-block">
      {children}
      <div
        className="pointer-events-none absolute top-full mt-2 left-1/2 -translate-x-1/2
                   whitespace-nowrap rounded-md bg-black/80 px-2 py-1 text-xs text-white
                   opacity-0 group-hover:opacity-100 transition duration-200"
      >
        {label}
      </div>
    </div>
  );
}
