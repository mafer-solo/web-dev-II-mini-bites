// Header: shows my Little Bites by ETJ logo, the app name and the tagline.
// The brand name and tagline now match the words on my logo.
// The logo was added after peer feedback, so the top of the page identifies my brand.
// keeping the same colours as the logo and making it smaller on phones."

export default function Header() {
  return (
    <header className="header">
      <div className="header__inner">
        <img
          className="header__logo"
          src="/images/logo.png"
          alt="Little Bites by ETJ logo"
          width="180"
          height="180"
        />
        {/* The text is grouped so it can sit next to the logo on bigger screens */}
        <div className="header__text">
          <p className="header__brand">Little Bites by ETJ</p>
          <h1 className="header__title">Mini Bites</h1>
          <p className="header__tagline">Small bites, big moments – catering for parties and events</p>
        </div>
      </div>
    </header>
  );
}