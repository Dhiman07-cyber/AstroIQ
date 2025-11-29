#!/bin/bash
# Bash script to manually push backend to Hugging Face Space
# Usage: ./push_to_huggingface.sh your_huggingface_token

set -e  # Exit on error

if [ -z "$1" ]; then
    echo "Error: Hugging Face token is required"
    echo "Usage: ./push_to_huggingface.sh your_huggingface_token"
    exit 1
fi

TOKEN="$1"

echo -e "\033[36mStarting manual Hugging Face deployment...\033[0m"

# Create a temporary directory for the Hugging Face repo
HF_DIR="./hf-space"
if [ -d "$HF_DIR" ]; then
    echo -e "\033[33mRemoving existing HF directory...\033[0m"
    rm -rf "$HF_DIR"
fi

# Make sure the directory is not tracked by Git
if [ -d ".git/modules/hf-space" ]; then
    echo -e "\033[33mRemoving Git submodule references...\033[0m"
    rm -rf ".git/modules/hf-space" 2>/dev/null || true
    git rm --cached "$HF_DIR" 2>/dev/null || true
    git reset "$HF_DIR" 2>/dev/null || true
fi

# Clone the Hugging Face repository
echo -e "\033[36mCloning Hugging Face repository...\033[0m"
export GIT_ASKPASS=echo
export GIT_USERNAME="$TOKEN"
export GIT_PASSWORD="$TOKEN"

git clone "https://huggingface.co/spaces/Ndg07/ASTROIQ" "$HF_DIR" || {
    echo -e "\033[31mFailed to clone repository\033[0m"
    exit 1
}

echo -e "\033[32mRepository cloned successfully!\033[0m"

# List contents of cloned repo
echo -e "\033[36mContents of cloned repository:\033[0m"
ls -la "$HF_DIR"

# Set up Git LFS in the Hugging Face repository
echo -e "\033[36mSetting up Git LFS for binary files...\033[0m"
cd "$HF_DIR"

# Initialize Git LFS if not already initialized
git lfs install || echo "Git LFS may not be installed. Please install it."

# Track binary files with Git LFS
echo -e "\033[36mTracking binary files with Git LFS...\033[0m"
cat > .gitattributes << EOL
*.dll filter=lfs diff=lfs merge=lfs -text
*.so filter=lfs diff=lfs merge=lfs -text
*.dylib filter=lfs diff=lfs merge=lfs -text
*.bin filter=lfs diff=lfs merge=lfs -text
*.pkl filter=lfs diff=lfs merge=lfs -text
*.h5 filter=lfs diff=lfs merge=lfs -text
*.model filter=lfs diff=lfs merge=lfs -text
*.onnx filter=lfs diff=lfs merge=lfs -text
*.pt filter=lfs diff=lfs merge=lfs -text
*.pth filter=lfs diff=lfs merge=lfs -text
*.zip filter=lfs diff=lfs merge=lfs -text
*.tar.gz filter=lfs diff=lfs merge=lfs -text
EOL

git add .gitattributes
git commit -m "Set up Git LFS for binary files" || echo "No changes to commit for Git LFS setup"

cd ..

# Copy backend files to Hugging Face directory
echo -e "\033[36mCopying backend files...\033[0m"
if [ ! -d "./backend" ]; then
    echo -e "\033[31mBackend directory not found!\033[0m"
    exit 1
fi

# Check if rsync is available
if command -v rsync &> /dev/null; then
    echo -e "\033[36mUsing rsync to copy files...\033[0m"
    rsync -av --delete --exclude='.git' ./backend/ "$HF_DIR/"
else
    echo -e "\033[33mrsync not found, using cp instead...\033[0m"
    # First, remove all files except .git and .gitattributes in the target directory
    find "$HF_DIR" -mindepth 1 -not -path "$HF_DIR/.git*" -not -name ".gitattributes" -delete
    
    # Then copy all files from backend to the target directory
    cp -r ./backend/* "$HF_DIR/"
    
    # Copy hidden files too (except .git)
    find ./backend -name ".*" -not -path "*/\.git*" -exec cp -r {} "$HF_DIR/" \; 2>/dev/null || true
fi

# Check if files were copied
echo -e "\033[36mContents after copying:\033[0m"
ls -la "$HF_DIR"

# Commit and push changes
echo -e "\033[36mCommitting and pushing changes...\033[0m"
cd "$HF_DIR"

git config user.name "NayandG07"
git config user.email "nayandg8@gmail.com"

# Convert any existing binary files to LFS
echo -e "\033[36mMigrating binary files to Git LFS...\033[0m"
if [ -d ".libs" ]; then
    find .libs -name "*.dll" -type f -exec git lfs track {} \;
fi

# Add all files
git add .

# Show status
git status

# Commit changes
if git commit -m "Manual update from local script"; then
    echo -e "\033[36mChanges committed, pushing to Hugging Face...\033[0m"
    
    # Try pushing with LFS
    if git push; then
        echo -e "\033[32mChanges pushed successfully!\033[0m"
    else
        echo -e "\033[33mPush failed, trying to fix binary files...\033[0m"
        
        # If push fails, try to fix binary files manually
        find . -name "*.dll" -o -name "*.so" -o -name "*.dylib" -o -name "*.bin" | while read file; do
            echo "Converting $file to LFS"
            git rm --cached "$file"
            git lfs track "$file"
            git add "$file"
        done
        
        git commit -m "Convert binary files to LFS" || echo "No binary files to convert"
        
        # Try pushing again
        git push || {
            echo -e "\033[31mFailed to push changes\033[0m"
            exit 1
        }
        echo -e "\033[32mChanges pushed successfully after LFS conversion!\033[0m"
    fi
else
    echo -e "\033[33mNo changes to commit\033[0m"
fi

cd - > /dev/null

echo -e "\033[32mDeployment completed successfully!\033[0m"

# Add the directory to .gitignore to prevent accidental commits
if [ ! -f ".gitignore" ]; then
    echo "hf-space/" > .gitignore
    echo -e "\033[36mCreated .gitignore and added hf-space/ to it\033[0m"
elif ! grep -q "hf-space/" .gitignore; then
    echo -e "\nhf-space/" >> .gitignore
    echo -e "\033[36mAdded hf-space/ to .gitignore\033[0m"
fi

# Clean up environment variables
unset GIT_ASKPASS
unset GIT_USERNAME
unset GIT_PASSWORD 