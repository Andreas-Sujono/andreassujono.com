import { useCallback } from 'react';
import { PROJECT_ONE } from '../content';
import { screenFrame } from '../journey/screenFrame';
import { stepMachine, useSelection, wrapIndex } from '../journey/selection';
import { DEMOS } from './demos';

const { machines } = PROJECT_ONE;

function useMachine() {
  const { machine } = useSelection();
  const index = wrapIndex(machine, machines.length);
  return { index, ...machines[index] };
}

export function ArcadePanel({ inlineDemo }: { inlineDemo: boolean }) {
  const { index, id, name, summary } = useMachine();
  return (
    <div className="panel">
      <p className="eyebrow">{PROJECT_ONE.title}</p>
      <h2 aria-live="polite">{name}</h2>
      <p>{summary}</p>
      {inlineDemo && <div className="inline-screen">{DEMOS[id]()}</div>}
      <div className="stepper">
        <button
          type="button"
          className="button"
          aria-label="Previous machine"
          onClick={() => stepMachine(-1)}
        >
          ◀
        </button>
        <span>
          {index + 1} / {machines.length}
        </span>
        <button
          type="button"
          className="button"
          aria-label="Next machine"
          onClick={() => stepMachine(1)}
        >
          ▶
        </button>
        {!inlineDemo && <span className="tip">or drag them</span>}
      </div>
    </div>
  );
}

// Sits exactly over the 3D cabinet's screen. ScreenTracker in the scene positions it.
export function ArcadeScreen() {
  const { id, name } = useMachine();
  const attach = useCallback((element: HTMLDivElement | null) => {
    screenFrame.element = element;
  }, []);
  return (
    <div ref={attach} className="arcade-screen" data-shown="false" role="img" aria-label={name}>
      <div key={id} className="arcade-demo">
        {DEMOS[id]()}
      </div>
    </div>
  );
}
