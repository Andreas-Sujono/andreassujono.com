import { type ReactNode, useRef, useState } from 'react';
import { CONTACT, PROFILE } from './content';
import { STOPS, type StopId } from './journey/journey';
import { useJourney, useReducedMotion } from './journey/useJourney';
import { ArcadePanel, ArcadeScreen } from './ui/ArcadePanel';
import { Backdrop, supportsWebGL } from './ui/Backdrop';
import { LoadingScreen } from './ui/LoadingScreen';
import { QuickView } from './ui/QuickView';
import { BearonPanel, ExperiencePanel } from './ui/ShopPanels';

export function App() {
  const mainRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reducedMotion = useReducedMotion();
  const [hasScene, setHasScene] = useState(supportsWebGL);
  const [sceneReady, setSceneReady] = useState(false);
  const loading = hasScene && !sceneReady;
  const { active, goTo, jumping } = useJourney(mainRef, reducedMotion || !hasScene);
  const openQuickView = () => dialogRef.current?.showModal();

  const panels: Record<StopId, ReactNode> = {
    start: (
      <div className="hero">
        <h1>
          <span>{PROFILE.firstName}</span> <span>{PROFILE.lastName}</span>
        </h1>
        <p>
          {PROFILE.role}. {PROFILE.intro}
        </p>
        <p className="hint">
          <span aria-hidden="true">▼</span> Scroll to walk
        </p>
      </div>
    ),
    ramen: <ExperiencePanel />,
    arcade: <ArcadePanel inlineDemo={!hasScene} />,
    cafe: <BearonPanel />,
    shrine: (
      <div className="panel">
        <h2>{CONTACT.title}</h2>
        <p>{CONTACT.summary}</p>
        <ul className="links">
          {CONTACT.links.map(({ label, url }) => (
            <li key={url}>
              <a className="button" href={url} target="_blank" rel="noreferrer">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    ),
  };

  return (
    <>
      <LoadingScreen loading={loading} />
      {hasScene && (
        <Backdrop onReady={() => setSceneReady(true)} onError={() => setHasScene(false)} />
      )}
      {hasScene && STOPS[active]?.id === 'arcade' && <ArcadeScreen />}

      <header className="topbar" inert={loading}>
        <nav aria-label="Street stops">
          <ol className="line">
            {STOPS.map((stop, i) => (
              <li key={stop.id}>
                <button
                  type="button"
                  aria-label={stop.label}
                  aria-current={active === i ? 'step' : undefined}
                  onClick={() => goTo(i)}
                >
                  <span className="dot" aria-hidden="true" />
                  <span className="line-label">{stop.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <button type="button" className="quick" onClick={openQuickView}>
          Quick view
        </button>
      </header>

      <main ref={mainRef} inert={loading}>
        {STOPS.map((stop, i) => (
          <section
            key={stop.id}
            id={stop.id}
            aria-label={stop.label}
            style={{ height: `${stop.units * 100}svh` }}
          >
            <div
              className={`stage stage-${stop.id}`}
              data-active={active === i}
              onFocus={() => {
                if (active !== i && !jumping) goTo(i);
              }}
            >
              {panels[stop.id]}
            </div>
          </section>
        ))}
      </main>

      <div className="curtain" data-shown={jumping} aria-hidden="true" />
      <QuickView dialogRef={dialogRef} />
    </>
  );
}
