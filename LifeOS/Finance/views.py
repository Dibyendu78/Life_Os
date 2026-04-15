from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
import json

from Account.decorators import jwt_required
from .models import PaymentReceipt
from .ai_services import (
    extract_text_from_pdf,
    store_receipt_in_vector_db,
    retrieve_user_receipts,
    extract_financial_json_from_ollama,
    ask_financial_advisor
)

@api_view(['POST'])
@jwt_required
@parser_classes([MultiPartParser, FormParser])
def upload_receipt(request):
    """Handles PDF receipt uploads and extracts them immediately into ChromaDB."""
    user = request.user
    pdf_file = request.FILES.get('receipt')

    if not pdf_file:
        return Response({'error': 'No document uploaded.'}, status=status.HTTP_400_BAD_REQUEST)

    # 1. Save File to Postgres/SQLite (Django storage)
    receipt = PaymentReceipt.objects.create(user=user, pdf_file=pdf_file)

    # 2. Extract Document Text
    extracted_text = extract_text_from_pdf(receipt.pdf_file.path)

    if not extracted_text:
        return Response({
            'success': True, 
            'message': 'PDF uploaded, but we failed to parse text from it. Was it an image?'
            })

    # 3. Store in Vector Database associating via Foreign Key string
    vec_success = store_receipt_in_vector_db(
        doc_id=str(receipt.vector_db_id),
        user_id=user.id,
        document_text=extracted_text,
        category='receipt'
    )

    if vec_success:
        return Response({
            'success': True, 
            'message': 'Receipt safely uploaded and parsed into Local Vector Memory!'
        })
    else:
        return Response({'error': 'Failed embedding to Chroma.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@jwt_required
def get_finance_overview(request):
    """Extracts summary using Ollama model strictly rendering standard JSON representation."""
    user_id = request.user.id
    
    # Get combined top context across all user receipts over time
    context_docs = retrieve_user_receipts(user_id=user_id, query="transaction summary totals")
    combined_context = "\n---\n".join(context_docs)

    # Ask Ollama to summarize
    if combined_context.strip():
        data_json = extract_financial_json_from_ollama(combined_context)
    else:
        # Fallback if brand new user without data
        data_json = {
            "total_transaction": 0,
            "total_income": 0,
            "total_expenses": 0,
            "total_savings": 0
        }

    return Response({
        'status': 'success',
        'data': data_json
    })

@api_view(['POST'])
@jwt_required
def chat_with_finance(request):
    """Dynamic local chatbot focusing on finance recommendations."""
    user_query = request.data.get("query", "")
    
    if not user_query:
        return Response({'error': 'Missing query.'}, status=400)

    # Context query explicitly tailored to what they asked
    context_docs = retrieve_user_receipts(user_id=request.user.id, query=user_query, n_results=3)
    combined_context = "\n---\n".join(context_docs) if context_docs else ""
    
    print(f"[FINANCE CHAT] Query: {user_query}")
    print(f"[FINANCE CHAT] Context docs found: {len(context_docs)}")
    print(f"[FINANCE CHAT] Combined context length: {len(combined_context)}")

    advisor_response = ask_financial_advisor(user_query, combined_context)
    
    print(f"[FINANCE CHAT] Got advisor response: {advisor_response is not None}")
    print(f"[FINANCE CHAT] Response length: {len(advisor_response) if advisor_response else 0}")
    print(f"[FINANCE CHAT] Response preview: {advisor_response[:150] if advisor_response else 'NONE'}")
    
    if not advisor_response or not advisor_response.strip():
        # Fallback: provide generic financial advice
        advisor_response = f"I'd like to help with your question about {user_query.lower()}. Please upload your financial documents (receipts/statements) first so I can analyze your spending patterns and give personalized advice."
        print(f"[FINANCE CHAT] Using fallback response")

    print(f"[FINANCE CHAT] Final response being sent to frontend: {advisor_response[:100]}")
    return Response({
        "status": "success",
        "answer": advisor_response
    })
