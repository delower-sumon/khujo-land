import { Asterisk } from "./Icons";

export function Header() {
  return (
    <header className="masthead" data-inview>
      <a className="brand fade-in" href="#top" aria-label="খোঁজো — Khujo.bd">
        <span className="brand-bn">খোঁজো</span>
        <Asterisk className="brand-star" />
        <span className="brand-en">Khujo.bd</span>
      </a>
    </header>
  );
}
