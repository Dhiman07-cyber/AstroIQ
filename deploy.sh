#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

echo -e "${GREEN}Preparing project for deployment...${NC}"

# Clean up unnecessary files
echo "Cleaning up test files..."
rm -f test_gemini.py
rm -f backend/test_gemini.py
rm -f backend/test_gemini_direct.py
rm -f backend/simple_gemini_server.py
rm -f backend/run.py  # Remove redundant run.py
rm -rf app/utils/

# Prepare frontend
echo "Preparing frontend..."
cd frontend
npm install
npm run build
cd ..

# Prepare backend
echo "Preparing backend..."
cd backend
pip install -r requirements.txt

# Verify vector store exists
if [ ! -f "vector_index/index.faiss" ] || [ ! -f "vector_index/index.pkl" ]; then
    echo -e "${RED}Warning: Vector store files missing!${NC}"
    echo "You need to either:"
    echo "1. Run the crawler: python -m app.utils.vector_store_data --reset --add-mock-data"
    echo "2. Copy existing vector store files to backend/vector_index/"
    exit 1
fi

# Test the server
echo "Testing backend server..."
python main.py --test || {
    echo -e "${RED}Server test failed!${NC}"
    exit 1
}

echo -e "${GREEN}Project ready for deployment!${NC}"
echo "Next steps:"
echo "1. Frontend (Netlify):"
echo "   - Push to GitHub"
echo "   - Connect repository to Netlify"
echo "   - Set build command: 'npm run build'"
echo "   - Set publish directory: 'dist'"
echo ""
echo "2. Backend (Vercel):"
echo "   - Push to GitHub"
echo "   - Connect repository to Vercel"
echo "   - Set environment variables:"
echo "     GEMINI_API_KEY"
echo "     FIREBASE_CREDENTIALS"
echo "   - Verify main.py is the entry point" 