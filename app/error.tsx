"use client";
import styles from "./lab.module.css";
export default function ErrorPage() {
  return <main id="main" className={styles.main}><div role="alert" className={styles.error}><h1>Something interrupted the experiment</h1><p>Please reload the page to try again, or return to the experiment setup.</p><a href="/">Return to setup</a></div></main>;
}
