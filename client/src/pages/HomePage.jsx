import PageHeader from '../components/PageHeader/PageHeader.jsx';
import ApiStatus from '../components/ApiStatus/ApiStatus.jsx';

export default function HomePage() {
  return (
    <>
      <PageHeader
        title="Student Market"
        subtitle="Buy, sell, rent and share with verified students near your campus."
      />
      <ApiStatus />
    </>
  );
}
