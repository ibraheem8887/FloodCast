const axios = require('axios');

exports.getPrediction = async (req, res) => {
    try {
        const { location } = req.body;
        console.log('--- Prediction Request ---');
        console.log('Location received:', location);

        if (!location) {
            return res.status(400).json({ success: false, message: 'Location is required' });
        }

        // Call the Prediction Model Flask API (inference_engine.py via api_server.py)
        console.log('Calling Prediction Model API at http://127.0.0.1:5003/api/predict...');
        const flaskResponse = await axios.post('http://127.0.0.1:5003/api/predict', {
            location: location
        });

        console.log('Flask Response Status:', flaskResponse.status);

        // Forward the successful response to the React frontend
        return res.status(200).json({
            success: true,
            data: flaskResponse.data
        });

    } catch (error) {
        console.error('--- Prediction Proxy Error ---');
        if (error.response) {
            console.error('Data:', error.response.data);
            console.error('Status:', error.response.status);
            return res.status(error.response.status).json({
                success: false,
                message: error.response.data.error || 'Error from prediction service',
                details: error.response.data
            });
        } else if (error.request) {
            console.error('No response from Prediction Model server. Is api_server.py running on port 5003?');
            return res.status(503).json({
                success: false,
                message: 'Prediction service unavailable. Please ensure api_server.py is running inside the "Prediction Model" folder.'
            });
        } else {
            console.error('Error Message:', error.message);
            return res.status(500).json({
                success: false,
                message: 'Internal Proxy Error: ' + error.message
            });
        }
    }
};
