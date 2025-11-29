# PowerShell script to manually push backend to Hugging Face Space
# Usage: .\push_to_huggingface.ps1 -Token "your_huggingface_token"

param (
    [Parameter(Mandatory=$true)]
    [string]$Token
)

$ErrorActionPreference = "Stop"

Write-Host "Starting manual Hugging Face deployment..." -ForegroundColor Cyan

# Create a temporary directory for the Hugging Face repo
$hfDir = ".\hf-space"
if (Test-Path $hfDir) {
    Write-Host "Removing existing HF directory..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force $hfDir
}

# Make sure the directory is not tracked by Git
if (Test-Path ".git\modules\hf-space") {
    Write-Host "Removing Git submodule references..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force ".git\modules\hf-space" -ErrorAction SilentlyContinue
    git rm --cached $hfDir -ErrorAction SilentlyContinue
}

# Clone the Hugging Face repository
Write-Host "Cloning Hugging Face repository..." -ForegroundColor Cyan
$env:GIT_ASKPASS = "echo"
$env:GIT_USERNAME = $Token
$env:GIT_PASSWORD = $Token

try {
    git clone "https://huggingface.co/spaces/Ndg07/ASTROIQ" $hfDir
    if (-not $?) { throw "Failed to clone repository" }
    
    Write-Host "Repository cloned successfully!" -ForegroundColor Green
    
    # List contents of cloned repo
    Write-Host "Contents of cloned repository:" -ForegroundColor Cyan
    Get-ChildItem -Path $hfDir -Force
    
    # Set up Git LFS in the Hugging Face repository
    Write-Host "Setting up Git LFS for binary files..." -ForegroundColor Cyan
    Push-Location $hfDir
    
    # Initialize Git LFS if not already initialized
    git lfs install
    if (-not $?) { 
        Write-Host "Git LFS may not be installed. Please install it." -ForegroundColor Yellow
    }
    
    # Track binary files with Git LFS
    Write-Host "Tracking binary files with Git LFS..." -ForegroundColor Cyan
    @"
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
"@ | Out-File -FilePath ".gitattributes" -Encoding utf8
    
    git add .gitattributes
    $commitResult = git commit -m "Set up Git LFS for binary files"
    if ($commitResult -match "nothing to commit") {
        Write-Host "No changes to commit for Git LFS setup" -ForegroundColor Yellow
    }
    
    Pop-Location
    
    # Copy backend files to Hugging Face directory
    Write-Host "Copying backend files..." -ForegroundColor Cyan
    if (-not (Test-Path ".\backend")) {
        throw "Backend directory not found!"
    }
    
    # Use robocopy for better control and logging
    # Exclude .git directory but keep .gitattributes
    robocopy .\backend $hfDir /E /XD .git /XF .gitattributes /NFL /NDL
    
    # Check if files were copied
    Write-Host "Contents after copying:" -ForegroundColor Cyan
    Get-ChildItem -Path $hfDir -Force
    
    # Commit and push changes
    Write-Host "Committing and pushing changes..." -ForegroundColor Cyan
    Push-Location $hfDir
    
    git config user.name "NayandG07"
    git config user.email "nayandg8@gmail.com"
    
    # Convert any existing binary files to LFS
    Write-Host "Migrating binary files to Git LFS..." -ForegroundColor Cyan
    if (Test-Path ".libs") {
        Get-ChildItem -Path ".libs" -Filter "*.dll" -Recurse | ForEach-Object {
            git lfs track $_.FullName
        }
    }
    
    # Add all files
    git add .
    git status
    
    # Commit changes
    $commitResult = git commit -m "Manual update from local script"
    if ($commitResult -match "nothing to commit") {
        Write-Host "No changes to commit" -ForegroundColor Yellow
    } else {
        Write-Host "Changes committed, pushing to Hugging Face..." -ForegroundColor Cyan
        
        # Try pushing with LFS
        $pushSuccess = $false
        try {
            git push
            $pushSuccess = $true
            Write-Host "Changes pushed successfully!" -ForegroundColor Green
        } catch {
            Write-Host "Push failed, trying to fix binary files..." -ForegroundColor Yellow
            
            # If push fails, try to fix binary files manually
            Get-ChildItem -Path "." -Include "*.dll","*.so","*.dylib","*.bin" -Recurse | ForEach-Object {
                Write-Host "Converting $($_.Name) to LFS" -ForegroundColor Yellow
                git rm --cached $_.FullName
                git lfs track $_.FullName
                git add $_.FullName
            }
            
            git commit -m "Convert binary files to LFS" -ErrorAction SilentlyContinue
            
            # Try pushing again
            git push
            if ($?) {
                $pushSuccess = $true
                Write-Host "Changes pushed successfully after LFS conversion!" -ForegroundColor Green
            }
        }
        
        if (-not $pushSuccess) {
            throw "Failed to push changes"
        }
    }
    
    Pop-Location
    
    Write-Host "Deployment completed successfully!" -ForegroundColor Green
    
    # Add the directory to .gitignore to prevent accidental commits
    if (-not (Test-Path ".gitignore")) {
        "hf-space/" | Out-File -FilePath ".gitignore" -Append
        Write-Host "Added hf-space/ to .gitignore" -ForegroundColor Cyan
    } elseif (-not (Select-String -Path ".gitignore" -Pattern "hf-space/" -Quiet)) {
        "`nhf-space/" | Out-File -FilePath ".gitignore" -Append
        Write-Host "Added hf-space/ to .gitignore" -ForegroundColor Cyan
    }
    
} catch {
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host "Deployment failed!" -ForegroundColor Red
    exit 1
} finally {
    # Clean up environment variables
    Remove-Item Env:\GIT_ASKPASS -ErrorAction SilentlyContinue
    Remove-Item Env:\GIT_USERNAME -ErrorAction SilentlyContinue
    Remove-Item Env:\GIT_PASSWORD -ErrorAction SilentlyContinue
} 