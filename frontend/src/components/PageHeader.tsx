/** Top of an inner page: the `cd` that got you here, then the page title. */
export default function PageHeader({ title, path, intro }: { title: string; path: string; intro?: string }) {
  return (
    <header className="mb-12">
      <p aria-hidden="true" className="text-sm text-dim">
        $ cd ~/{path}
      </p>
      <h1 className="phosphor-hot mt-3 font-display text-5xl leading-none md:text-7xl">{title}</h1>
      {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed">{intro}</p>}
    </header>
  );
}
