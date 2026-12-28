const BLOCKS = [0, 1, 2, 3, 4, 5];

export function LoadingScreen({ loading }: { loading: boolean }) {
  return (
    <div className="loading" data-loading={loading}>
      <p role="status">{loading ? 'Loading' : ''}</p>
      <div className="loading-blocks" aria-hidden="true">
        {BLOCKS.map((block) => (
          <span key={block} style={{ animationDelay: `${block * 150}ms` }} />
        ))}
      </div>
    </div>
  );
}
