from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
import json

from Account.decorators import jwt_required
from .ai_services import get_news_from_api, ask_news_analyst

@api_view(['GET'])
@jwt_required
def fetch_news(request):
    """
    Fetches latest aggregated articles based on the active tab category.
    """
    category = request.GET.get('category', 'All')
    articles_data = get_news_from_api(category)
    
    # Format into frontend expected structure
    formatted = []
    for i, a in enumerate(articles_data):
        if not a.get("title") or "[Removed]" in a.get("title", ""):
            continue
            
        formatted.append({
            "id": i,
            "title": a.get("title", "No Title"),
            "source": a.get("source", {}).get("name", "Unknown Source"),
            "time": a.get("publishedAt", "")[:10], # Truncate date
            "category": category,
            "excerpt": a.get("description", "No description available."),
            "url": a.get("url", "#"),
            "content": a.get("content", ""),
            "color": "var(--accent-blue)" # Default mapped color layout on frontend
        })
        
    return Response({
        'status': 'success',
        'articles': formatted
    })

@api_view(['POST'])
@jwt_required
def chat_with_news(request):
    """
    Takes questions and feeds recent news array into Ollama to chat exactly about the current feed.
    """
    user_query = request.data.get("query", "")
    context_articles = request.data.get("articles", [])
    
    if not user_query:
        return Response({'error': 'Missing query.'}, status=400)
        
    # Build text block from the articles provided by the frontend
    context_lines = []
    for a in context_articles[:10]: # Analyze top 10 articles only to save token bounds
        title = a.get("title", "")
        desc = a.get("excerpt", "")
        source = a.get("source", "")
        context_lines.append(f"Source: {source} | Title: {title}\nSummary: {desc}")
        
    combined_context = "\n---\n".join(context_lines)
    
    # Generate the safe Ollama Chat string
    advisor_response = ask_news_analyst(user_query, combined_context)
    
    return Response({
        "status": "success",
        "answer": advisor_response
    })
