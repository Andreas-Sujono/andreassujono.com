import { type Company, EXPERIENCE, PROJECT_TWO } from '../content';
import { select, useSelection } from '../journey/selection';
import { Choices } from './Choices';

export function ExperiencePanel() {
  const { company: selected } = useSelection();
  const company = selected === null ? null : EXPERIENCE.companies[selected];
  return (
    <div className="panel">
      {company ? (
        <CompanyDetails company={company} />
      ) : (
        <>
          <h2>{EXPERIENCE.title}</h2>
          <p>{EXPERIENCE.summary}</p>
        </>
      )}
      <Choices
        items={EXPERIENCE.companies.map(({ name }) => name)}
        logos={EXPERIENCE.companies.map(({ logo }) => logo)}
        selected={selected}
        onSelect={(index) => select({ company: index })}
      />
    </div>
  );
}

function CompanyDetails({ company }: { company: Company }) {
  const { name, logo, role, period, about, work } = company;
  const heading = [role, period].filter(Boolean).join(', ');
  const hasDetails = heading || about || work;
  return (
    <div aria-live="polite">
      <h2>
        <img className="company-logo" src={logo} alt={name} />
      </h2>
      {heading && <p className="role">{heading}</p>}
      {about && <p>{about}</p>}
      {work && <p>{work}</p>}
      {!hasDetails && <p>Ask me about this one.</p>}
    </div>
  );
}

export function BearonPanel() {
  const { product: selected } = useSelection();
  const { products } = PROJECT_TWO;
  const product = products.find(({ id }) => id === selected);
  return (
    <div className="panel">
      {product && <p className="eyebrow">{PROJECT_TWO.title}</p>}
      <h2 aria-live="polite">{product?.name ?? PROJECT_TWO.title}</h2>
      <p>{product?.summary ?? PROJECT_TWO.summary}</p>
      <Choices
        items={products.map(({ name }) => name)}
        selected={product ? products.indexOf(product) : null}
        onSelect={(index) => select({ product: index === null ? null : products[index].id })}
      />
      <a className="button" href={PROJECT_TWO.url} target="_blank" rel="noreferrer">
        Visit Bearon Studio
      </a>
    </div>
  );
}
