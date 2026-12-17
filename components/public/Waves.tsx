import { cn } from '@/lib/utils';

type WaveDividerProps = {
  /** El color del texto (`text-white`, `text-clinical`, `text-navy`) define la sección que continúa. */
  className?: string;
  /** Voltea la onda verticalmente (para usarla en el borde superior de una sección). */
  flip?: boolean;
  /** Prefijo para los ids del degradado SVG (evita colisiones si hay varias ondas). */
  idPrefix?: string;
};

/**
 * Divisor de ondas azules en degradado, característico de las piezas gráficas
 * de FAREMANT SPA. Dibuja dos olas translúcidas (azul corporativo → celeste) y
 * una base sólida con `currentColor` que enlaza sin costuras con la sección siguiente.
 */
export function WaveDivider({ className, flip = false, idPrefix = 'wd' }: WaveDividerProps) {
  const gradientId = `${idPrefix}-gradient`;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      className={cn('block h-14 w-full sm:h-20 lg:h-28', flip && 'rotate-180', className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0055B8" />
          <stop offset="0.55" stopColor="#2F7BD1" />
          <stop offset="1" stopColor="#7DB6F5" />
        </linearGradient>
      </defs>
      <path
        d="M0,96 C240,40 480,40 720,88 C960,136 1200,136 1440,72 L1440,160 L0,160 Z"
        fill={`url(#${gradientId})`}
        fillOpacity="0.35"
      />
      <path
        d="M0,120 C280,70 520,70 760,108 C1000,146 1240,140 1440,100 L1440,160 L0,160 Z"
        fill={`url(#${gradientId})`}
        fillOpacity="0.75"
      />
      <path
        d="M0,142 C300,108 560,108 800,134 C1040,160 1260,156 1440,130 L1440,160 L0,160 Z"
        fill="currentColor"
      />
    </svg>
  );
}

type HeroWavesProps = {
  className?: string;
  idPrefix?: string;
};

/** Ondas decorativas de gran formato para fondos de héroe y bloques de llamada a la acción. */
export function HeroWaves({ className, idPrefix = 'hw' }: HeroWavesProps) {
  const a = `${idPrefix}-a`;
  const b = `${idPrefix}-b`;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 700"
      preserveAspectRatio="xMidYMax slice"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    >
      <defs>
        <linearGradient id={a} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#0055B8" stopOpacity="0.05" />
          <stop offset="1" stopColor="#0055B8" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={b} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#7DB6F5" stopOpacity="0.08" />
          <stop offset="1" stopColor="#0055B8" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <path
        d="M0,500 C320,400 560,620 900,500 C1160,410 1320,290 1440,210 L1440,700 L0,700 Z"
        fill={`url(#${a})`}
      />
      <path
        d="M0,590 C360,490 620,690 960,580 C1200,500 1340,390 1440,330 L1440,700 L0,700 Z"
        fill={`url(#${b})`}
      />
    </svg>
  );
}
