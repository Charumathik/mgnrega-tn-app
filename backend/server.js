const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const DATA = {
  states: [{ id: 1, state_name: 'Uttar Pradesh', state_code: 'UP' }],
  districts: [
    { id: 1, district_name: 'Varanasi', state_id: 1, latitude: 25.3176, longitude: 82.9739 },
    { id: 2, district_name: 'Lucknow', state_id: 1, latitude: 26.8467, longitude: 80.9462 },
    { id: 3, district_name: 'Agra', state_id: 1, latitude: 27.1767, longitude: 78.0081 },
    { id: 4, district_name: 'Kanpur Nagar', state_id: 1, latitude: 26.4499, longitude: 80.3319 }
  ],
  performance: {
    1: {
      district_id: 1, month: 10, year: 2025, households_employed: 14523,
      avg_days_per_household: 47.15, women_participation_pct: 58.3, total_expenditure: 84500000,
      works_completed: 156, works_ongoing: 43
    },
    2: {
      district_id: 2, month: 10, year: 2025, households_employed: 18765,
      avg_days_per_household: 48.62, women_participation_pct: 61.2, total_expenditure: 115000000,
      works_completed: 203, works_ongoing: 67
    },
    3: {
      district_id: 3, month: 10, year: 2025, households_employed: 9876,
      avg_days_per_household: 47.13, women_participation_pct: 55.8, total_expenditure: 58000000,
      works_completed: 98, works_ongoing: 31
    },
    4: {
      district_id: 4, month: 10, year: 2025, households_employed: 15234,
      avg_days_per_household: 48.20, women_participation_pct: 59.5, total_expenditure: 92500000,
      works_completed: 178, works_ongoing: 52
    }
  }
};

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

app.get('/api/states', (req, res) => {
  res.json({ success: true, data: DATA.states });
});

app.get('/api/districts', (req, res) => {
  const { state_id } = req.query;
  const districts = state_id
    ? DATA.districts.filter(d => d.state_id === parseInt(state_id))
    : DATA.districts;
  res.json({ success: true, data: districts });
});

app.get('/api/district/:id/current', (req, res) => {
  const { id } = req.params;
  const district = DATA.districts.find(d => d.id === parseInt(id));
  const performance = DATA.performance[id];

  if (!district || !performance) {
    return res.status(404).json({ success: false, error: 'Not found' });
  }
  res.json({
    success: true,
    data: {
      ...performance,
      district_name: district.district_name,
      state_name: 'Uttar Pradesh',
      data_fetched_at: new Date()
    }
  });
});

app.post('/api/location/detect', (req, res) => {
  const { latitude, longitude } = req.body;

  if (!latitude || !longitude) {
    return res.status(400).json({ success: false, error: 'Invalid coordinates' });
  }

  // Find nearest district (Euclidean distance)
  let nearest = DATA.districts[0];
  let minDistance = Infinity;
  DATA.districts.forEach(d => {
    const dist = Math.sqrt(
      Math.pow(d.latitude - latitude, 2) +
      Math.pow(d.longitude - longitude, 2)
    );
    if (dist < minDistance) {
      minDistance = dist;
      nearest = d;
    }
  });

  res.json({
    success: true,
    data: {
      id: nearest.id,
      district_name: nearest.district_name,
      state_name: 'Uttar Pradesh'
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
