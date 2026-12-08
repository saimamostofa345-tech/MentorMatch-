import uuid
from abc import ABC, abstractmethod
from django.conf import settings

class MeetingProviderInterface(ABC):
    @abstractmethod
    def create_meeting(self, booking_id: str, topic: str) -> dict:
        """
        Provisions a video room and returns a dict:
        {
            'provider': str,
            'meeting_url': str,
            'room_id': str
        }
        """
        pass

class JitsiMeetingAdapter(MeetingProviderInterface):
    """
    Standard Jitsi Meet adapter.
    Constructs tamper-proof room names without blocking external network roundtrips.
    """
    def __init__(self, base_url=None):
        self.base_url = base_url or getattr(settings, 'JITSI_BASE_URL', 'https://meet.jit.si').rstrip('/')

    def create_meeting(self, booking_id: str, topic: str) -> dict:
        # Generates cryptographically secure, unpredictable room slug
        room_token = uuid.uuid4().hex[:16]
        room_name = f"MentorMatch-{room_token}"
        meeting_url = f"{self.base_url}/{room_name}"

        return {
            'provider': 'JITSI',
            'meeting_url': meeting_url,
            'room_id': room_name,
        }

class LocalDevMeetingAdapter(MeetingProviderInterface):
    """Deterministic local testing adapter."""
    def create_meeting(self, booking_id: str, topic: str) -> dict:
        return {
            'provider': 'LOCAL_DEV',
            'meeting_url': f"https://mock-meet.mentormatch.internal/rooms/{booking_id}",
            'room_id': f"mock-room-{booking_id}",
        }

def get_meeting_provider() -> MeetingProviderInterface:
    provider_name = getattr(settings, 'MEETING_PROVIDER', 'JITSI').upper()
    if provider_name == 'LOCAL_DEV':
        return LocalDevMeetingAdapter()
    return JitsiMeetingAdapter()

