import { Marked } from "@/components/Pen";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="hero wrap" style={{ paddingTop: "18vh" }}>
      <p className="kicker">404</p>
      <h1 className="drawn">
        We caught an <Marked kind="circle"><em>error</em></Marked>.
      </h1>
      <p className="lede">This page doesn&rsquo;t exist. The rest of the site does.</p>
      <div className="ctas">
        <a className="btn btn-ink" href="/">Back to the start</a>
      </div>
    </main>
  );
}
