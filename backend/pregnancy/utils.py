from datetime import date


def calculate_pregnancy_progress(last_menstrual_period):

    today = date.today()

    total_days = (today - last_menstrual_period).days

    if total_days < 0:
        return {
            "error": "Last menstrual period cannot be in the future."
        }

    pregnancy_weeks = total_days // 7
    pregnancy_days = total_days % 7

    if pregnancy_weeks < 13:
        trimester = "First Trimester"

    elif pregnancy_weeks < 28:
        trimester = "Second Trimester"

    else:
        trimester = "Third Trimester"

    due_date = last_menstrual_period + __import__(
        "datetime"
    ).timedelta(days=280)

    days_remaining = (due_date - today).days

    return {
        "pregnancy_week": pregnancy_weeks,
        "pregnancy_day": pregnancy_days,
        "trimester": trimester,
        "due_date": due_date,
        "days_remaining": days_remaining,
        "progress_percentage": round(
            (total_days / 280) * 100, 2
        )
    }