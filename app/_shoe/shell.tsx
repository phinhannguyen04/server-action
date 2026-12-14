import { Montserrat } from "next/font/google";
import Link from "next/link";
import styles from "./shoe.module.css";

const montserrat = Montserrat({ subsets: ["latin", "vietnamese"] });

export function Shell({
  title,
  link,
  children,
}: {
  title: string;
  link: { href: "/scan" | "/labels"; label: string };
  children: React.ReactNode;
}) {
  return (
    <div lang="vi" className={`${styles.page} ${montserrat.className}`}>
      <header className={styles.header}>
        <h1>{title}</h1>
        <Link href={link.href}>{link.label}</Link>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
