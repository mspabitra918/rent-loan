import { site } from "@/config/site";

/** The tracking number: a tap-to-call link once supplied, plain text until then. */
export function PhoneLink({
  className = "link",
  prefix = "",
}: {
  className?: string;
  prefix?: string;
}) {
  const { display, e164 } = site.phone;
  const text = `${prefix}${display}`;
  return e164 ? (
    <a href={`tel:${e164}`} className={className}>
      {text}
    </a>
  ) : (
    <span className={className}>{text}</span>
  );
}
