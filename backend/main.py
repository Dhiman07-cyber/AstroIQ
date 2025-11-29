from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
from datetime import datetime, timedelta
import random

from dotenv import load_dotenv

from app.services.gemini_service import GeminiService
from app.services.vector_store_service import VectorStoreService
from app.services.firebase_service import FirebaseService
from app.crawlers.mosdac_crawler import MOSDACCrawler

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="MOSDAC AI Assistant API",
    description="AI Help Bot for Bhartiya Antariksh Hackathon 2025",
    version="1.0.0",
)

# Configure CORS
# Check if running in Hugging Face Spaces
is_hf_space = os.environ.get("SPACE_ID") is not None
if is_hf_space:
    # In Hugging Face Spaces, allow all origins for demo purposes
    allowed_origins = ["*"]
else:
    # Otherwise use environment variable or default
    allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
gemini_service = GeminiService()
vector_store = VectorStoreService()

# Initialize Firebase service with error handling
firebase_service = None
try:
    firebase_service = FirebaseService()
    firebase_initialized = True
except Exception as e:
    print(f"Firebase initialization error: {str(e)}")
    firebase_initialized = False

mosdac_crawler = MOSDACCrawler()

# Pydantic models
class QueryRequest(BaseModel):
    query: str
    session_id: Optional[str] = None
    user_id: Optional[str] = None

class QueryResponse(BaseModel):
    answer: str
    sources: List[str] = []
    session_id: str

class FeedbackRequest(BaseModel):
    session_id: str
    query_id: str
    feedback: int  # 1 for positive, 0 for negative
    comment: Optional[str] = None

class FilterParams(BaseModel):
    satellite: Optional[str] = "All Satellites"
    parameter: Optional[str] = "All Parameters"
    region: Optional[str] = "All Regions"
    dateFrom: Optional[str] = None
    dateTo: Optional[str] = None

class VisualizationParams(BaseModel):
    parameter: str
    satellite: str
    region: str
    dateFrom: Optional[str] = None
    dateTo: Optional[str] = None

@app.get("/")
async def root():
    return {"message": "MOSDAC AI Assistant API is running"}

@app.get("/health")
async def health_check():
    """Health check endpoint for the frontend to verify the backend is running"""
    # Add CORS headers directly for the health endpoint
    from fastapi.responses import JSONResponse
    import psutil
    import time
    import os
    
    # Get system metrics
    try:
        cpu_percent = psutil.cpu_percent(interval=0.1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        # Calculate uptime (approximate)
        boot_time = psutil.boot_time()
        uptime_seconds = time.time() - boot_time
        uptime_hours = uptime_seconds / 3600
        uptime_percentage = min(99.9, (uptime_hours / (24 * 30)) * 100)  # Rough monthly uptime
        
        # Get network connections
        connections = len(psutil.net_connections())
        
        # Get process info
        process = psutil.Process(os.getpid())
        process_memory = process.memory_info()
        
    except Exception:
        cpu_percent = 0
        memory = None
        disk = None
        uptime_percentage = 0
        connections = 0
        process_memory = None
    
    # Simulate some performance metrics (in a real app, these would be tracked)
    import random
    request_count = random.randint(100, 1000)  # Would be actual request counter
    avg_response_time = random.randint(50, 200)  # Would be actual average
    error_rate = round(random.uniform(0, 2), 1)  # Would be actual error rate
    
    status = {
        "status": "ok",
        "services": {
            "vector_store": "ok" if vector_store else "unavailable",
            "gemini": "ok" if gemini_service else "unavailable",
            "firebase": "ok" if firebase_initialized else "unavailable",
        },
        "environment": "Local Development" if not is_hf_space else "Remote Production",
        "metrics": {
            "cpu_usage": round(cpu_percent, 1) if cpu_percent else 0,
            "memory_usage": round(memory.percent, 1) if memory else 0,
            "memory_available": round(memory.available / (1024**3), 2) if memory else 0,  # GB
            "disk_usage": round(disk.percent, 1) if disk else 0,
            "uptime_percentage": round(uptime_percentage, 1),
            "request_count": request_count,
            "response_time_avg": avg_response_time,
            "active_connections": connections,
            "error_rate": error_rate,
            "process_memory_mb": round(process_memory.rss / (1024**2), 1) if process_memory else 0,
            "cpu_cores": psutil.cpu_count(),
            "load_average": os.getloadavg()[0] if hasattr(os, 'getloadavg') else 0
        },
        "timestamp": time.time()
    }
    
    # Create a response with CORS headers
    response = JSONResponse(content=status)
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "*"
    
    return response

@app.post("/api/query", response_model=QueryResponse)
async def process_query(request: QueryRequest):
    try:
        # Get relevant documents from vector store
        relevant_docs = vector_store.similarity_search(request.query)
        
        # Generate response using Gemini
        answer = gemini_service.generate_response(request.query, relevant_docs)
        
        # Log query to Firebase if available
        session_id = request.session_id or "local-session"
        if firebase_initialized and firebase_service:
            try:
                session_id = request.session_id or firebase_service.create_session(request.user_id)
                firebase_service.log_query(
                    session_id=session_id,
                    user_id=request.user_id,
                    query=request.query,
                    response=answer,
                    sources=[doc.metadata.get("source", "") for doc in relevant_docs]
                )
            except Exception as e:
                print(f"Firebase logging error: {str(e)}")
        
        return QueryResponse(
            answer=answer,
            sources=[doc.metadata.get("source", "") for doc in relevant_docs],
            session_id=session_id
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/feedback")
async def submit_feedback(request: FeedbackRequest):
    try:
        if not firebase_initialized or not firebase_service:
            return {"status": "skipped", "message": "Firebase not available"}
            
        firebase_service.log_feedback(
            session_id=request.session_id,
            query_id=request.query_id,
            feedback=request.feedback,
            comment=request.comment
        )
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/datasets")
async def get_datasets(filters: FilterParams):
    try:
        # Get all documents from vector store that match dataset criteria
        # For demonstration, we'll use a query that matches satellite data
        query = "satellite data"
        if filters.satellite != "All Satellites":
            query += f" {filters.satellite}"
        if filters.parameter != "All Parameters":
            query += f" {filters.parameter}"
        if filters.region != "All Regions":
            query += f" {filters.region}"
        
        docs = vector_store.similarity_search(query, k=10)
        
        # Transform documents into dataset format
        datasets = []
        for i, doc in enumerate(docs):
            metadata = doc.metadata
            # Extract information from document content and metadata
            dataset = {
                "id": f"dataset-{i+1}",
                "title": metadata.get("title", f"Dataset {i+1}"),
                "description": doc.page_content[:200] + "..." if len(doc.page_content) > 200 else doc.page_content,
                "satellite": metadata.get("satellite", "Unknown"),
                "parameter": metadata.get("parameter", "Various"),
                "captureDate": metadata.get("date", datetime.now().strftime("%Y-%m-%d")),
                "region": metadata.get("region", "India"),
                "resolution": metadata.get("resolution", "1km"),
                "fileSize": metadata.get("fileSize", "10 MB"),
                "downloadUrl": metadata.get("source", "#"),
                "previewUrl": metadata.get("preview", "#"),
            }
            datasets.append(dataset)
            
        return {"datasets": datasets}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/visualization")
async def get_visualization_data(params: VisualizationParams):
    try:
        # Create a query based on visualization parameters
        query = f"{params.parameter} {params.satellite} {params.region}"
        
        # Get relevant documents
        docs = vector_store.similarity_search(query, k=5)
        
        # Extract data points from documents (or generate if not available)
        # This is a placeholder - in a real implementation, you would parse actual data
        data_points = []
        today = datetime.now()
        
        # Generate parameter-specific values
        base_value = 10
        variance = 5
        y_axis_label = "Value"
        
        if params.parameter == "Sea Surface Temperature":
            base_value = 28
            variance = 4
            y_axis_label = "Temperature (°C)"
        elif params.parameter == "Aerosol Optical Depth":
            base_value = 0.5
            variance = 0.3
            y_axis_label = "AOD"
        elif params.parameter == "Rainfall":
            base_value = 5
            variance = 10
            y_axis_label = "Rainfall (mm)"
            
        # Generate 30 data points (would be replaced by actual data extraction)
        for i in range(30):
            date = today - timedelta(days=30-i)
            value = base_value + (random.random() - 0.5) * variance
            data_points.append({
                "date": date.strftime("%Y-%m-%d"),
                "value": round(value, 2)
            })
            
        return {
            "data": data_points,
            "title": f"{params.parameter} - {params.region} ({params.satellite})",
            "yAxisLabel": y_axis_label
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    import argparse
    
    parser = argparse.ArgumentParser(description="Run MOSDAC AI Assistant API server")
    parser.add_argument("--host", type=str, default="0.0.0.0", help="Host to run the server on")
    parser.add_argument("--port", type=int, default=8000, help="Port to run the server on")
    parser.add_argument("--reload", action="store_true", help="Enable auto-reload")
    parser.add_argument("--test", action="store_true", help="Run server tests")
    
    args = parser.parse_args()
    
    if args.test:
        # Run basic health checks
        try:
            assert vector_store is not None, "Vector store not initialized"
            assert gemini_service is not None, "Gemini service not initialized"
            print("Server tests passed!")
            exit(0)
        except Exception as e:
            print(f"Server test failed: {str(e)}")
            exit(1)
    
    print(f"Starting MOSDAC AI Assistant API on {args.host}:{args.port}")
    uvicorn.run("main:app", host=args.host, port=args.port, reload=args.reload) 