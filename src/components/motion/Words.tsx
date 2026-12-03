/** Splits text into masked words so they can rise in one by one. Screen readers get the plain sentence. */
export function Words({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((w, i) => (
          <span key={i}>
            <span className="w"><span>{w}</span></span>{" "}
          </span>
        ))}
      </span>
    </span>
  );
}
