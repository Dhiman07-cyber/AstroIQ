import os
import pickle
import numpy as np
from typing import List
from sklearn.neighbors import NearestNeighbors
from sentence_transformers import SentenceTransformer
from langchain.schema import Document

class VectorStoreService:
    def __init__(self, index_path: str = "vector_index"):
        """
        Initialize the vector store service
        
        Args:
            index_path: Path to save/load the index
        """
        self.index_path = index_path
        
        # Get cache directory from environment variable or use a default
        cache_dir = os.environ.get('SENTENCE_TRANSFORMERS_HOME', '/home/user/.cache/sentence_transformers')
        
        # Ensure cache directory exists
        os.makedirs(cache_dir, exist_ok=True)
        
        # Initialize model with explicit cache directory
        self.model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2', cache_folder=cache_dir)
        
        self.knn = NearestNeighbors(n_neighbors=5, metric='cosine')
        self.documents = []
        self.embeddings = None
        
        # Check if index exists
        index_file = os.path.join(index_path, "index.pkl")
        if os.path.exists(index_file):
            print(f"Loading existing vector index from {index_file}")
            with open(index_file, 'rb') as f:
                try:
                    data = pickle.load(f)
                    # Handle both tuple and dictionary formats for backward compatibility
                    if isinstance(data, tuple) and len(data) == 2:
                        docs, self.embeddings = data
                        # Convert InMemoryDocstore to list if needed
                        self.documents = list(docs) if hasattr(docs, '__iter__') else []
                    elif isinstance(data, dict):
                        docs = data.get('documents', [])
                        self.documents = list(docs) if hasattr(docs, '__iter__') else []
                        self.embeddings = data.get('embeddings')
                    else:
                        print("Warning: Invalid data format in index file. Starting with empty index.")
                        self.documents = []
                        self.embeddings = None
                    
                    # Ensure documents is always a list
                    if not isinstance(self.documents, list):
                        self.documents = list(self.documents) if hasattr(self.documents, '__iter__') else []
                    
                    if self.documents and self.embeddings is not None:
                        if len(self.documents) == self.embeddings.shape[0]:
                            self.knn.fit(self.embeddings)
                        else:
                            print("Warning: Number of documents doesn't match embeddings. Resetting index.")
                            self.documents = []
                            self.embeddings = None
                except Exception as e:
                    print(f"Error loading index: {str(e)}. Starting with empty index.")
                    self.documents = []
                    self.embeddings = None
    
    def add_documents(self, documents: List[Document]) -> None:
        """
        Add documents to the vector store
        
        Args:
            documents: List of documents to add
        """
        if not documents:
            return
        
        # Ensure documents is a list
        documents = list(documents) if hasattr(documents, '__iter__') else []
        if not documents:
            return
            
        # Get text content from documents
        texts = [doc.page_content for doc in documents]
        
        # Generate embeddings
        new_embeddings = self.model.encode(texts)
        
        # Update documents and embeddings
        self.documents.extend(documents)
        if self.embeddings is None:
            self.embeddings = new_embeddings
        else:
            self.embeddings = np.vstack([self.embeddings, new_embeddings])
        
        # Fit KNN with updated embeddings
        self.knn.fit(self.embeddings)
            
        # Save the updated index
        os.makedirs(self.index_path, exist_ok=True)
        index_file = os.path.join(self.index_path, "index.pkl")
        with open(index_file, 'wb') as f:
            # Save as tuple for better backward compatibility
            pickle.dump((self.documents, self.embeddings), f)
    
    def similarity_search(self, query: str, k: int = 5) -> List[Document]:
        """
        Search for documents similar to the query
        
        Args:
            query: The query string
            k: Number of documents to return
            
        Returns:
            List of similar documents
        """
        if not self.documents:
            print("Warning: No documents in vector store. Returning empty results.")
            return []
        
        # Generate query embedding
        query_embedding = self.model.encode([query])
        
        # Find k nearest neighbors
        distances, indices = self.knn.kneighbors(query_embedding, n_neighbors=min(k, len(self.documents)))
        
        # Return matched documents
        return [self.documents[i] for i in indices[0]]
    
    def reset_index(self) -> None:
        """Delete the current index and initialize an empty one"""
        import shutil
        
        if os.path.exists(self.index_path):
            shutil.rmtree(self.index_path)
        
        self.documents = []
        self.embeddings = None
        self.knn = NearestNeighbors(n_neighbors=5, metric='cosine') 