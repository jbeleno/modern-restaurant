import { WIDE } from '../../lib/media';
import tableWide from './images/mesa-vacia-ancha.avif';
import table from './images/mesa-vacia.avif';

interface EmptyTableProps {
  className: string | undefined;
  /** El recorte apaisado también en el móvil. */
  isAlwaysWide?: boolean;
}

/** La mesa de la portada, ya sin nada encima. */
export function EmptyTable({ className, isAlwaysWide = false }: EmptyTableProps) {
  return (
    <picture>
      <source media={isAlwaysWide ? 'all' : WIDE} srcSet={tableWide} width={2400} height={785} />
      <img className={className} src={table} width={1100} height={762} loading="lazy" alt="" />
    </picture>
  );
}
