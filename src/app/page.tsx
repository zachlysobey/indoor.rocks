import type { Metadata } from "next";
import Link from "next/link";
import { GymDetails } from "./climbing-gyms/GymDetails";
import { gymRoutes } from "./climbing-gyms/gymRoutes";
import ctaStyles from "./ctas.module.css";
import { featuredGym } from "./featuredGym";
import { getData } from "./getData";
import { gymSlug } from "./gymSlug";
import styles from "./page.module.css";

export const metadata: Metadata = {
  description:
    "Find an indoor climbing gym on the map, and the rest of climbing inside: shoes, home walls, holds, system boards, and climbing worth watching.",
  alternates: { canonical: "/" },
};

export default function Home() {
  const count = getData().climbingGyms.length;

  return (
    <main className={styles.main}>
      <p className={styles.intro}>
        Find somewhere to climb indoors, across the US and Canada: {count} climbing gyms on one map. Plus
        the rest of climbing inside — choosing shoes, building a home wall, buying holds, training on a system board, climbing
        worth watching, and climbers worth following.
      </p>

      <ul className={ctaStyles.ctas}>
        <li>
          <Link href={gymRoutes.index()}>
            <strong>Find a gym</strong>
            <span>Every gym on a map, by state or province, and by chain</span>
          </Link>
        </li>
        <li>
          <Link href="/climbing-shoes">
            <strong>Pick shoes</strong>
            <span>The big brands, how to choose a pair, and how to clean them</span>
          </Link>
        </li>
        <li>
          <Link href="/home-walls">
            <strong>Build a home wall</strong>
            <span>Communities and resources for a wall of your own</span>
          </Link>
        </li>
        <li>
          <Link href="/climbing-holds">
            <strong>Get holds</strong>
            <span>Where to get them, new or used, or how to make your own</span>
          </Link>
        </li>
        <li>
          <Link href="/system-boards">
            <strong>Train on a board</strong>
            <span>Kilter, Tension, MoonBoard and the other system boards</span>
          </Link>
        </li>
        <li>
          <Link href="/tv">
            <strong>Watch climbing</strong>
            <span>Competitions and YouTube channels worth your time</span>
          </Link>
        </li>
        <li>
          <Link href="/social">
            <strong>Follow climbers</strong>
            <span>Instagram accounts worth following, from pros to setters</span>
          </Link>
        </li>
      </ul>

      <section className={styles.featured}>
        <h2>Featured gym</h2>
        <h3>
          <Link href={gymRoutes.page(gymSlug(featuredGym))}>{featuredGym.name}</Link>
        </h3>
        <GymDetails gym={featuredGym} />
      </section>
    </main>
  );
}
