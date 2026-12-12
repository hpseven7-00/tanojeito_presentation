/** Ícone da fonte Material Symbols Rounded (carregada no index.html). */
export function Icon({ name, fill, className = '' }: { name: string; fill?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={`icon ${fill ? 'icon-fill' : ''} ${className}`}>
      {name}
    </span>
  );
}
