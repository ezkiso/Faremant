import Image from 'next/image';
import { cn } from '@/lib/utils';

type BrandLogoProps = {
  /** `light` se usa sobre fondos azul marino: el isotipo va sobre una pieza blanca. */
  variant?: 'default' | 'light';
  showTagline?: boolean;
  className?: string;
};

/**
 * Logotipo FAREMANT SPA: isotipo oficial (cruz médica + engranaje + llave) y
 * nombre en texto real para mantener nitidez y accesibilidad.
 */
export function BrandLogo({ variant = 'default', showTagline = true, className }: BrandLogoProps) {
  const isLight = variant === 'light';
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <span
        className={cn(
          'relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden',
          isLight ? 'rounded-xl bg-white p-1' : '',
        )}
      >
        <Image
          src="/brand/logo-faremant.jpg"
          alt=""
          width={150}
          height={150}
          className="h-full w-full object-contain"
          priority
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="flex items-baseline gap-1.5">
          <span
            className={cn(
              'font-display text-[1.65rem] font-bold tracking-wide',
              isLight ? 'text-white' : 'text-navy',
            )}
          >
            FAREMANT
          </span>
          <span
            className={cn(
              'font-display text-sm font-semibold tracking-[0.2em]',
              isLight ? 'text-brand-200' : 'text-brand',
            )}
          >
            SPA
          </span>
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1 hidden text-[10px] font-medium tracking-wide sm:block',
              isLight ? 'text-brand-200' : 'text-steel',
            )}
          >
            Soluciones que mantienen la salud
          </span>
        )}
      </span>
    </span>
  );
}
