// Spec for the vertical 3D terrain opener (same content as jobs/2026-11-14-rishikesh-ride/map.json).
export const RIDE_MAP = {
  end: 5,
  terrain: 'rishikesh',
  relief: 2.6,
  cam: [[0, 47.5, 48, 154, -14, 55], [5, 47.5, 48, 126, 10, 50]],
  title: {text: 'Rishikesh', sub: 'TAPOVAN SE TRIVENI GHAT', at: 0.2, until: 4.6},
  units: [],
  labels: [
    {text: 'Tapovan', x: 53.8, y: 25.0, at: 0.8},
    {text: 'Triveni Ghat', x: 41.1, y: 72.3, at: 2.4},
  ],
  arrows: [{at: 1.0, dur: 2.6, pts: [[53.8, 25.0], [50.5, 38], [44.5, 55], [41.1, 72.3]], color: '#f08a24'}],
  note: 'Sanketik raasta · asli sadak nahi',
  credit: 'Terrain: AWS Terrain Tiles (Mapzen, SRTM) · Places: © OpenStreetMap contributors',
};
