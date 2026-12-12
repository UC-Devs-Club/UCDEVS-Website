import { Barcode, Crosshair } from './Micro';

/** Top of an inner page: micrographic path tag, then a large extended title. */
export default function PageHeader({ title, path, intro }: { title: string; path: string; intro?: string }) {
  return (
    <header className="mb-14 grid gap-y-6 md:grid-cols-12">
      <div className="micro flex flex-col gap-3 text-graphite md:col-span-3">
        <Crosshair className="text-chalk" />
        <span>~/{path}</span>
        <Barcode value={path} className="text-chalk" />
      </div>
      <div className="md:col-span-9">
        <h1 className="display text-[clamp(3rem,9vw,8rem)]">{title}</h1>
        {intro && <p className="mt-8 max-w-2xl text-xl leading-snug md:text-2xl">{intro}</p>}
      </div>
    </header>
  );
}
