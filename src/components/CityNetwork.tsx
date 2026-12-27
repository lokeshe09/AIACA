/** Hubs in the photograph of Delhi, on a 1500 by 1000 grid. */
const hubs = [
  [742, 455], [610, 400], [505, 415], [690, 250], [845, 175], [930, 80], [1010, 95], [860, 520], [1010, 590],
  [1230, 520], [1470, 470], [770, 640], [690, 760], [560, 700], [980, 690], [1090, 880], [300, 430], [95, 415],
];
const roads = [
  [0, 1], [1, 2], [2, 16], [16, 17], [0, 3], [3, 4], [4, 5], [5, 6], [0, 7], [7, 8], [8, 9], [9, 10], [0, 11],
  [11, 12], [12, 13], [8, 14], [14, 15], [1, 13], [3, 1], [7, 14],
];

/** The pattern in the city: a network that draws itself between the lights. */
const CityNetwork = () => (
  <svg className="network" viewBox="0 0 1500 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {roads.map(([a, b]) => (
      <line key={`${a}-${b}`} x1={hubs[a][0]} y1={hubs[a][1]} x2={hubs[b][0]} y2={hubs[b][1]} pathLength={1} />
    ))}
    {hubs.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={i ? 6 : 11} />
    ))}
  </svg>
);

export default CityNetwork;
