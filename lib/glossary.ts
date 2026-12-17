// The glossary: one plain sentence per term, then a second if it needs it. `lesson` points at the lesson that teaches
// the idea properly, when there is one.
export type Term = { term: string; id: string; also?: string; def: string; area: "AI" | "Web" | "General"; lesson?: string };

const T = (term: string, area: Term["area"], def: string, extra: { also?: string; lesson?: string } = {}): Term => ({
  term,
  id: term.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  area,
  def,
  ...extra,
});

export const TERMS: readonly Term[] = [
  T("Agent", "AI", "A model run in a loop with tools, so it can take actions, see the results and decide what to do next, instead of only replying once.", { lesson: "compounding-errors" }),
  T("API", "General", "A defined way for one program to ask another for data or actions. Most are a set of web addresses that answer in a structured format such as JSON.", { also: "application programming interface", lesson: "http-basics" }),
  T("Benchmark", "AI", "A fixed set of tasks used to compare models with a single score. The score only means something once you know what was tested and how it was marked.", { lesson: "read-a-benchmark" }),
  T("Cache", "Web", "A stored copy of an answer, kept so it doesn't have to be fetched or worked out again. Browsers, servers and networks in between all keep them."),
  T("Contamination", "AI", "When a benchmark's questions or answers were in a model's training data. The model may be remembering the test, which inflates its score.", { lesson: "read-a-benchmark" }),
  T("Context window", "AI", "The most text a model can take in at once, counted in tokens. It includes your prompt, any documents and the model's own reply.", { lesson: "tokens" }),
  T("Cookie", "Web", "A small piece of data a site asks your browser to store and send back with later requests. It's how a site remembers you between pages.", { lesson: "http-basics" }),
  T("DNS", "Web", "The system that turns a name such as example.com into the numeric address computers use to find each other.", { also: "Domain Name System", lesson: "url-to-page" }),
  T("DOM", "Web", "The tree of objects a browser builds from a page's HTML. Scripts read and change it, and the browser redraws the page to match.", { also: "Document Object Model", lesson: "url-to-page" }),
  T("Embedding", "AI", "A list of numbers that stands for a piece of text, arranged so that texts with similar meanings end up close together. It's what makes search by meaning possible."),
  T("Fine-tuning", "AI", "Training an existing model a little further on a smaller, specific set of examples, so it gets better at one kind of task."),
  T("Hallucination", "AI", "A fluent, confident answer that is false or unsupported. The model is producing likely-sounding text, and likely is not the same as true."),
  T("HTTP", "Web", "The request-and-response rules browsers, apps and servers use to talk. One side asks, the other answers with a status code and, usually, some content.", { also: "Hypertext Transfer Protocol", lesson: "http-basics" }),
  T("Idempotent", "General", "Describes an action that gives the same result whether you do it once or several times. It's what makes a failed request safe to retry.", { lesson: "http-basics" }),
  T("Inference", "AI", "Running a trained model to get an output. It's the part you pay for per request, as opposed to training, which happens once."),
  T("IP address", "Web", "The number that identifies a device on a network, such as 203.0.113.10. Domain names exist so people don't have to remember these.", { lesson: "url-to-page" }),
  T("Latency", "General", "The delay between asking for something and starting to get it. On the web it's mostly distance and the number of round trips.", { lesson: "url-to-page" }),
  T("Logit", "AI", "A model's raw score for one option, before it's turned into a chance. Logits can be any number, negative included; softmax turns a list of them into chances that add up to 1.", { lesson: "softmax" }),
  T("Prompt injection", "AI", "Text inside something a model reads (a web page, a file, an email) that the model follows as if its user had typed it.", { lesson: "prompt-injection" }),
  T("RAG", "AI", "Looking up relevant documents first and handing them to the model along with the question, so the answer can draw on them.", { also: "retrieval-augmented generation" }),
  T("Saturation", "AI", "When the best models all score near the top of a benchmark, so it can no longer tell them apart.", { lesson: "read-a-benchmark" }),
  T("Softmax", "AI", "The function that turns a list of scores into chances that add up to 1: raise e to each score, then divide each result by their total.", { lesson: "softmax" }),
  T("Status code", "Web", "The three-digit number at the start of every HTTP response. The first digit says what happened: 2 worked, 3 look elsewhere, 4 the request was wrong, 5 the server failed.", { lesson: "http-basics" }),
  T("Temperature", "AI", "A setting that controls how much randomness a model uses when choosing the next token. Lower is more predictable, higher is more varied.", { lesson: "softmax" }),
  T("TLS", "Web", "The protocol that encrypts a connection and lets a server prove who it is. It's the s in https.", { also: "Transport Layer Security", lesson: "url-to-page" }),
  T("Token", "AI", "A chunk of text from a model's fixed vocabulary: a word, part of a word, or punctuation. Models read, write and are billed in tokens.", { lesson: "tokens" }),
  T("Tokenizer", "AI", "The program that cuts text into tokens and swaps each one for a number before the model sees it.", { lesson: "tokens" }),
  T("URL", "Web", "A web address. It says how to connect (the scheme), who to connect to (the host) and what to ask for (the path and query).", { also: "Uniform Resource Locator", lesson: "url-to-page" }),
];
