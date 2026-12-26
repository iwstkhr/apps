import type { ReactNode } from 'react';
import sizes from '../../assets/guide/sizes.json';
import { useLanguage } from '../../lib/i18n';
import { Card } from '../ui';

/**
 * Building blocks of the guide page. The screenshots were taken with sample data for each display language
 * and can be retaken with `pnpm run guide:capture` (frontend/scripts/capture-guide.mjs).
 * Retake them whenever the UI's appearance changes.
 */

const images = import.meta.glob<string>('../../assets/guide/*/*.png', {
  eager: true,
  import: 'default',
});

type ScreenshotName = keyof (typeof sizes)['ja'];

/**
 * A screenshot for the display language. Width and height are the CSS pixels written to sizes.json
 * at capture time (half of the 2x image, to prevent layout shift).
 */
export function Screenshot({
  name,
  alt,
  caption,
}: {
  name: ScreenshotName;
  alt: string;
  caption?: string;
}) {
  const language = useLanguage();
  const src = images[`../../assets/guide/${language}/${name}.png`];
  const { width, height } = sizes[language][name];
  return (
    <figure className="space-y-2">
      {/* On smartphones the image is scaled down and hard to read, so tapping opens it at full size */}
      <a href={src} target="_blank" rel="noopener noreferrer" className="block">
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          className="h-auto w-full rounded-lg bg-slate-100 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700"
        />
      </a>
      {caption && (
        <figcaption className="text-center text-xs text-slate-500 dark:text-slate-400">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function Step({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="space-y-3">
      <h3 className="flex items-center gap-2 text-base font-bold">
        <span
          aria-hidden="true"
          className="flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs text-white tabular-nums"
        >
          {number}
        </span>
        {title}
      </h3>
      <div className="space-y-3 text-sm leading-relaxed text-slate-700 sm:pl-8 dark:text-slate-300">
        {children}
      </div>
    </li>
  );
}

export function Bullets({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1 pl-5">{children}</ul>;
}

/** Numbered instructions for one role. The table of contents links to id. */
export function GuideSection({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <Card className="space-y-6">
      <div>
        <h2 id={id} className="scroll-mt-6 text-lg font-bold">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{lead}</p>
      </div>
      <ol className="space-y-10">{children}</ol>
    </Card>
  );
}
