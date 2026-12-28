import { Component, lazy, type ReactNode, Suspense } from 'react';

const FONT_TIMEOUT_MS = 3000;
const SIGN_GLYPHS = 'らーめんゲームセンターくま喫茶あんどれあすAZaz09';

// Signs are drawn on canvas, so fonts have to be ready before the scene mounts.
const fontReady = () =>
  Promise.race([
    Promise.allSettled([
      document.fonts.load('16px "Dela Gothic One"', SIGN_GLYPHS),
      document.fonts.load('700 16px "M PLUS Rounded 1c"'),
    ]),
    new Promise((resolve) => window.setTimeout(resolve, FONT_TIMEOUT_MS)),
  ]);

const Scene = lazy(async () => {
  const [scene] = await Promise.all([import('../scene/Scene'), fontReady()]);
  return scene;
});

export function supportsWebGL() {
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type BackdropProps = { onReady: () => void; onError: () => void };

export function Backdrop({ onReady, onError }: BackdropProps) {
  return (
    <div className="backdrop" aria-hidden="true">
      <SceneBoundary onError={onError}>
        <Suspense fallback={null}>
          <Scene onReady={onReady} />
        </Suspense>
      </SceneBoundary>
    </div>
  );
}
