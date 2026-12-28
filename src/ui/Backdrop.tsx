import { Component, lazy, type ReactNode, Suspense, useState } from 'react';

const FONT_TIMEOUT_MS = 3000;
const SIGN_GLYPHS = 'らーめんゲームセンターくま喫茶あんどれあすAZaz09';

// Signs are drawn on canvas, so the sign font has to be ready before the scene mounts.
const fontReady = () =>
  Promise.race([
    document.fonts.load('16px "Dela Gothic One"', SIGN_GLYPHS).catch(() => undefined),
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

export function Backdrop({ onError }: { onError: () => void }) {
  const [ready, setReady] = useState(false);
  return (
    <div className="backdrop" data-ready={ready} aria-hidden="true">
      <SceneBoundary onError={onError}>
        <Suspense fallback={null}>
          <Scene onReady={() => setReady(true)} />
        </Suspense>
      </SceneBoundary>
    </div>
  );
}
