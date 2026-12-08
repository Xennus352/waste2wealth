/**
 * Fixed, purely decorative backdrop: a slow liquid aurora, soft light
 * ribbons and a very light film grain. No client JavaScript, no layout.
 */
export default function AuroraField() {
  return (
    <div className="aurora-field" aria-hidden="true">
      <div className="aurora-base" />
      <div className="aurora-blob aurora-blob-a" />
      <div className="aurora-blob aurora-blob-b" />
      <div className="aurora-blob aurora-blob-c" />
      <div className="aurora-ribbon" />
      <div className="aurora-grain" />
    </div>
  );
}
