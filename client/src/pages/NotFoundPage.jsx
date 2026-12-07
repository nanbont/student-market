import { Link } from 'react-router';
import PageHeader from '../components/PageHeader/PageHeader.jsx';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <main className={styles.page}>
      <PageHeader title="Page not found" subtitle="This page does not exist." />
      <Link to="/">Back to home</Link>
    </main>
  );
}
