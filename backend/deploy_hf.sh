#!/bin/bash

# Deployment script for Hugging Face Spaces

# Check if HF_USERNAME is provided
if [ -z "$1" ]; then
  echo "Usage: ./deploy_hf.sh <HF_USERNAME>"
  echo "Example: ./deploy_hf.sh johndoe"
  exit 1
fi

HF_USERNAME=$1
SPACE_NAME="astroiq-mosdac-api"
REPO_URL="https://huggingface.co/spaces/$HF_USERNAME/$SPACE_NAME"

echo "Deploying to Hugging Face Spaces as $HF_USERNAME/$SPACE_NAME"

# Check if git is installed
if ! command -v git &> /dev/null; then
  echo "Git is not installed. Please install git and try again."
  exit 1
fi

# Create temporary directory
TEMP_DIR=$(mktemp -d)
echo "Created temporary directory: $TEMP_DIR"

# Clone the space repository (or initialize if it doesn't exist)
echo "Cloning/initializing repository..."
git clone $REPO_URL $TEMP_DIR 2>/dev/null || (
  echo "Repository doesn't exist yet. Initializing..."
  mkdir -p $TEMP_DIR
  cd $TEMP_DIR
  git init
  git remote add origin $REPO_URL
)

# Copy backend files to the temporary directory
echo "Copying files..."
cp -r app.py $TEMP_DIR/
cp -r main.py $TEMP_DIR/
cp -r requirements.txt $TEMP_DIR/
cp -r Dockerfile $TEMP_DIR/
cp -r README.md $TEMP_DIR/
cp -r app/ $TEMP_DIR/app/

# Check if vector_index directory exists and copy it
if [ -d "vector_index" ]; then
  echo "Copying vector index..."
  cp -r vector_index/ $TEMP_DIR/vector_index/
else
  echo "Warning: vector_index directory not found. The model may not work correctly."
fi

# Create .gitignore if it doesn't exist
if [ ! -f "$TEMP_DIR/.gitignore" ]; then
  echo "Creating .gitignore..."
  cp .gitignore $TEMP_DIR/ 2>/dev/null || echo -e "# Python\n__pycache__/\n*.py[cod]\n*$py.class\n.env\nvenv/\nENV/\n.DS_Store" > $TEMP_DIR/.gitignore
fi

# Commit and push changes
cd $TEMP_DIR
echo "Committing changes..."
git add .
git config --local user.email "deploy@example.com"
git config --local user.name "Deployment Script"
git commit -m "Update deployment $(date)"

echo "Pushing to Hugging Face Spaces..."
git push -u origin main || git push -u origin master

echo "Cleaning up..."
rm -rf $TEMP_DIR

echo "Deployment complete! Your API should be available at:"
echo "https://$HF_USERNAME-$SPACE_NAME.hf.space"
echo ""
echo "Remember to set the following environment variables in the Space settings:"
echo "- GEMINI_API_KEY: Your Google Gemini API key"
echo "- ALLOWED_ORIGINS: https://astroiq-mosdac.netlify.app" 