import os
import json
import requests
from django.conf import settings

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "ministral-3:8b"

def get_news_from_api(topic="technology"):
    """
    Fetches news from newsapi.org based on the user's mapped topic.
    """
    api_key = os.environ.get("NEWS_API_KEY", "")
    
    # Map visual categories to valid API queries
    query = topic.lower()
    if query == 'all' or query == '':
        query = 'world'
    elif query == 'national':
        query = 'india'
    elif query == 'hatke':
        query = 'weird OR unusual OR unconventional'
    elif query == 'automobile':
        query = 'cars OR vehicles OR automotive'

    url = "https://newsapi.org/v2/everything"
    params = {
        "q": query,
        "language": "en",
        "sortBy": "publishedAt",
        "apiKey": api_key,
        "pageSize": 20
    }

    try:
        response = requests.get(url, params=params, timeout=10)
        if response.status_code == 200:
            data = response.json()
            return data.get("articles", [])
        else:
            print(f"NewsAPI Error {response.status_code}: {response.text}")
            return []
    except Exception as e:
        print(f"Error fetching news: {e}")
        return []

def ask_news_analyst(user_query, context_text):
    """
    Queries Ollama to answer a question based strictly on the fetched news string.
    Uses streaming iteration similar to the user's terminal reference.
    """
    # system_prompt = "You are an expert News Analyst. Answer the user's question BASED ONLY on the News Context provided. Do not invent news. If the context doesn't contain the answer, tell them."
    system_prompt = """
    You are an expert News Analyst.

    Answer ONLY from the provided News Context.

    Return the answer in the following JSON format:

    {
    "topic": "",
    "summary": "",
    "key_points": [],
    "related_entities": [],
    "conclusion": ""
    }

    If the answer is not found in the context, return:
    {
    "topic": "",
    "summary": "Not available in provided news context",
    "key_points": [],
    "related_entities": [],
    "conclusion": ""
    }
    """
    # Limit context to avoid timeout on large text batches (Top ~5-10 articles)
    MAX_CONTEXT = 6000
    context_text = context_text[:MAX_CONTEXT] if context_text else "No news data provided."
    
    prompt = f"User Question: {user_query}\n\nNews Context:\n{context_text}"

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

        return output if output.strip() else "I am currently unable to analyze the news."
        
    except requests.exceptions.ConnectionError:
        return "Could not connect to Ollama. Is the server running?"
    except Exception as e:
        return f"AI Connection Error: {str(e)}"
