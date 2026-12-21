import dark from './mesx-dark.webp';
import light from './mesx-light.webp';

/*
 * The formal MES X logo (the same mark the opening film lands on).
 * on="light" for light backgrounds (dark ink), on="dark" for dark backgrounds (cream ink),
 * on="auto" shows whichever fits the section under the nav (see useTones: nav[data-dark]).
 */
export default function MesxLogo({ on = 'light', className = '', alt = 'MES X 2027' }) {
  if (on === 'auto') {
    return (
      <span className={`mesx-logo mesx-auto ${className}`}>
        <img className="mesx-on-light" src={dark} alt={alt} width="894" height="240" />
        <img className="mesx-on-dark" src={light} alt="" aria-hidden="true" width="747" height="218" />
      </span>
    );
  }
  return on === 'dark'
    ? <img className={`mesx-logo ${className}`} src={light} alt={alt} width="747" height="218" />
    : <img className={`mesx-logo ${className}`} src={dark} alt={alt} width="894" height="240" />;
}
