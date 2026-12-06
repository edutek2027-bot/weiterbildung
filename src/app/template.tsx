/** Wird bei jedem Seitenwechsel neu eingesetzt – so erscheint jede Seite sanft. */
export default function Vorlage({ children }: { children: React.ReactNode }) {
  return <div className="anim-seite">{children}</div>;
}
