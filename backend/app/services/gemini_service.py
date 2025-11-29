import os
import time
from typing import List
import google.generativeai as genai
from langchain.schema import Document

class GeminiService:
    def __init__(self, timeout_seconds: int = 30):
        """
        Initialize the Gemini service
        
        Args:
            timeout_seconds: Timeout for API calls in seconds
        """
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY environment variable is not set. Please set it in the .env file.")
        
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-2.5-flash')
        self.timeout_seconds = timeout_seconds
    
    def generate_response(self, query: str, docs: List[Document]) -> str:
        """
        Generate a response using Gemini Pro based on the query and retrieved documents
        
        Args:
            query: The user's query
            docs: List of retrieved documents relevant to the query
            
        Returns:
            Generated response
        """
        start_time = time.time()
        
        # Prepare context from retrieved documents
        # Limit context size to avoid token limits
        max_context_length = 10000
        context = ""
        for doc in docs:
            if len(context) + len(doc.page_content) > max_context_length:
                # If adding this document would exceed the limit, stop
                break
            context += doc.page_content + "\n\n"
        
        # Build the prompt with context and query
        prompt = f'''You are a data analysis assistant specializing in meteorological and oceanographic measurements.
        Your task is to analyze and present numerical data from the following dataset in a clear, factual manner.
        
        Focus on:
        1. Precise numerical measurements
        2. Time periods and dates
        3. Geographic locations
        4. Statistical comparisons
        5. Data sources and collection methods
        
        Dataset to analyze:
        {context}
        
        Analysis request: {query}
        
        Please provide a structured analysis of the relevant measurements and statistics.
        '''
        
        try:
            # Generate response with timeout handling
            response = self.model.generate_content(
                prompt,
                generation_config={
                    "temperature": 0.2,  # Lower temperature for more factual responses
                    "top_p": 0.95,
                    "top_k": 40,
                    "max_output_tokens": 3072,  # Increased for more detailed responses
                },
                safety_settings=[
                    {
                        "category": "HARM_CATEGORY_DANGEROUS",
                        "threshold": "BLOCK_NONE"
                    },
                    {
                        "category": "HARM_CATEGORY_HARASSMENT",
                        "threshold": "BLOCK_NONE"
                    },
                    {
                        "category": "HARM_CATEGORY_HATE_SPEECH",
                        "threshold": "BLOCK_NONE"
                    },
                    {
                        "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                        "threshold": "BLOCK_NONE"
                    },
                    {
                        "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                        "threshold": "BLOCK_NONE"
                    }
                ]
            )
            
            elapsed_time = time.time() - start_time
            print(f"Gemini response generated in {elapsed_time:.2f} seconds")
            
            # Properly handle the response
            if hasattr(response, 'text'):
                return response.text
            elif hasattr(response, 'candidates') and response.candidates:
                # Check finish reason
                for candidate in response.candidates:
                    if hasattr(candidate, 'finish_reason'):
                        if candidate.finish_reason == "SAFETY":
                            # Check if the query is about weather/climate data
                            weather_keywords = ['rainfall', 'climate', 'weather', 'precipitation', 'monsoon', 'temperature']
                            if any(keyword in query.lower() for keyword in weather_keywords):
                                # Allow weather-related queries
                                if hasattr(candidate, 'content') and hasattr(candidate.content, 'parts'):
                                    return candidate.content.parts[0].text
                            return "I'm sorry, but I cannot provide information on this topic due to content safety policies."
                        elif candidate.finish_reason == "RECITATION":
                            return "I'm sorry, but I cannot respond to this query as it might involve recitation of potentially harmful content."
                
                # Try to get parts from candidates
                for candidate in response.candidates:
                    if hasattr(candidate, 'content') and hasattr(candidate.content, 'parts'):
                        parts = candidate.content.parts
                        if parts:
                            return parts[0].text
                
                return "I processed your request but couldn't generate an appropriate response."
            else:
                return "I'm sorry, but I couldn't generate a response for your query."
            
        except Exception as e:
            elapsed_time = time.time() - start_time
            print(f"Error generating Gemini response after {elapsed_time:.2f} seconds: {str(e)}")
            
            if "finish_reason" in str(e) and "2" in str(e):
                return "I'm sorry, but I cannot provide information on this topic due to content safety policies."
            
            if elapsed_time >= self.timeout_seconds:
                return "I'm sorry, but the request timed out. Please try again with a simpler query or try again later."
            else:
                return "I encountered an error processing your request. Please try rephrasing your question." 