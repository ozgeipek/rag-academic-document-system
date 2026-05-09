import { Link } from "react-router-dom";
import Logo from "./Logo.jsx";
import styles from "./BrandHeader.module.css";

export default function BrandHeader({ right }) {
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        <Logo variant="horizontal" height={34} />
      </Link>
      <div className={styles.right}>{right}</div>
    </header>
  );
}
