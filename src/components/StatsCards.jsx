import { FaSatelliteDish, FaUsers, FaNewspaper } from 'react-icons/fa';
import Skeleton from './Skeleton';

/**
 * StatsCards — summary cards shown at the top of the dashboard
 */
export default function StatsCards({ issData, astronauts, newsCount, loading }) {
  const cards = [
    {
      icon: <FaSatelliteDish />,
      label: 'ISS Latitude',
      value: issData ? issData.latitude.toFixed(4) + '°' : <Skeleton width="60px" />,
      sub: 'Live position',
    },
    {
      icon: <FaSatelliteDish />,
      label: 'ISS Longitude',
      value: issData ? issData.longitude.toFixed(4) + '°' : <Skeleton width="60px" />,
      sub: 'Live position',
    },
    {
      icon: <FaUsers />,
      label: 'Astronauts in Space',
      value: astronauts ? astronauts.count : (loading ? <Skeleton width="40px" /> : 'N/A'),
      sub: astronauts 
        ? `Across ${[...new Set(astronauts.people.map(p => p.craft))].length} craft${astronauts.isDemo ? ' (Demo)' : ''}` 
        : 'Loading astronaut data...',
    },
    {
      icon: <FaNewspaper />,
      label: 'News Articles',
      value: newsCount !== undefined ? newsCount : <Skeleton width="40px" />,
      sub: 'Technology headlines',
    },
  ];

  return (
    <div className="stats-grid" id="dashboard">
      {cards.map((card, i) => (
        <div className="stat-card" key={i}>
          <div className="label">{card.label}</div>
          <div className="value">{card.value}</div>
          <div className="sub">{card.sub}</div>
        </div>
      ))}
    </div>
  );
}
