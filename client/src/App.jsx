import { useEffect, useState } from 'react';

export default function App() {
  const [status, setStatus] = useState('checking…');

  // ask the API if it is running, once when the page loads
  useEffect(() => {
    fetch('http://localhost:4000/api/health')
      .then((res) => res.json())
      .then((data) => setStatus(data.status))
      .catch(() => setStatus('API not reachable'));
  }, []);

  return (
    <main style={{ fontFamily: 'Inter, sans-serif', padding: 24 }}>
      <h1>Student Marketplace</h1>
      <p>Buy, sell, rent and share with verified students near your campus.</p>
      <p>API status: {status}</p>
    </main>
  );
}