# 🌊 FloodCast

**FloodCast** is a comprehensive, AI-powered system designed for flood prediction, rainfall forecasting, and geographical sustainability analysis. By leveraging a microservices architecture, it seamlessly combines a fast modern frontend, a robust Node.js backend, and highly accurate Python-based machine learning predictive models.

## ✨ Key Features
- **Zero-Crash Architecture**: Highly stable, interactive user interface powered by React & Vite.
- **Predictive ML Engine**: Daily tracking and forecasting for Rainfall, Flood risk, and NDVI using machine learning algorithms.
- **Society Suitability Module**: Performs topological and soil-based suitability checks for various land plots using geospatial datasets.
- **Interactive Dashboards**: Real-time insights, complex histograms, and map data visualization.
- **Automated Reporting**: Generate, download, and review detailed analytical PDF reports directly from the UI.
- **Admin & Monitoring Hub**: Secure administrative panel for managing users, tracking API metrics, and monitoring system health logs.

---

## 🛠️ Tech Stack

### Frontend
- **React.js + Vite** for rapid, responsive UI development.
- **Recharts** for rendering dynamic histograms and charts.
- **Leaflet / Geoapify** for reverse-geocoding and robust mapping features.

### Core Backend Services (Node.js)
- **Node.js + Express.js** API Gateway & Service Layer.
- **MongoDB + Mongoose** for scalable data models (Users, Logs, Reports, etc.).
- **JWT** for secure user and admin authentication.

### Predictive AI / Data Processing (Python)
- **Flask** for serving ML models over REST endpoints.
- **Scikit-Learn, Pandas, & NumPy** for inference engine & dataset feature engineering.
- Specialized geospatial processing pipelines for Topography, Soil OC, and Snow Cover Analysis.

---

## 📁 Project Structure

```text
FloodCast/
├── backend/                           # Node.js + Express API Gateway & Authentication
├── floodcast_frontend/                # React + Vite Interactive UI
├── Prediction Model/                  # Python Machine Learning core & dataset pipelines
└── SocietySuitabilityCheckModule/     # Geospatial & sustainability analysis module (Python)
```

---

## 🚀 Getting Started

Follow these steps to run the complete FloodCast ecosystem locally.

### 1. Prerequisites
Ensure you have the following installed on your machine:
- Node.js (v18+ recommended)
- Python (3.9+ recommended)

### 2. Frontend Setup
Navigate into the frontend directory, install dependencies, and start the development server:
```bash
cd floodcast_frontend
npm install
npm run dev
```

### 3. Backend Setup
Navigate into the Node.js backend directory, install dependencies, and start the server:
```bash
cd backend
npm install
npm start # (or npm run dev)
```

### 4. Machine Learning & Predictive APIs
The Python modules require their own dependencies. It is recommended to use a virtual environment.

**Prediction Model:**
```bash
cd "Prediction Model"
pip install -r requirements.txt
python api_server.py
```

**Society Suitability Check Module:**
```bash
cd SocietySuitabilityCheckModule
pip install -r requirements.txt
python app.py
```

---

## ⚙️ Environment Variables
To connect the services properly, ensure your `.env` files are configured.
1. **Frontend (`floodcast_frontend/.env`)**: Set up frontend API URLs.
2. **Backend (`backend/.env`)**: Define your `PORT`, `MONGO_URI`, and `JWT_SECRET`.

---

## 🤝 Contribution & License
This project was built as a Final Year Project (FYP). All data processing scripts, ML models, and system architectures are proprietary. 
