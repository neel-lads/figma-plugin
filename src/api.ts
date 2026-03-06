const BASE = "http://localhost:5000/api";

export async function fetchAnalytics(token: string)
{
  const res = await fetch(`${BASE}/analytics/summary`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return res.json();
}