import { Link } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import styles from "./AuthLayout.module.css";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <Link to="/" className={styles.logoLink}>
          <Logo variant="horizontal" height={32} />
        </Link>

        <div className={`card ${styles.card}`}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          {children}
        </div>

        <div className={styles.footer}>{footer}</div>
      </div>
    </div>
  );
}
