# MOSDAC AI Assistant API

This is the backend API for the MOSDAC AI Assistant, designed to be deployed on Hugging Face Spaces.

## Deployment Instructions

### Hugging Face Spaces Deployment

1. Create a new Space on Hugging Face:
   - Go to [Hugging Face Spaces](https://huggingface.co/spaces)
   - Click "New Space"
   - Choose a name (e.g., "astroiq-mosdac-api")
   - Select "Docker" as the Space SDK
   - For the Docker template, select "Blank" (not JupyterLab, Streamlit, etc.)
   - Set visibility as needed

2. Clone the Space repository:
   ```bash
   git clone https://huggingface.co/spaces/YOUR_USERNAME/astroiq-mosdac-api
   ```

3. Copy the backend files to the cloned repository:
   ```bash
   cp -r backend/* path/to/cloned/repo/
   ```

4. Push the changes:
   ```bash
   cd path/to/cloned/repo
   git add .
   git commit -m "Initial deployment"
   git push
   ```

5. The Space will automatically build and deploy the Docker container.

### Environment Variables

Set the following environment variables in the Hugging Face Space settings:

- `GEMINI_API_KEY`: Your Google Gemini API key
- `ALLOWED_ORIGINS`: Comma-separated list of allowed origins (e.g., "https://astroiq-mosdac.netlify.app")

## API Endpoints

- `/`: Redirects to API documentation
- `/docs`: Swagger UI documentation
- `/redoc`: ReDoc documentation
- `/health`: Health check endpoint
- `/api/query`: Main query endpoint for the AI assistant

## Frontend Integration

The frontend is hosted on Netlify at [https://astroiq-mosdac.netlify.app](https://astroiq-mosdac.netlify.app) and is configured to connect to this backend API.

## Local Development

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Run the application:
   ```bash
   python app.py
   ```

3. The API will be available at `http://localhost:7860` 