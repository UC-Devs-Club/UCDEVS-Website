import { Barcode } from './Micro';

/**
 * Section opener on the Swiss grid: a heavy rule, a micrographic tag with the
 * section's path, and the heading. `path` doubles as the barcode payload.
 */
export default function SectionHeading({ path, title, id }: { path: string; title: string; id?: string }) {
  return (
    <div className="mb-12 grid gap-y-4 border-t-2 border-chalk pt-4 md:grid-cols-12">
      <div className="micro flex min-w-0 items-start gap-4 overflow-hidden text-graphite md:col-span-3">
        <span>~/{path}</span>
        <Barcode value={path} className="text-chalk opacity-80" />
      </div>
      <h2 id={id} className="display text-[clamp(2.25rem,11vw,3rem)] md:col-span-9 md:text-7xl">
        {title}
      </h2>
    </div>
  );
}
