import type { RefObject } from 'react';
import { CONTACT, EXPERIENCE, PROFILE, PROJECT_ONE, PROJECT_TWO } from '../content';

export function QuickView({ dialogRef }: { dialogRef: RefObject<HTMLDialogElement | null> }) {
  return (
    <dialog ref={dialogRef} className="quick-view" aria-labelledby="quick-view-title">
      <form method="dialog">
        <button type="submit" className="close">
          Close
        </button>
      </form>
      <h2 id="quick-view-title">
        {PROFILE.firstName} {PROFILE.lastName}
      </h2>
      <p>{PROFILE.role}</p>

      <h3>{EXPERIENCE.title}</h3>
      <p>{EXPERIENCE.summary}</p>
      <ul className="companies">
        {EXPERIENCE.companies.map(({ name, logo, role }) => (
          <li key={name}>
            <img src={logo} alt={name} />
            {role}
          </li>
        ))}
      </ul>

      <h3>{PROJECT_ONE.title}</h3>
      <p>{PROJECT_ONE.summary}</p>

      <h3>
        <a href={PROJECT_TWO.url} target="_blank" rel="noreferrer">
          {PROJECT_TWO.title}
        </a>
      </h3>
      <p>{PROJECT_TWO.summary}</p>

      <h3>Contact</h3>
      <ul className="contacts">
        {CONTACT.links.map(({ label, url }) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noreferrer">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </dialog>
  );
}
