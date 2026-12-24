import type { PublicConfig } from "@/lib/types";

export function StatesServed({ config }: { config: PublicConfig | null }) {
  if (!config) {
    return <p>The list of states did not load. The form will tell you if we lend in your state.</p>;
  }
  const served = config.states.filter((state) => state.served);
  if (served.length === 0) return <p>[states]</p>;
  if (served.length === config.states.length) {
    return <p className="text-lg font-semibold">All 50 states and Washington, D.C.</p>;
  }
  return (
    <ul className="flex list-none! flex-wrap gap-2 p-0!">
      {served.map((state) => (
        <li
          key={state.code}
          className="m-0! rounded-full border border-line bg-white px-4 py-1.5 font-semibold"
        >
          {state.name}
        </li>
      ))}
    </ul>
  );
}
