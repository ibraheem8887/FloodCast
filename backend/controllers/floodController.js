const Flood = require('../models/Flood');
const { getNearestDistrict } = require('../services/floodService');

/**
 * Perform a spatial lookup to find historical data for the nearest district.
 */
exports.lookup = async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and longitude are required.' });
    }

    const data = await getNearestDistrict(parseFloat(lat), parseFloat(lon));
    res.json(data);
  } catch (err) {
    console.error('❌ Lookup failed:', err.message);
    res.status(500).json({ error: 'Failed to retrieve historical flood records.' });
  }
};

/**
 * Return all unique districts and their centroids.
 */
exports.districts = async (req, res) => {
  try {
    const data = await Flood.aggregate([
      { 
        $group: { 
          _id: '$District',
          Province:  { $first: '$Province' },
          Latitude:  { $first: '$Latitude' },
          Longitude: { $first: '$Longitude' }
        }
      }
    ]);
    res.json(data);
  } catch (err) {
    console.error('❌ Districts lookup failed:', err.message);
    res.status(500).json({ error: 'Failed to retrieve district centroids.' });
  }
};
