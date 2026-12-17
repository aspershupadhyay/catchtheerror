import Shell from "@/components/studio/Shell";

// Every signed-in studio screen shares one shell (the rail, who's signed in, the library), set here once so it stays
// mounted as you move between screens: nothing is fetched or drawn twice.
export default function StudioShell({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
