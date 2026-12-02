import GithubImage from "../assets/img/github.png";
import TwitterImage from "../assets/img/twitter.png";

const Layout = ({ children }) => {
  return (
    <>
      <header className="topbar">
        <h1 className="topbar__title">Character Animation Combiner</h1>
        <nav className="topbar__links">
          <a
            className="topbar__link"
            rel="noopener noreferrer"
            href="https://github.com/nilooy/character-animation-combiner"
            target="_blank"
            aria-label="GitHub repository"
          >
            <img src={GithubImage} alt="" width="26" height="26" />
          </a>
          <a
            className="topbar__link"
            rel="noopener noreferrer"
            href="https://twitter.com/nil_ooy"
            target="_blank"
            aria-label="Twitter profile"
          >
            <img src={TwitterImage} alt="" width="26" height="26" />
          </a>
        </nav>
      </header>

      {children}
    </>
  );
};

export default Layout;
