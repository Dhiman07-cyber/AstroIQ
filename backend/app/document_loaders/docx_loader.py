import os
import docx
from typing import List, Optional
from langchain.schema import Document

class DOCXLoader:
    def __init__(self, chunk_size: int = 4000, chunk_overlap: int = 200):
        """
        Initialize the DOCX document loader
        
        Args:
            chunk_size: Maximum size of each chunk
            chunk_overlap: Overlap between chunks
        """
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
    
    def load_file(self, file_path: str) -> List[Document]:
        """
        Load a DOCX file and convert it to a list of documents
        
        Args:
            file_path: Path to the DOCX file
            
        Returns:
            List of Document objects
        """
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")
            
        try:
            print(f"Loading DOCX: {file_path}")
            
            # Extract metadata
            file_name = os.path.basename(file_path)
            
            # Open the DOCX
            doc = docx.Document(file_path)
            
            # Extract metadata
            core_props = doc.core_properties
            
            metadata = {
                "source": file_path,
                "title": core_props.title or file_name,
                "author": core_props.author or "",
                "created": str(core_props.created) if core_props.created else "",
                "file_type": "docx",
                "paragraph_count": len(doc.paragraphs),
            }
            
            # Extract text from paragraphs
            paragraphs = []
            for para in doc.paragraphs:
                text = para.text.strip()
                if text:
                    paragraphs.append(text)
                    
            full_text = '\n\n'.join(paragraphs)
            
            # Create chunks
            documents = []
            if len(full_text) <= self.chunk_size:
                documents.append(Document(
                    page_content=full_text,
                    metadata=metadata
                ))
            else:
                chunks = self._chunk_text(full_text)
                for i, chunk in enumerate(chunks):
                    chunk_metadata = metadata.copy()
                    chunk_metadata.update({"chunk": i + 1})
                    
                    documents.append(Document(
                        page_content=chunk,
                        metadata=chunk_metadata
                    ))
            
            print(f"Extracted {len(documents)} chunks from DOCX")
            return documents
            
        except Exception as e:
            print(f"Error loading DOCX {file_path}: {str(e)}")
            return []
    
    def _chunk_text(self, text: str) -> List[str]:
        """
        Chunk text into smaller pieces
        
        Args:
            text: Text to chunk
            
        Returns:
            List of text chunks
        """
        chunks = []
        start = 0
        
        while start < len(text):
            end = min(start + self.chunk_size, len(text))
            
            # Try to find a good breaking point
            if end < len(text):
                # Look for paragraph breaks or sentences
                for break_char in ['\n\n', '\n', '. ', '? ', '! ']:
                    last_break = text.rfind(break_char, start, end)
                    if last_break > start + self.chunk_size / 2:
                        end = last_break + len(break_char)
                        break
            
            chunks.append(text[start:end])
            start = end - self.chunk_overlap if end < len(text) else end
            
        return chunks 