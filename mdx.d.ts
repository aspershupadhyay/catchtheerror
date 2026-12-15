// Every lesson is an .mdx file that exports its metadata alongside its content.
declare module "*.mdx" {
  import type { MDXProps } from "mdx/types";
  import type { LessonMeta } from "@/lib/lessons";
  export const meta: LessonMeta;
  export default function MDXContent(props: MDXProps): React.JSX.Element;
}
