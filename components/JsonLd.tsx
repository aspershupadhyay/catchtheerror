// Structured data for search engines. JSON.stringify doesn't escape "<", so a "</script>" inside any string (a lesson
// title, say) could end the tag early: escape it, plus the two line separators (U+2028, U+2029) JSON allows but
// older JS didn't.
const LS = String.fromCharCode(0x2028);
const PS = String.fromCharCode(0x2029);

export default function JsonLd({ data }: { data: object }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c").split(LS).join("\\u2028").split(PS).join("\\u2029");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
