const express = require('express');
const client = require('prom-client');

const app = express();
const port = process.env.PORT || 3000;

// ---- PROMETHEUS METRICS SETUP ----

// Create a Registry which registers the metrics
const register = new client.Registry();

// Collect default metrics (CPU, memory of the Node.js process, etc.)
client.collectDefaultMetrics({ register });

// Custom counter for HTTP requests
const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

// Register the custom metric
register.registerMetric(httpRequestsTotal);

// ---- APP ROUTES ----

app.get('/', (req, res) => {
  res.send('Hello from DevOps Pipeline (Jenkins → Docker → K8s → Prometheus/Grafana)!');

  // Increment metric for this request
  httpRequestsTotal.inc({
    method: req.method,
    route: '/',
    status_code: 200,
  });
});

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).end(err.message);
  }
});

// ---- START SERVER ----

app.listen(port, () => {
  console.log(`App listening on port ${port}`);
});

