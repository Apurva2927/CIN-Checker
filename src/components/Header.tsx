export function Header() {
  return (
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Filesure home">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M16 3.5 28 10v12L16 28.5 4 22V10L16 3.5Z" fill="currentColor" />
            <path d="m10.7 16.2 3.4 3.4 7.3-7.4" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="brand-name">filesure<span>.</span></span>
        <span className="brand-divider" />
        <span className="brand-product">Business tools</span>
      </a>
      <div className="topbar-note">
        <span className="privacy-dot" />
        Private by design <span className="topbar-separator">·</span> No sign-up needed
      </div>
    </header>
  );
}