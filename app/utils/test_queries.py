import requests
import json
import time
import sys
import os
from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from rich import box
from rich.prompt import Prompt
from rich.markdown import Markdown

# Initialize rich console
console = Console()

# Default API URL
API_URL = "http://localhost:8000"

# Test queries grouped by category
TEST_QUERIES = {
    "Rainfall": [
        "What is the average annual rainfall in North East India?",
        "Compare rainfall data between North India and North East India",
        "Which region in India receives the highest rainfall?",
        "How much rainfall did Meghalaya receive in August 2023?",
        "What is the annual rainfall in Cherrapunji?",
    ],
    "Satellite": [
        "What satellites does ISRO currently have in orbit?",
        "Tell me about INSAT-3D's capabilities",
        "What is the resolution of Cartosat imagery?",
        "How many earth observation satellites does ISRO operate?",
        "What is the difference between RISAT and Oceansat?",
    ],
    "Climate": [
        "How is satellite data used to track deforestation in India?",
        "What information can you provide about air quality monitoring from space?",
        "How does ISRO monitor sea surface temperature?",
        "Can satellite data predict droughts?",
        "Show me information about glacial melting in the Himalayas",
    ],
    "Agriculture": [
        "How does ISRO satellite data help farmers?",
        "What crop prediction models are available through MOSDAC?",
        "Tell me about soil moisture monitoring from satellites",
        "How accurate are crop yield predictions from satellite data?",
        "What information do you have on crop health monitoring?",
    ],
    "Disaster": [
        "How does ISRO help with cyclone forecasting?",
        "What data is available for flood monitoring?",
        "How quickly can ISRO provide data during natural disasters?",
        "Tell me about forest fire detection using satellite data",
        "What role does ISRO play in disaster response?",
    ],
    "Ocean": [
        "What information does ISRO provide about ocean color?",
        "Tell me about sea surface temperature monitoring",
        "How does ISRO track ocean currents?",
        "What data is available about coastal erosion?",
        "How accurate is ISRO's sea state forecasting?",
    ],
    "Technical": [
        "What data formats are available for download from MOSDAC?",
        "How can I access historical satellite imagery?",
        "Tell me about the APIs available for accessing ISRO data",
        "What machine learning applications are being developed with ISRO data?",
        "How do I interpret INSAT-3D infrared imagery?",
    ],
    "General": [
        "What are ISRO's major achievements in the past 5 years?",
        "Tell me about the Chandrayaan missions",
        "How does ISRO collaborate with other space agencies?",
        "What are ISRO's future mission plans?",
        "How do I apply for internships or jobs at ISRO?",
    ]
}

def check_api_health(api_url=API_URL):
    """Check if the API is healthy and available"""
    try:
        health_response = requests.get(f"{api_url}/health")
        health_data = health_response.json()
        
        if health_response.status_code != 200 or health_data.get("status") != "ok":
            console.print(Panel(f"[bold red]API is not healthy: {health_data}", 
                               title="Error", border_style="red"))
            return False
        
        console.print(Panel("[bold green]API is healthy and available", 
                           title="API Health Check", border_style="green"))
        return True
            
    except requests.exceptions.ConnectionError:
        console.print(Panel(f"[bold red]Failed to connect to API at {api_url}. Make sure the backend server is running.", 
                           title="Connection Error", border_style="red"))
        return False
    except Exception as e:
        console.print(Panel(f"[bold red]Error checking API health: {str(e)}", 
                           title="Error", border_style="red"))
        return False

def query_api(query, api_url=API_URL, session_id="test-session"):
    """Query the API and return the response"""
    try:
        payload = {
            "query": query,
            "session_id": session_id
        }
        
        console.print(f"[yellow]Sending API request to: [bold]{api_url}/api/query[/bold]")
        response = requests.post(f"{api_url}/api/query", json=payload)
        
        if response.status_code != 200:
            console.print(Panel(f"[bold red]API request failed with status code {response.status_code}", 
                               title="Error", border_style="red"))
            return None
            
        return response.json()
        
    except Exception as e:
        console.print(Panel(f"[bold red]Error querying API: {str(e)}", 
                           title="Error", border_style="red"))
        return None

def display_api_response(response, query):
    """Display the API response in a formatted way"""
    if not response:
        return
        
    console.print(Panel(f"[bold cyan]Q: {query}", title="Query", border_style="cyan"))
    
    # Display the answer as Markdown
    try:
        answer = response.get("answer", "No answer provided")
        md = Markdown(answer)
        console.print(Panel(md, title="Answer", border_style="green"))
    except Exception:
        # Fallback to plain text if Markdown fails
        console.print(Panel(response.get("answer", "No answer provided"), 
                           title="Answer", 
                           border_style="green"))
    
    sources = response.get("sources", [])
    if sources:
        source_table = Table(title="Sources", box=box.ROUNDED)
        source_table.add_column("Source URL", style="cyan")
        
        for source in sources:
            source_table.add_row(source)
            
        console.print(source_table)
    
    console.print("\n" + "="*80 + "\n")

def run_test_queries(categories=None, delay=2, api_url=API_URL):
    """Run test queries from specified categories"""
    if not check_api_health(api_url):
        return
        
    session_id = f"test-session-{int(time.time())}"
    
    if not categories:
        categories = list(TEST_QUERIES.keys())
    
    for category in categories:
        if category not in TEST_QUERIES:
            console.print(f"[yellow]Category '{category}' not found. Skipping.")
            continue
            
        console.print(Panel(f"[bold blue]{category} Queries", border_style="blue"))
        
        for query in TEST_QUERIES[category]:
            console.print(f"[yellow]Sending query: [bold]{query}[/bold]")
            response = query_api(query, api_url, session_id)
            display_api_response(response, query)
            
            # Add delay between queries to avoid overwhelming the API
            if delay > 0:
                time.sleep(delay)
                
            # Option to continue to next query or exit
            if delay > 1:
                # Adding an option to skip the wait
                console.print("[blue]Press Enter to continue to next query immediately, or wait...")
                try:
                    # Wait for keypress with timeout
                    import msvcrt
                    import threading
                    
                    def check_key():
                        if msvcrt.kbhit():
                            msvcrt.getch()  # Clear the key
                            return True
                        return False
                    
                    # Check for keypress for up to delay seconds
                    for _ in range(int(delay)):
                        if check_key():
                            break
                        time.sleep(1)
                        
                except (ImportError, AttributeError):
                    # If msvcrt is not available (non-Windows), just wait
                    pass

def run_single_query(query, api_url=API_URL):
    """Run a single query and display the results"""
    if not check_api_health(api_url):
        return
        
    session_id = f"single-query-{int(time.time())}"
    console.print(f"[yellow]Sending query: [bold]{query}[/bold]")
    response = query_api(query, api_url, session_id)
    display_api_response(response, query)

def run_interactive_mode(api_url=API_URL):
    """Run in interactive mode, allowing the user to input queries"""
    if not check_api_health(api_url):
        return
        
    session_id = f"interactive-session-{int(time.time())}"
    
    console.print(Panel("[bold green]Interactive Query Mode", 
                       subtitle="Type 'exit' to quit", 
                       border_style="green"))
    
    while True:
        query = Prompt.ask("\n[bold cyan]Enter your query")
        
        if query.lower() in ["exit", "quit", "q"]:
            console.print("[yellow]Exiting interactive mode.")
            break
            
        response = query_api(query, api_url, session_id)
        display_api_response(response, query)

def display_available_categories():
    """Display the available query categories"""
    console.print(Panel("[bold green]Available Query Categories", border_style="green"))
    
    category_table = Table(title="Categories", box=box.ROUNDED)
    category_table.add_column("Category", style="cyan")
    category_table.add_column("Sample Queries", style="green")
    
    for category, queries in TEST_QUERIES.items():
        # Display category name and first 2 sample queries
        sample_queries = "\n".join([f"- {q[:50]}..." for q in queries[:2]])
        category_table.add_row(category, sample_queries)
        
    console.print(category_table)

if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="Test queries against the MOSDAC AI Assistant API")
    
    parser.add_argument("--api-url", type=str, default=API_URL, 
                        help="URL of the backend API")
    parser.add_argument("--category", type=str, choices=list(TEST_QUERIES.keys()) + ["all"], default="all",
                        help="Category of queries to run")
    parser.add_argument("--delay", type=float, default=2, 
                        help="Delay between queries in seconds")
    parser.add_argument("--query", type=str,
                        help="Run a single custom query")
    parser.add_argument("--interactive", action="store_true",
                        help="Run in interactive mode")
    parser.add_argument("--list-categories", action="store_true",
                        help="List available query categories")
    
    args = parser.parse_args()
    
    console.print(Panel("[bold green]MOSDAC AI Assistant Query Tester", 
                       subtitle="Test queries against the API", 
                       border_style="green"))
    
    if args.list_categories:
        display_available_categories()
    elif args.query:
        run_single_query(args.query, args.api_url)
    elif args.interactive:
        run_interactive_mode(args.api_url)
    else:
        categories = [args.category] if args.category != "all" else None
        run_test_queries(categories, args.delay, args.api_url)