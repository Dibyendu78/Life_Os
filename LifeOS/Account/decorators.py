from functools import wraps
from django.http import JsonResponse
from Account.authentication import decode_access_token
from Account.models import User

def jwt_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        token = request.COOKIES.get('access_token')
        
        if not token:
            # Check Authorization header as fallback if not using cookies exclusively
            auth_header = request.META.get('HTTP_AUTHORIZATION')
            if auth_header and auth_header.startswith('Bearer '):
                token = auth_header.split(' ')[1]
            else:
                return JsonResponse({'error': 'Unauthorized'}, status=401)

        try:
            payload = decode_access_token(token)
            user = User.objects.get(id=payload['user_id'])
            request.user = user
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=401)

        return view_func(request, *args, **kwargs)
    return wrapper
