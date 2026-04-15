from django.urls import path
from .views import upload_receipt, get_finance_overview, chat_with_finance

urlpatterns = [
    path('upload/', upload_receipt, name='upload_receipt'),
    path('overview/', get_finance_overview, name='finance_overview'),
    path('chat/', chat_with_finance, name='finance_chat'),
]
