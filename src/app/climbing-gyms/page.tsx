import type { Metadata } from "next";
import Link from "next/link";
import { getData } from "../getData";
import { gymRoutes } from "./gymRoutes";
import ctaStyles from "../ctas.module.css";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Climbing Gyms · indoor.rocks",
  description:
    "Browse indoor climbing gyms on a map, in one list by state or province, or by chain.",
  alternates: { canonical: gymRoutes.index() },
};

// The gyms' landing page: a way into each view of them.
export default function ClimbingGymsPage() {
  const count = getData().climbingGyms.length;

  return (
    <main className={styles.content}>
      <h2>Climbing gyms</h2>
      <p className={styles.lede}>{count} indoor climbing gyms, and counting.</p>
      <ul className={ctaStyles.ctas}>
        <li>
          <Link href={gymRoutes.map()}>
            <strong>Map</strong>
            <span>Every gym on a map, with a list by state or province alongside</span>
          </Link>
        </li>
        <li>
          <Link href={gymRoutes.list()}>
            <strong>List</strong>
            <span>Every gym at a glance, by state or province, on one page</span>
          </Link>
        </li>
        <li>
          <Link href={gymRoutes.chains()}>
            <strong>Chains</strong>
            <span>Every chain, biggest first, with its gyms</span>
          </Link>
        </li>
      </ul>
    </main>
  );
}
