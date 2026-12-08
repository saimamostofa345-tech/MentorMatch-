from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import APIException

class BookingConflictException(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = 'A scheduling conflict occurred. The requested slot is no longer available.'
    default_code = 'booking_conflict'

class InvalidStateTransitionException(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = 'The requested booking state transition is invalid.'
    default_code = 'invalid_state_transition'

def custom_exception_handler(exc, context):
    """
    Standardized REST Framework exception handler.
    Ensures uniform JSON payload: { 'error': code, 'detail': msg, 'field_errors': {...} }
    """
    response = exception_handler(exc, context)

    if response is not None:
        custom_data = {
            'status_code': response.status_code,
            'error': getattr(exc, 'default_code', 'error'),
            'detail': str(exc.detail) if hasattr(exc, 'detail') and isinstance(exc.detail, (str, list)) else 'An error occurred.',
        }
        if isinstance(response.data, dict) and 'detail' not in response.data:
            custom_data['field_errors'] = response.data
        elif isinstance(response.data, dict):
            custom_data['detail'] = response.data.get('detail', custom_data['detail'])
        response.data = custom_data

    return response

