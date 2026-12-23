import type { Lesson } from "@/lib/courses";
import { drawingsOf } from "@/lib/drawings/files";
import { Drawn } from "@/components/mdx/kit/Drawing";
import { lessonPicture } from "@/lib/pictures/lesson";

/** A lesson's picture, under its title. It opens large when it's pressed (components/reader/Reader.tsx). */
export default function Picture({ lesson }: { lesson: Lesson }) {
  const hero = drawingsOf(lesson.slug)?.hero;
  if (hero) return <Drawn spec={hero} name={`${lesson.slug}/hero`} />;
  const { box, inner } = lessonPicture(lesson);
  return (
    <figure className="rd-fig" data-cap={lesson.picture}>
      <div className="pic">
        <svg className="sketch now" viewBox={box} aria-hidden="true" dangerouslySetInnerHTML={{ __html: inner }} />
        {/* over the picture, not round it: the words in a drawing aren't the button's name */}
        <button type="button" className="open" aria-label={`Open the picture: ${lesson.title}`} />
      </div>
      <figcaption>{lesson.picture}</figcaption>
    </figure>
  );
}
