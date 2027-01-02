import React from 'react';
import { useCMS } from '../../context/CMSContext';
import { Link } from 'react-router-dom';
import { HOME_CHAPTERS, resolveHomeHero } from '../../data/homeOverview.mjs';
import './Home.css';

const Home: React.FC = () => {
  const { content } = useCMS();
  const hero = resolveHomeHero(content?.hero);
  return (
    <div className="somniel-home" data-testid="somniel-home">
      <section className="home-masthead" aria-labelledby="home-title">
        <div className="home-editorial">
          <p className="home-kicker">Somniel Holdings LLC</p>
          <h1 id="home-title">{hero.title}</h1>
          <p className="home-lede">{hero.subtitle}</p>
          <Link className="home-primary" to="/subsidiaries">{hero.cta}<span aria-hidden="true">↗</span></Link>
        </div>
        <figure className="home-crest-plate" aria-label="Somniel crest">
          <span className="home-plate-label" aria-hidden="true">SOMNIEL</span>
          <div className="home-crest-frame">
            <img className="home-crest" data-testid="somniel-home-logo" src={import.meta.env.BASE_URL + 'brand/somniel.png'} alt="Somniel crest" width={829} height={1201} fetchPriority="high" decoding="async" />
          </div>
          <figcaption>Technology · Creation · Stewardship</figcaption>
        </figure>
      </section>
      <section className="home-chapters" aria-labelledby="home-chapters-title">
        <div className="home-chapters-heading"><h2 id="home-chapters-title">Explore Somniel</h2><span aria-hidden="true">I — III</span></div>
        <div className="home-chapter-list">
          {HOME_CHAPTERS.map(chapter => (
            <Link className="home-chapter" key={chapter.route} to={'/' + chapter.route}>
              <span className="home-chapter-number" aria-hidden="true">{chapter.number}</span>
              <span className="home-chapter-copy"><strong>{chapter.title}</strong><span>{chapter.description}</span></span>
              <span className="home-chapter-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
export default Home;
