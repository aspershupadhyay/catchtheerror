from playwright.sync_api import sync_playwright

LOOK = """() => {
  const name = (e) => (e.labels?.[0] ?? e).innerText.trim();
  const text = [...document.querySelectorAll("h1, p, li")]
    .map((e) => e.innerText.replace(/\\s+/g, " ").trim()).filter(Boolean);
  const use = [...document.querySelectorAll("a, button, input")];
  const list = use.map((e) =>
    e.tagName === "INPUT" ? `field "${name(e)}", now "${e.value}"`
    : `${e.tagName === "A" ? "link" : "button"} "${name(e)}"`);
  const some = (input) => use.filter((e) => (e.tagName === "INPUT") === input);
  return [text.join("\\n") + "\\n\\nYou can use:\\n" + list.join("\\n"),
          some(false).map(name), some(true).map(name)];
}"""

class Browser:
    def __init__(self, address):
        self.play = sync_playwright().start()
        self.chrome = self.play.chromium.launch()
        self.page = self.chrome.new_page()
        self.page.goto(address)

    def look(self):
        """the page as text, what can be clicked, and what can be filled in"""
        self.page.wait_for_timeout(150)
        return self.page.evaluate(LOOK)

    def click(self, name):
        button = self.page.get_by_role("button", name=name, exact=True)
        link = self.page.get_by_role("link", name=name, exact=True)
        button.or_(link).first.click(timeout=2000)

    def write(self, field, text):
        self.page.get_by_label(field, exact=True).fill(text, timeout=2000)

    def close(self):
        self.chrome.close()
        self.play.stop()
