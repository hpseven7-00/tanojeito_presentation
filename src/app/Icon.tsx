/**
 * Ícone da fonte Material Symbols Rounded (carregada no index.html).
 * Uso: <Icon name="shopping_cart" /> — o nome do ícone vira o desenho pela fonte.
 * `fill` = ícone preenchido; `className` = classes extras (tamanho, cor).
 * aria-hidden: leitores de tela ignoram, porque é só decoração.
 */
export function Icon({ name, fill, className = '' }: { name: string; fill?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={`icon ${fill ? 'icon-fill' : ''} ${className}`}>
      {name}
    </span>
  );
}
