# ContentFlow AI

**A Professional All-in-One Content Creator Platform with Business Brown UI Design**

A comprehensive media operations platform designed for modern content creators, featuring content planning calendar, topic management, AI-powered material generation, data analytics, and multi-platform account management.

## ✨ Key Features

### 📊 Dashboard Overview
- Real-time statistics: total topics, completed works, pending tasks
- Interactive ECharts visualizations for publishing trends
- Platform distribution analytics
- Hot works showcase and quick task entry

### 📅 Content Calendar 【NEW】
- Monthly view calendar with month navigation
- Holiday and trending topic auto-tagging
- Visual content schedule management
- Weekly/monthly publishing progress tracking
- 7-day publishing frequency bar chart
- Quick plan creation modal

### 💡 Topic Hub
- Full CRUD operations for content topics
- Customizable tag categorization
- Creation status workflow management
- Multi-dimensional search (keyword, tag, date)
- Hot topics discovery across platforms
- AI-powered batch topic generation
- Topic expansion and title optimization suggestions

### 🎨 AI Material Studio
- One-click copy generation based on selected topics
- Multi-platform style adaptation (Douyin/Xiaohongshu/Bilibili)
- Cover image style selection and generation
- Structured short video script generation
- Unified media library management

### 📈 Analytics Center
- Work performance data entry and management
- AI-powered automatic hot content pattern analysis
- Account weakness identification and optimization suggestions
- Intelligent best publishing time recommendations
- Third-party API sync interface reserved

### 🔗 Multi-Platform Accounts
- Douyin/Xiaohongshu/Bilibili account binding
- Centralized API configuration management
- Unified account status dashboard

## 🎨 Design Philosophy

### Business Brown UI Theme
- **Primary Color**: Deep brown (#5d5142) - professional, trustworthy
- **Accent Color**: Amber gold (#c9a961) - premium quality feel
- **Support Colors**: Blue/Green/Amber/Brown gradient stats cards
- **Interactions**: Hover animations, smooth transitions, clear visual hierarchy

### Responsive Architecture
- Fixed left sidebar + top navbar + content area layout
- Collapsible sidebar design
- Desktop-first responsive layout
- Card-based information architecture with clear hierarchy

## 🛠 Tech Stack

### Frontend
- **Framework**: Vue 3 (Composition API)
- **Build Tool**: Vite 5
- **UI Library**: Element Plus
- **Styling**: TailwindCSS 3
- **Charts**: Apache ECharts 5
- **Router**: Vue Router 4
- **HTTP Client**: Axios
- **Date Utility**: Day.js

### Backend
- **Framework**: Express.js
- **Runtime**: Node.js
- **Data Store**: In-memory Mock (Extensible to SQLite/PostgreSQL)
- **API Style**: RESTful

## 📁 Project Structure

```
contentflow-ai/
├── frontend/                    # Frontend Application
│   ├── src/
│   │   ├── views/              # Page Components
│   │   │   ├── Dashboard.vue   # Analytics Dashboard
│   │   │   ├── Calendar.vue    # Content Calendar
│   │   │   ├── Topics.vue      # Topic Hub
│   │   │   ├── Materials.vue   # AI Material Studio
│   │   │   ├── Analytics.vue   # Analytics Center
│   │   │   └── Accounts.vue    # Multi-Platform Accounts
│   │   ├── Layout.vue          # Main Layout
│   │   ├── router/index.js     # Router Configuration
│   │   ├── api/index.js        # API Wrapper
│   │   └── style.css           # Global Styles
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── backend/                     # Backend Service
    ├── src/
    │   ├── server.js           # Entry Point
    │   └── routes/             # API Routes
    └── package.json
```

## 🚀 Quick Start

### Prerequisites
- Node.js >= 16.x
- npm or yarn

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
# Visit http://localhost:3000
```

### Backend Setup
```bash
cd backend
npm install
npm start
# API Server http://localhost:8000
```

### Production Build
```bash
cd frontend
npm run build
# Output to dist/ directory
```

## 🔧 Configuration

### Environment Variables (Backend)
Create `backend/.env`:
```env
PORT=8000
NODE_ENV=development

# AI Service Configuration (Reserved)
# OPENAI_API_KEY=your_key_here
```

### Frontend API Proxy
`frontend/vite.config.js` pre-configured backend proxy:
```js
proxy: {
  '/api': {
    target: 'http://localhost:8000',
    changeOrigin: true
  }
}
```

## 🗺 Roadmap

- [ ] Integrate with real OpenAI API
- [ ] Douyin open platform data sync
- [ ] Xiaohongshu open platform integration
- [ ] Bilibili open platform integration
- [ ] User authentication system
- [ ] Team collaboration features
- [ ] Scheduled content publishing
- [ ] Mobile responsive design

## 📄 License

MIT License

---

**A perfect portfolio project with complete features, polished UI, and well-organized codebase!**

If you find this project helpful, please give it a ⭐ Star!
