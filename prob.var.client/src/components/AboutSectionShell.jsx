import AboutSectionNav from './AboutSectionNav';
import './AboutSectionShell.css';

export default function AboutSectionShell({ title, lead, children, className = '' }) {
  return (
    <div className={`about-section ${className}`.trim()}>
      <header className="about-section-hero">
        <div className="container about-section-hero-inner">
          <AboutSectionNav />
          <h1 className="about-section-title">{title}</h1>
          {lead ? <p className="about-section-lead">{lead}</p> : null}
        </div>
      </header>
      <div className="about-section-main">
        <div className="container">{children}</div>
      </div>
    </div>
  );
}
