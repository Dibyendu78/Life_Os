from django.urls import path
from .views import fetch_news, chat_with_news

urlpatterns = [
    path('fetch/', fetch_news, name='fetch_news'),
    path('chat/', chat_with_news, name='chat_with_news'),
]
