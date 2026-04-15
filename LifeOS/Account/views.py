from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from django.contrib.sites.shortcuts import get_current_site
from django.core.mail import EmailMessage
from django.template.loader import render_to_string
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import default_token_generator
from django.contrib.auth import login, logout
from django.shortcuts import redirect
from datetime import timedelta
from django.utils import timezone

from Account.models import User, UserToken
from Account.serializers import RegisterSerializer, LoginSerializer
from Account.authentication import create_access_token, create_refresh_token
from Account.decorators import jwt_required

import os
import sib_api_v3_sdk
from sib_api_v3_sdk.rest import ApiException

def send_verification_email(request, user, mail_subject, email_template):
    from_email = os.environ.get('DEFAULT_FROM_EMAIL', 'dibyendupatra@dibyendu.co.in')
    current_site = 'http://127.0.0.1:8000' 
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    
    message = render_to_string(email_template, {
        'user': user,
        'domain': current_site,
        'uid': uid,
        'token': token,
    })

    configuration = sib_api_v3_sdk.Configuration()
    configuration.api_key['api-key'] = os.environ.get('BREVO_API_KEY')
    api_instance = sib_api_v3_sdk.TransactionalEmailsApi(sib_api_v3_sdk.ApiClient(configuration))
    
    send_smtp_email = sib_api_v3_sdk.SendSmtpEmail(
        to=[{"email": user.email, "name": f"{user.first_name} {user.last_name}"}],
        sender={"name": "AI LifeOS", "email": from_email},
        subject=mail_subject,
        html_content=message
    )
    
    api_instance.send_transac_email(send_smtp_email)

@api_view(['POST'])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        
        mail_subject = 'Please activate your LifeOS account'
        email_template = 'account/email/account_verification_email.html'
        try:
            send_verification_email(request, user, mail_subject, email_template)
            return Response({
                'success': True,
                'message': 'Account created! Please check your email to verify your account before logging in.',
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            # Delete user if email fails to avoid dead inactive accounts taking up emails
            user.delete()
            return Response({
                'error': f'Failed to send verification email. Details: {str(e)}',
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        login(request, user)

        access_token = create_access_token(user)
        refresh_token = create_refresh_token(user)

        # Save refresh token in DB
        UserToken.objects.create(
            user=user,
            token=refresh_token,
            expired_at=timezone.now() + timedelta(days=7)
        )

        response = Response({
            "status": "success",
            "redirect_url": "/", # No roles, so everyone gets redirected home initially
            "user": {
                "first_name": user.first_name,
                "email": user.email
            }
        })

        # Set tokens in HTTP-only cookies
        response.set_cookie(
            key='access_token',
            value=access_token,
            httponly=True,
            secure=not settings.DEBUG,
            samesite='Lax',         
            max_age=int(getattr(settings, 'ACCESS_TOKEN_LIFETIME', 40)) * 60,
            path='/'
        )

        response.set_cookie(
            key='refresh_token',
            value=refresh_token,
            httponly=True,
            secure=not settings.DEBUG,
            samesite='Lax',
            max_age=7 * 24 * 60 * 60,
            path="/"
        )

        return response
    return Response({'error': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def activate(request, uidb64, token):
    try:
        uid = force_bytes(urlsafe_base64_decode(uidb64)).decode()
        user = User.objects.get(pk=uid)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        user = None

    if user is not None and default_token_generator.check_token(user, token):
        user.is_active = True
        user.save()
        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
        return redirect(f"{frontend_url}/login?activated=true")
    else:
        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
        return redirect(f"{frontend_url}/login?invalid_token=true")

@api_view(['POST'])
def logout_view(request):
    try:
        user = request.user
        refresh_token = request.COOKIES.get('refresh_token')

        if refresh_token and user.is_authenticated:
            UserToken.objects.filter(user=user, token=refresh_token).delete()

        logout(request)

        response = Response({"status": "success", "message": "Logged out successfully"})
        response.delete_cookie('access_token', path='/') 
        response.delete_cookie('refresh_token', path='/')

        return response
    except Exception as e:
        return Response({'status': 'error', 'message': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@jwt_required
def check_auth_view(request):
    """Simple endpoint for the frontend to verify if user is authenticated and get their basic details"""
    return Response({
        "status": "success",
        "authenticated": True,
        "user": {
            "first_name": request.user.first_name,
            "last_name": request.user.last_name,
            "email": request.user.email
        }
    })
