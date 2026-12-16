
import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL;

interface AIRecommendation {
  item_name: string;
  reason: string;
}

function AIRecommendations() {
  const [studentName, setStudentName] = useState('');
  const [preferences, setPreferences] = useState('');
  const [recommendations, setRecommendations] =
    useState<AIRecommendation[]>([]);
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function getRecommendations(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError('');
    setRecommendations([]);
    setExplanation('');

    try {
      const response = await fetch(`${API_URL}/api/ai/recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentName,
          preferences,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to get recommendations.');
      }

      setRecommendations(data.recommendations || []);
      setExplanation(data.explanation || data.message || '');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <header className="cafe-header">
        <h1>AI Food Recommendations</h1>
        <p>Find food suggestions based on your preferences.</p>
      </header>

      <section className="cart-box">
        <form className="order-form" onSubmit={getRecommendations}>
          <input
            className="order-input"
            placeholder="Enter your name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            required
          />

          <textarea
            className="order-input"
            placeholder="Describe your food preferences"
            value={preferences}
            onChange={(e) => setPreferences(e.target.value)}
            rows={4}
            required
          />

          <button className="order-btn" disabled={loading}>
            {loading ? 'Getting Recommendations...' : 'Get Recommendations'}
          </button>
        </form>

        {error && <p className="order-error">{error}</p>}

        {explanation && (
          <div className="order-success">
            <h2>Recommended Foods</h2>
            <p>{explanation}</p>

            {recommendations.map((item, index) => (
              <div key={`${item.item_name}-${index}`}>
                <h3>{item.item_name}</h3>
                <p>{item.reason}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AIRecommendations;
