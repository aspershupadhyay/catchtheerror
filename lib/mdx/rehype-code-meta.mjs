// Keeps a code fence's meta (```python file=softmax.py mark=4) on the rendered <code> as data-meta, so the code box can
// show a file name and marked lines. MDX drops it otherwise.
export default function rehypeCodeMeta() {
  const walk = (node) => {
    if (node.type === "element" && node.tagName === "code" && node.data?.meta) {
      node.properties = { ...node.properties, dataMeta: node.data.meta };
    }
    for (const child of node.children ?? []) walk(child);
  };
  return (tree) => walk(tree);
}
