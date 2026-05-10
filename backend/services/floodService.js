const Flood = require('../models/Flood');

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of Earth in KM
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 +
    Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

const getNearestDistrict = async (lat, lon) => {
  // 1. Get unique districts representing centroids (first record per district)
  // Note: For large datasets, this aggregation should be cached or stored in a separate Collection
  const centroids = await Flood.aggregate([
    { 
      $group: { 
        _id: '$District',
        Province:  { $first: '$Province' },
        Latitude:  { $first: '$Latitude' },
        Longitude: { $first: '$Longitude' }
      }
    }
  ]);

  if (!centroids || centroids.length === 0) {
    throw new Error('No flood data available in database.');
  }

  // 2. Find the nearest district centroid
  let nearest = null;
  let minDist = Infinity;

  for (const c of centroids) {
    const d = haversine(lat, lon, c.Latitude, c.Longitude);
    if (d < minDist) {
      minDist = d;
      nearest = c;
    }
  }

  // 3. Fetch all yearly records for that specific district
  const records = await Flood.find({ District: nearest._id })
    .sort({ Year: 1 })
    .select('-__v -_id');

  return {
    district:    nearest._id,
    province:    nearest.Province,
    distance_km: Math.round(minDist * 10) / 10,
    records
  };
};

module.exports = {
  getNearestDistrict
};
