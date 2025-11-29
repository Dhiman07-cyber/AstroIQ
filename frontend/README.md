# MOSDAC AI Assistant Frontend

This is the frontend for the MOSDAC AI Assistant, designed to be deployed on Netlify.

## Deployment Instructions

### Netlify Deployment

1. Connect your GitHub repository to Netlify:
   - Go to [Netlify](https://app.netlify.com/)
   - Click "New site from Git"
   - Select your repository
   - Set the build command to `npm run build`
   - Set the publish directory to `dist`

2. Configure environment variables:
   - `VITE_API_BASE_URL`: URL of the backend API (e.g., https://astroiq-mosdac-api.hf.space)

3. Deploy the site.

## Backend Integration

The frontend is configured to connect to the backend API hosted on Hugging Face Spaces. The connection is automatically established based on the hostname:

- If the frontend is running on `astroiq-mosdac.netlify.app`, it will connect to `https://astroiq-mosdac-api.hf.space`
- Otherwise, it will connect to `http://localhost:8000` or the URL specified in `VITE_API_BASE_URL`

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. The frontend will be available at `http://localhost:5173`
