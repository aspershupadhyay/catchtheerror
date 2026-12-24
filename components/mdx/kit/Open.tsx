/** What opens a chart large (components/reader/Lightbox.tsx). Over the whole of one you only look at; in the corner of one you can play
 *  with. It's part of the chart from the start, so nothing is added to a page after React has it. Hidden outside a lesson. */
export const Open = ({ says }: { says: string }) => <button type="button" className="open" aria-label={`Open the picture: ${says}`} />;
