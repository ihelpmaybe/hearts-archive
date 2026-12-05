/** Library FAQ foot — peeled from LibraryPage. */
import { FaqPanel } from "../FaqPanel";
import { MascotMark } from "../MascotMark";

type Props = {
  showMascot: boolean;
  faqOnly: boolean;
};

export function LibraryFoot({ showMascot, faqOnly }: Props) {
  return (
    <div className={faqOnly ? "library-foot library-foot--faq-only" : "library-foot"}>
      {showMascot && <MascotMark />}
      <FaqPanel />
    </div>
  );
}
