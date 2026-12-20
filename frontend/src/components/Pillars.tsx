import { Crosshair } from './Micro';
import { pillars } from '@/lib/site';

/** The three things the club does, as a ruled 3-column module row. Used on Home and About. */
export default function Pillars({ className = '' }: { className?: string }) {
  return (
    <ul className={`grid border-t border-chalk/25 md:grid-cols-3 ${className}`}>
      {pillars.map((p) => (
        <li
          key={p.title}
          className="relative border-b border-chalk/25 py-6 md:border-b-0 md:border-l md:px-6 md:py-8 md:first:border-l-0 md:first:pl-0"
        >
          <div className="micro flex items-center justify-between text-graphite">
            <span>module/{p.tag}</span>
            <Crosshair className="h-3 w-3 text-chalk" />
          </div>
          <h3 className="wide mt-10 text-2xl font-bold tracking-tight">{p.title}</h3>
          <p className="mt-3 max-w-sm leading-relaxed text-chalk/80">{p.body}</p>
        </li>
      ))}
    </ul>
  );
}
