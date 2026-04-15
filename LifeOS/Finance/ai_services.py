import os
import json
import requests
import chromadb
from PyPDF2 import PdfReader
from django.conf import settings

# Initialize ChromaDB at LifeOS/chroma_db
chroma_path = os.path.join(settings.BASE_DIR, "chroma_db")
client = chromadb.PersistentClient(path=chroma_path)
collection = client.get_or_create_collection(name="user_receipts")

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "ministral-3:8b"

def extract_text_from_pdf(file_path):
    """Fallback text extractor if it's a generated digital PDF."""
    try:
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + "\n"
        return text.strip()
    except Exception as e:
        print(f"Failed to read PDF: {e}")
        return ""

def store_receipt_in_vector_db(doc_id, user_id, document_text, category="receipt"):
    """Inserts an extracted document string into Chromadb tied to a user."""
    if not document_text:
        return False
        
    collection.upsert(
        ids=[doc_id],
        documents=[document_text],
        metadatas=[{"user_id": str(user_id), "category": category}]
    )
    return True

def retrieve_user_receipts(user_id, query="finance", n_results=5):
    """Retrieve top matches specific to exactly this user."""
    results = collection.query(
        query_texts=[query],
        n_results=n_results,
        where={"user_id": str(user_id)}
    )
    
    docs = results.get('documents', [])
    if not docs or not docs[0]:
        return []

    return docs[0]

def extract_financial_json_from_ollama(context_text):
    """
    Hits Ollama asking for a pure JSON output matching the user's specific request.
    """
    MAX_CONTEXT = 4000
    context_text = context_text[:MAX_CONTEXT]
    
    prompt = f"""
    You MUST return ONLY valid JSON. No explanation, no text, no markdown.

    Format:
    {{
    "total_transaction": number,
    "total_income": number,
    "total_expenses": number,
    "total_savings": number
    }}

    Use ONLY the data below.

    Receipt Data:
    {context_text}
    """

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": True,
        "format": "json"
    }

    output = ""
    try:
        response = requests.post(OLLAMA_URL, json=payload, stream=True, timeout=None)
        
        if response.status_code != 200:
            print(f"Error: Received status code {response.status_code}")
            return {"total_transaction": 0, "total_income": 0, "total_expenses": 0, "total_savings": 0}

        for line in response.iter_lines():
            if line:
                try:
                    data = json.loads(line.decode("utf-8"))
                    chunk = data.get("response")
                    if chunk:
                        output += chunk
                    if data.get("done"):
                        break
                except json.JSONDecodeError:
                    pass

        if output:
            try:
                return json.loads(output)
            except json.JSONDecodeError:
                print(" Invalid JSON from Ollama:", output)
                
    except requests.exceptions.ConnectionError:
        print(" Could not connect to Ollama. Is the server running?")
    except Exception as e:
        print(f"Ollama JSON Extraction failed: {e}")

    return {
        "total_transaction": 0,
        "total_income": 0,
        "total_expenses": 0,
        "total_savings": 0
    }

def ask_financial_advisor(user_query, context_text):
    """
    Chatbot endpoint ONLY for finance using fixed context.
    """
    system_prompt = "You are an expert AI Financial Advisor. Based ONLY on the user's provided receipt transaction data, answer their financial question accurately and concisely. Also offer a proactive financial recommendation they must take over."
    
    MAX_CONTEXT = 4000
    context_text = context_text[:MAX_CONTEXT] if context_text else "No financial data available yet."
    
    prompt = f"User Question: {user_query}\n\nUser Receipt Context Data:\n{context_text}"

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "system": system_prompt,
        "stream": True
    }

    output = ""
    try:
        response = requests.post(OLLAMA_URL, json=payload, stream=True, timeout=None)
        
        if response.status_code != 200:
            return f"Error: Received status code {response.status_code} from AI engine."

        for line in response.iter_lines():
            if line:
                try:
                    data = json.loads(line.decode("utf-8"))
                    chunk = data.get("response")
                    if chunk:
                        output += chunk
                    if data.get("done"):
                        break
                except json.JSONDecodeError:
                    pass

        return output if output.strip() else "I am currently unable to analyze the data."
        
    except requests.exceptions.ConnectionError:
        return "Could not connect to Ollama. Is the server running?"
    except Exception as e:
        return f"AI Connection Error: {str(e)}"
