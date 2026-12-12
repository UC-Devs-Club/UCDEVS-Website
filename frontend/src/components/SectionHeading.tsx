/**
 * A section opens the way terminal output does: the command that produced it,
 * then the result. The command is decoration; the h2 carries the meaning.
 *
 *   $ ls events/
 *   Upcoming events
 */
export default function SectionHeading({
  command,
  title,
  id,
}: {
  command: string;
  title: string;
  id?: string;
}) {
  return (
    <div className="mb-10">
      <p aria-hidden="true" className="text-sm text-dim">
        $ {command}
      </p>
      <h2 id={id} className="phosphor-hot mt-2 font-display text-4xl leading-none md:text-5xl">
        {title}
      </h2>
    </div>
  );
}
