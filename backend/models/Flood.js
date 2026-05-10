const mongoose = require('mongoose');

const floodSchema = new mongoose.Schema({
  Province:       { type: String, required: true },
  District:       { type: String, required: true },
  Flood_Area_km2: { type: Number, default: 0 },
  Flood_Percent:  { type: Number, default: 0 },
  Flood_Occurred: { type: Number, default: 0 },
  Year:           { type: Number, required: true },
  Latitude:       { type: Number, required: true },
  Longitude:      { type: Number, required: true }
}, { 
  collection: 'historical_flood' 
});

// Index for fast geo queries and year-based sorting
floodSchema.index({ District: 1, Year: 1 });
floodSchema.index({ Latitude: 1, Longitude: 1 });

module.exports = mongoose.model('Flood', floodSchema);
