import { detectDirection } from "@/lib/bidi";
import BidiText from "./BidiText";

/** Why a question was turned down, in the admin's own words. The English label in
 *  front has no say in the direction: with it counted, an Arabic reason was laid out
 *  as an English sentence. */
export default function RejectionReason({
  reason,
  className,
  labelClassName,
}: {
  reason: string;
  className: string;
  labelClassName: string;
}) {
  const dir = detectDirection(reason);
  return (
    <p className={className} dir={dir}>
      <bdi className={labelClassName}>Reason:</bdi> <BidiText text={reason} dir={dir} />
    </p>
  );
}
