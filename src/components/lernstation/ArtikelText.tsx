import { absaetze } from "@/lib/text";
import { cx } from "../ui";

/** Der Artikeltext in gut lesbarer Zeitungsschrift. */
export function ArtikelText({ text, klein }: { text: string; klein?: boolean }) {
  return (
    <div className={cx("artikeltext font-serif", klein ? "text-base" : "text-[1.0625rem]")}>
      {absaetze(text).map((p, i) => (
        <p key={i} className={cx(i === 0 && !klein && "font-medium")}>
          {p}
        </p>
      ))}
    </div>
  );
}
