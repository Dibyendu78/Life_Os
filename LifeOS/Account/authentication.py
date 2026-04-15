import jwt
from datetime import datetime, timedelta
from django.conf import settings

def create_access_token(user):
    lifetime = int(getattr(settings, 'ACCESS_TOKEN_LIFETIME', 40))
    payload = {
        'user_id': user.id,
        'email': user.email,
        'exp': datetime.utcnow() + timedelta(minutes=lifetime),
        'iat': datetime.utcnow(),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm='HS256')

def create_refresh_token(user):
    lifetime = int(getattr(settings, 'REFRESH_TOKEN_LIFETIME', 10080))  # 7 days
    payload = {
        'user_id': user.id,
        'exp': datetime.utcnow() + timedelta(minutes=lifetime),
        'iat': datetime.utcnow(),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm='HS256')

def decode_access_token(token):
    return jwt.decode(token, settings.SECRET_KEY, algorithms=['HS256'])
