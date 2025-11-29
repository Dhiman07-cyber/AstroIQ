import os
import json
import datetime
import uuid
from typing import List, Optional, Dict, Any

import firebase_admin
from firebase_admin import credentials, firestore

class FirebaseService:
    def __init__(self):
        """Initialize the Firebase service"""
        self.db = None
        self.initialized = False
        
        try:
            # Check if Firebase is already initialized
            try:
                self.db = firestore.client()
                self.initialized = True
                print("Using existing Firebase app")
                return
            except:
                pass  # Not initialized yet, continue with initialization
                
            # Check if credentials are provided through environment variables
            project_id = os.getenv("FIREBASE_PROJECT_ID")
            private_key_id = os.getenv("FIREBASE_PRIVATE_KEY_ID")
            private_key = os.getenv("FIREBASE_PRIVATE_KEY")
            client_email = os.getenv("FIREBASE_CLIENT_EMAIL")
            client_id = os.getenv("FIREBASE_CLIENT_ID")
            client_x509_cert_url = os.getenv("FIREBASE_CLIENT_X509_CERT_URL")
            
            # If all environment variables are available, use them
            if all([project_id, private_key_id, private_key, client_email, client_id, client_x509_cert_url]):
                cred_dict = {
                    "type": "service_account",
                    "project_id": project_id,
                    "private_key_id": private_key_id,
                    "private_key": private_key.replace('\\n', '\n'),
                    "client_email": client_email,
                    "client_id": client_id,
                    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                    "token_uri": "https://oauth2.googleapis.com/token",
                    "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
                    "client_x509_cert_url": client_x509_cert_url,
                }
                
                try:
                    cred = credentials.Certificate(cred_dict)
                    firebase_admin.initialize_app(cred)
                    self.db = firestore.client()
                    self.initialized = True
                    print("Firebase initialized from environment variables")
                except Exception as e:
                    print(f"Failed to initialize Firebase from environment variables: {str(e)}")
            
            # If still not initialized, try service account file
            if not self.initialized:
                # Check for service account file
                service_account_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 
                                                 'firebase-credentials.json')
                
                if os.path.exists(service_account_path):
                    try:
                        # Check if the file is valid JSON and has required fields
                        with open(service_account_path, 'r') as f:
                            cred_content = json.load(f)
                            
                        if not all(key in cred_content for key in ['private_key', 'client_email']):
                            print("Warning: Firebase credentials file exists but is missing required fields.")
                            return
                            
                        cred = credentials.Certificate(service_account_path)
                        firebase_admin.initialize_app(cred)
                        self.db = firestore.client()
                        self.initialized = True
                        print("Firebase initialized from credentials file")
                    except json.JSONDecodeError:
                        print("Warning: Firebase credentials file exists but is not valid JSON.")
                    except Exception as e:
                        print(f"Failed to initialize Firebase from credentials file: {str(e)}")
                else:
                    # Print message but allow initialization to continue
                    print("Warning: Firebase credentials not found. Logging features will not work.")
        except Exception as e:
            print(f"Error initializing Firebase: {str(e)}")
            print("Firebase logging features will not be available.")
    
    def create_session(self, user_id: Optional[str] = None) -> str:
        """
        Create a new chat session
        
        Args:
            user_id: Optional user identifier
            
        Returns:
            The session ID
        """
        if not self.initialized or not self.db:
            return str(uuid.uuid4())  # Return a fake session ID when no Firebase
            
        try:
            session_id = str(uuid.uuid4())
            
            session_data = {
                "created_at": firestore.SERVER_TIMESTAMP,
                "user_id": user_id,
            }
            
            self.db.collection("sessions").document(session_id).set(session_data)
            
            return session_id
        except Exception as e:
            print(f"Error creating session: {str(e)}")
            return str(uuid.uuid4())
    
    def log_query(self, session_id: str, query: str, response: str, 
                 sources: List[str], user_id: Optional[str] = None) -> str:
        """
        Log a query and its response
        
        Args:
            session_id: The session ID
            query: The user's query
            response: The generated response
            sources: List of sources used for the response
            user_id: Optional user identifier
            
        Returns:
            The query document ID
        """
        if not self.initialized or not self.db:
            return str(uuid.uuid4())  # Return a fake query ID when no Firebase
        
        try:    
            query_id = str(uuid.uuid4())
            
            query_data = {
                "session_id": session_id,
                "user_id": user_id,
                "query": query,
                "response": response,
                "sources": sources,
                "timestamp": firestore.SERVER_TIMESTAMP,
            }
            
            self.db.collection("queries").document(query_id).set(query_data)
            
            return query_id
        except Exception as e:
            print(f"Error logging query: {str(e)}")
            return str(uuid.uuid4())
    
    def log_feedback(self, session_id: str, query_id: str, 
                   feedback: int, comment: Optional[str] = None) -> None:
        """
        Log feedback for a query
        
        Args:
            session_id: The session ID
            query_id: The query ID
            feedback: 1 for positive, 0 for negative
            comment: Optional comment
        """
        if not self.initialized or not self.db:
            return  # Do nothing when no Firebase
        
        try:    
            feedback_data = {
                "session_id": session_id,
                "query_id": query_id,
                "rating": feedback,
                "comment": comment,
                "timestamp": firestore.SERVER_TIMESTAMP,
            }
            
            self.db.collection("feedback").add(feedback_data)
        except Exception as e:
            print(f"Error logging feedback: {str(e)}")
            return 