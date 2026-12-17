import type { Metadata } from "next";
import styles from "./lab.module.css";
export const metadata: Metadata = { title: "React Streaming Lab", description: "One catalog. Two loading strategies. An independent experiment in useEffect and server response streaming." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={styles.body}><a href="#main" className={styles.skip}>Skip to content</a><header className={styles.header}><a className={styles.brand} href="/"><span className={styles.logo} aria-hidden="true">≈</span> React Streaming Lab</a><span className={styles.headerNote}>An independent React experiment</span></header>{children}<footer className={styles.footer}><span>Built to explore, not to declare a winner.</span><span>React · Next.js · HTTP streaming</span></footer></body></html>;
}
