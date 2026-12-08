from datetime import datetime, date, time, timedelta, timezone as dt_timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from django.utils import timezone
from apps.availability.models import AvailabilityRule, AvailabilityException, ExceptionType
from apps.bookings.models import Booking, BookingStatus

def generate_available_slots(mentor_id, start_date, end_date, target_tz_str='UTC', duration_minutes=45):
    """
    Computes all bookable, non-conflicting time slots for a mentor within a date range,
    converted to the requested target timezone.

    Returns:
        List of dicts:
        [{
            'start_at': ISO-UTC string,
            'end_at': ISO-UTC string,
            'display_start': formatted in target_tz,
            'display_end': formatted in target_tz
        }]
    """
    try:
        target_tz = ZoneInfo(target_tz_str)
    except (ZoneInfoNotFoundError, ValueError):
        target_tz = ZoneInfo('UTC')

    now_utc = timezone.now()
    min_bookable_utc = now_utc + timedelta(minutes=15)

    # 1. Fetch recurring rules for mentor
    rules = AvailabilityRule.objects.filter(mentor_id=mentor_id, is_active=True)

    # 2. Fetch exceptions covering the requested range (expanded by 1 day for timezone drift)
    range_start_dt = datetime.combine(start_date, time.min, tzinfo=dt_timezone.utc) - timedelta(days=1)
    range_end_dt = datetime.combine(end_date, time.max, tzinfo=dt_timezone.utc) + timedelta(days=1)

    exceptions = list(AvailabilityException.objects.filter(
        mentor_id=mentor_id,
        end_at__gte=range_start_dt,
        start_at__lte=range_end_dt
    ))
    block_exceptions = [e for e in exceptions if e.type == ExceptionType.BLOCK]
    extra_exceptions = [e for e in exceptions if e.type == ExceptionType.EXTRA_AVAILABILITY]

    # 3. Fetch active bookings in range
    active_bookings = list(Booking.objects.filter(
        mentor_id=mentor_id,
        status__in=[BookingStatus.PENDING, BookingStatus.CONFIRMED],
        end_at__gte=range_start_dt,
        start_at__lte=range_end_dt
    ))

    raw_candidate_slots = []

    # 4. Generate slots from recurring rules
    current_curr_date = start_date - timedelta(days=1)
    terminal_date = end_date + timedelta(days=1)

    while current_curr_date <= terminal_date:
        weekday = current_curr_date.weekday()
        matching_rules = [r for r in rules if r.weekday == weekday]

        for rule in matching_rules:
            if rule.effective_from and current_curr_date < rule.effective_from:
                continue
            if rule.effective_until and current_curr_date > rule.effective_until:
                continue

            try:
                rule_tz = ZoneInfo(rule.timezone)
            except (ZoneInfoNotFoundError, ValueError):
                rule_tz = ZoneInfo('UTC')

            # Build localized start and end datetime
            local_rule_start = datetime.combine(current_curr_date, rule.start_time, tzinfo=rule_tz)
            local_rule_end = datetime.combine(current_curr_date, rule.end_time, tzinfo=rule_tz)

            # Slide duration windows across the interval
            slot_cursor = local_rule_start
            step = timedelta(minutes=duration_minutes)

            while slot_cursor + step <= local_rule_end:
                slot_end = slot_cursor + step
                # Convert to UTC
                slot_start_utc = slot_cursor.astimezone(dt_timezone.utc)
                slot_end_utc = slot_end.astimezone(dt_timezone.utc)

                raw_candidate_slots.append((slot_start_utc, slot_end_utc))
                slot_cursor = slot_end

        current_curr_date += timedelta(days=1)

    # 5. Add extra availability slots
    for extra in extra_exceptions:
        slot_cursor = extra.start_at
        step = timedelta(minutes=duration_minutes)
        while slot_cursor + step <= extra.end_at:
            raw_candidate_slots.append((slot_cursor, slot_cursor + step))
            slot_cursor += step

    # 6. Filter candidate slots
    valid_slots = []
    seen = set()

    for start_utc, end_utc in sorted(raw_candidate_slots, key=lambda x: x[0]):
        # Deduplicate
        slot_key = (start_utc, end_utc)
        if slot_key in seen:
            continue
        seen.add(slot_key)

        # Must not be in the past
        if start_utc < min_bookable_utc:
            continue

        # Check target date filter in target timezone
        start_in_target_tz = start_utc.astimezone(target_tz)
        if not (start_date <= start_in_target_tz.date() <= end_date):
            continue

        # Check block exceptions: conflict if block.start < slot.end AND block.end > slot.start
        is_blocked = any(
            b.start_at < end_utc and b.end_at > start_utc
            for b in block_exceptions
        )
        if is_blocked:
            continue

        # Check active bookings: conflict if booking.start < slot.end AND booking.end > slot.start
        is_booked = any(
            b.start_at < end_utc and b.end_at > start_utc
            for b in active_bookings
        )
        if is_booked:
            continue

        # Format output
        end_in_target_tz = end_utc.astimezone(target_tz)
        valid_slots.append({
            'start_at': start_utc.isoformat(),
            'end_at': end_utc.isoformat(),
            'display_start': start_in_target_tz.strftime('%Y-%m-%d %H:%M'),
            'display_end': end_in_target_tz.strftime('%H:%M'),
            'date': start_in_target_tz.strftime('%Y-%m-%d'),
            'time': start_in_target_tz.strftime('%H:%M')
        })

    return valid_slots

