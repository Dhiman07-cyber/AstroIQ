# 🛰️ AstroIQ - MOSDAC AI Helpbot

[![Netlify Status](https://api.netlify.com/api/v1/badges/your-badge-id/deploy-status)](https://app.netlify.com/sites/astroiq-mosdac/deploys)
[![Hugging Face Spaces](https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Spaces-blue)](https://astroiq-mosdac-api.hf.space)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An intelligent AI-powered assistant designed to help researchers, scientists, and enthusiasts explore and understand satellite data from the **Meteorological & Oceanographic Satellite Data Archival Centre (MOSDAC)**. AstroIQ makes complex satellite data accessible through natural language queries and interactive visualizations.

## 🌟 Features

- **🤖 AI-Powered Queries**: Natural language processing for satellite data exploration
- **📊 Data Visualization**: Interactive charts and graphs for satellite data trends
- **🔐 User Authentication**: Secure login with Firebase integration
- **💬 Conversation History**: Persistent chat history for continued research
- **📱 Responsive Design**: Optimized for desktop and mobile devices
- **🌍 Real-time Data**: Integration with live MOSDAC data sources
- **🎨 Modern UI**: Clean, intuitive interface built with React and Tailwind CSS

## 🚀 Live Demo

- **Frontend**: [https://astroiq-mosdac.netlify.app](https://astroiq-mosdac.netlify.app)
- **Backend API**: [https://astroiq-mosdac-api.hf.space](https://astroiq-mosdac-api.hf.space)
- **API Documentation**: [https://astroiq-mosdac-api.hf.space/docs](https://astroiq-mosdac-api.hf.space/docs)

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   External      │
│   (React)       │◄──►│   (FastAPI)     │◄──►│   Services      │
│   Netlify       │    │   Hugging Face  │    │   MOSDAC, etc.  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

- **Frontend**: React TypeScript application with modern UI components
- **Backend**: FastAPI service with AI integration and data processing
- **AI Engine**: Google Gemini for natural language understanding
- **Authentication**: Firebase Auth for secure user management
- **Deployment**: Netlify (Frontend) + Hugging Face Spaces (Backend)

## 🛠️ Technologies

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Radix UI** for accessible components
- **Framer Motion** for animations
- **Firebase** for authentication
- **React Router** for navigation
- **Recharts** for data visualization

### Backend
- **FastAPI** for high-performance API
- **Google Gemini AI** for natural language processing
- **LangChain** for AI workflow management
- **Sentence Transformers** for semantic search
- **BeautifulSoup** for web scraping
- **Scikit-learn** for data processing
- **Firebase Admin** for user management

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+
- Google Gemini API key
- Firebase project credentials

### Local Development

#### 1. Clone the Repository
```bash
git clone https://github.com/Dhiman07-cyber/AstroIQ-MOSDAC-AI-HELPBOT.git
cd AstroIQ-MOSDAC-AI-HELPBOT
```

#### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt

# Create .env file
echo "GEMINI_API_KEY=your_google_gemini_api_key" > .env
echo "ALLOWED_ORIGINS=http://localhost:5173,https://astroiq-mosdac.netlify.app" >> .env

# Run the backend
python app.py
```
The API will be available at `http://localhost:7860`

#### 3. Frontend Setup
```bash
cd frontend
npm install

# Create .env file
echo "VITE_API_BASE_URL=http://localhost:7860" > .env

# Run the frontend
npm run dev
```
The frontend will be available at `http://localhost:5173`

## 🌐 Deployment

### Automated Deployment
This project includes automated deployment workflows:

- **Frontend**: Automatically deploys to Netlify on push to main branch
- **Backend**: Automatically deploys to Hugging Face Spaces via GitHub Actions

### Manual Deployment

#### Frontend (Netlify)
1. Connect your GitHub repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Configure environment variables in Netlify dashboard

#### Backend (Hugging Face Spaces)
Use the provided deployment scripts:

**Windows (PowerShell):**
```powershell
.\push_to_huggingface.ps1 -Token "your_huggingface_token"
```

**Linux/Mac (Bash):**
```bash
chmod +x push_to_huggingface.sh
./push_to_huggingface.sh your_huggingface_token
```

For detailed deployment instructions, see [HUGGINGFACE_DEPLOYMENT.md](HUGGINGFACE_DEPLOYMENT.md).

## ⚙️ Configuration

### Environment Variables

#### Backend (.env)
```env
GEMINI_API_KEY=your_google_gemini_api_key
ALLOWED_ORIGINS=http://localhost:5173,https://astroiq-mosdac.netlify.app
```

#### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:7860
```

### Firebase Setup
1. Create a Firebase project
2. Enable Authentication
3. Add your domain to authorized domains
4. Download and configure Firebase credentials

## 📖 API Documentation

The backend provides comprehensive API documentation:
- **Swagger UI**: `/docs`
- **ReDoc**: `/redoc`
- **Health Check**: `/health`
- **Main Query Endpoint**: `/api/query`

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **MOSDAC** for providing satellite data access
- **Google Gemini** for AI capabilities
- **Hugging Face** for hosting infrastructure
- **Netlify** for frontend deployment
- **Open Source Community** for the amazing tools and libraries

## 📞 Support

If you encounter any issues or have questions:
- 📧 Email: [dhimansaikia2007@gmail.com](mailto:your-email@example.com)
- 🐛 Issues: [GitHub Issues](https://github.com/Dhiman07-cyber/AstroIQ-MOSDAC-AI-HELPBOT/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/Dhiman07-cyber/AstroIQ-MOSDAC-AI-HELPBOT/discussions)

---

<div align="center">
  <p>Made with ❤️ for the satellite data community</p>
  <p>⭐ Star this repository if you find it helpful!</p>
</div> 

