# SpaceDash: International Space Station (ISS) Dashboard

SpaceDash is a modern, real-time web application designed to track the International Space Station (ISS) and provide users with current space-related news and an AI-powered assistant. This project was built to demonstrate real-time data fetching, data visualization, and AI integration within a polished, mobile-responsive user interface.

## 🚀 Features

- **Real-time ISS Tracking**: Monitor the current latitude, longitude, and ground location of the ISS on an interactive map.
- **Visual Path & Speed**: View the last 15 tracked positions of the ISS as a path on the map and analyze speed trends over the last 30 measurements.
- **Space & Tech News**: A curated feed of the latest headlines in science and technology, featuring search, sorting, and category-based distribution.
- **AI-Powered Chatbot**: A data-aware assistant that answers questions specifically about the dashboard's current state.
- **Dark & Light Mode**: A persistent theme toggle for optimal viewing in any environment.
- **Mobile-First Design**: Fully responsive interface that works seamlessly on desktops, tablets, and smartphones.
- **Robust UX**: Includes loading skeletons, toast notifications, and graceful error handling with retry options.

## 🛠 Tech Stack

- **Framework**: React.js (Vite)
- **Styling**: Vanilla CSS3 (Custom Design System)
- **Mapping**: Leaflet.js (`react-leaflet`)
- **Data Visualization**: Recharts
- **Icons**: React Icons (Fa)
- **AI Model**: Mistral-7B-Instruct (via Hugging Face API)

## 📡 APIs Used

1.  **N2YO API** (Primary): Used for high-precision real-time ISS tracking via NORAD ID 25544.
2.  **NewsData.io**: Used for fetching localized and categorized space and technology news articles.
3.  **Nominatim (OpenStreetMap)**: Used for throttled reverse geocoding to determine the ground location.
4.  **Hugging Face Router**: Powers the intelligent chatbot using the OpenAI SDK.

*Note: The app uses a robust proxy and caching layer to ensure stable data delivery and rate-limit compliance.*

The speed of the ISS is prioritized using the native velocity provided by the tracking API. If the native velocity is unavailable (e.g., during a fallback event), the app automatically calculates speed using the **Haversine Formula**. 

The formula calculates the great-circle distance between two sets of coordinates (latitude and longitude) on the Earth's surface:
- $d = 2r \cdot \arcsin\left(\sqrt{\sin^2\left(\frac{\phi_2-\phi_1}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\lambda_2-\lambda_1}{2}\right)}\right)$
- **Speed** = $\frac{\text{Distance}}{\text{Time Interval}}$

This ensures that the speed displayed in the dashboard is always available and accurate.

## 🤖 Chatbot & Dashboard Context

The integrated AI assistant is uniquely designed to be **data-aware**. Instead of answering from general knowledge, it is strictly instructed to use only the data currently loaded in the dashboard (e.g., current ISS coordinates, latest news titles, and astronaut counts). 

- **Privacy & Accuracy**: By building a specific "Dashboard Context" for every query, the bot avoids hallucinations and provides accurate, relevant information about the mission.
- **Limitation**: If you ask a question outside the dashboard's current data (e.g., "What is the weather in New York?"), the bot will politely decline, ensuring it stays focused on the ISS mission data.

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### 1. Clone the repository
```bash
git clone <repository-url>
cd spacedash
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory and add your API tokens:

```env
VITE_N2YO_API_KEY=your_n2yo_key_here
VITE_NEWSDATA_API_KEY=your_newsdata_key_here
VITE_HF_TOKEN=your_hugging_face_token_here
```

### 4. Run Locally
```bash
npm run dev
```
Open `http://localhost:5173` in your browser to view the application.

## 📸 Screenshots

*(Placeholder: Add your project screenshots here)*
- Dashboard Overview
- Dark Mode Toggle
- Mobile View
- Chatbot Interaction

## 🚢 Deployment

*(Placeholder: Add your deployment details here, e.g., Vercel, Netlify, or GitHub Pages)*

## 🎓 Credits

- **Developer**: [Your Name]
- **Data Providers**: N2YO, NewsData.io, OpenStreetMap
- **AI Model**: Mistral AI via Hugging Face Router

---
*Created for [Course Name/College Name] - 2026*
