// src/utils/contextBuilder.js
/**
 * buildDashboardContext – creates a concise textual description of the current
 * dashboard state. This string is sent to the LLM so it can answer strictly
 * from the provided data.
 *
 * @param {object} data - The dashboardData prop passed to the Chatbot.
 *   Expected shape: { iss, news, astronauts }
 *   - iss: { latitude, longitude, speed, locationName, timestamp, trackedCount }
 *   - astronauts: { count, people: [{ name, craft }, ...] }
 *   - news: array of articles, each with at least { title, source, author,
 *           publishedAt, description, category }
 * @returns {string} formatted context.
 */
export function buildDashboardContext(data) {
  if (!data) return '';
  const { iss = {}, news = [], astronauts = {} } = data;

  // ISS section
  const issSection = [];
  if (iss.latitude != null && iss.longitude != null) {
    issSection.push(`ISS Position: latitude ${iss.latitude.toFixed(4)}, longitude ${iss.longitude.toFixed(4)}`);
  }
  if (iss.speed != null) issSection.push(`ISS Speed: ${Number(iss.speed).toFixed(2)} km/h`);
  if (iss.locationName) issSection.push(`Location Name: ${iss.locationName}`);
  if (iss.timestamp) issSection.push(`Last Updated: ${new Date(iss.timestamp).toISOString()}`);
  if (iss.trackedCount != null) issSection.push(`Tracked Positions: ${iss.trackedCount}`);

  // Astronauts section
  const astroSection = [];
  if (astronauts.count != null) astroSection.push(`People in Space: ${astronauts.count}`);
  if (astronauts.error) astroSection.push(`Status: ${astronauts.error}`);
  if (Array.isArray(astronauts.people) && astronauts.people.length) {
    const crew = astronauts.people
      .map((p) => `${p.name} (${p.craft})`)
      .join(', ');
    astroSection.push(`Astronauts: ${crew}`);
  }

  // News section
  const newsSection = [];
  newsSection.push(`News Articles Loaded: ${news.length}`);
  if (news.length) {
    const categories = [...new Set(news.map((n) => n.category).filter(Boolean))];
    newsSection.push(`Categories: ${categories.join(', ')}`);
    news.forEach((article, idx) => {
      const parts = [];
      if (article.title) parts.push(`Title: "${article.title}"`);
      if (article.source?.name) parts.push(`Source: ${article.source.name}`);
      if (article.author) parts.push(`Author: ${article.author}`);
      if (article.publishedAt) parts.push(`Date: ${new Date(article.publishedAt).toISOString().split('T')[0]}`);
      if (article.description) parts.push(`Description: ${article.description}`);
      newsSection.push(`Article ${idx + 1}: ${parts.join(' | ')}`);
    });
  }

  const sections = [];
  if (issSection.length) sections.push('--- ISS Information ---', ...issSection);
  if (astroSection.length) sections.push('--- Astronaut Information ---', ...astroSection);
  if (newsSection.length) sections.push('--- News Information ---', ...newsSection);

  return sections.join('\n');
}
