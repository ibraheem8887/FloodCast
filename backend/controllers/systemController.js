const axios = require('axios');
const { performance } = require('perf_hooks');

exports.getSystemMetrics = async (req, res) => {
    try {
        console.log('📊 Fetching system metrics...');

        // 1. Uptime - How long the Node process has been running
        const uptimeSeconds = process.uptime();
        const uptimeFormatted = formatUptime(uptimeSeconds);

        // 2. Fetch ML Model Accuracy and Measure Latency
        const start = performance.now();
        let accuracy = 0;
        let mlError = false;
        
        try {
            // Ping the Python ML endpoint we just built
            const response = await axios.get('http://127.0.0.1:5003/api/metrics', { timeout: 5000 });
            accuracy = response.data.accuracy || 0;
        } catch (err) {
            console.error('❌ Failed to ping ML Backend for metrics:', err.message);
            // If the model fails or times out, we mark it as an error but still return latency and uptime
            mlError = true;
        }

        const end = performance.now();
        const latencyMs = Math.round(end - start);

        res.status(200).json({
            success: true,
            data: {
                uptime: uptimeFormatted,
                uptimeRawSeconds: uptimeSeconds,
                latencyMs: latencyMs,
                accuracy: accuracy,
                mlError: mlError
            }
        });

    } catch (error) {
        console.error('--- System Metrics Error ---', error);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error while fetching metrics'
        });
    }
};

// Helper function to format uptime into a readable string
function formatUptime(seconds) {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);

    const parts = [];
    if (d > 0) parts.push(`${d}d`);
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    parts.push(`${s}s`);
    
    return parts.join(' ');
}
