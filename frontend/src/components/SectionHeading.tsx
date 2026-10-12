/** Section heading styled as a code comment: `// 01 what we do` */
export default function SectionHeading({
  index,
  title,
  id,
}: {
  index: string;
  title: string;
  id?: string;
}) {
  return (
    <div className="mb-10 flex items-end justify-between gap-4 border-b border-line pb-4">
      <h2 id={id} className="text-3xl font-bold tracking-tight md:text-4xl">
        <span className="font-mono text-base font-normal text-muted">{`// ${index} `}</span>
        {title}
      </h2>
    </div>
  );
}
