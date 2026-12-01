"""Server-owned availability, including every authored unit boundary."""
from . import MISSIONS, UNITS

def available(mission, completed, active=()):
    if mission["id"] in completed or mission["id"] in active:
        return True
    first = next(item for item in MISSIONS if item["unit_id"] == mission["unit_id"])
    if mission["id"] == first["id"]:
        numbers = {unit["id"]: unit["number"] for unit in UNITS}
        current = numbers[mission["unit_id"]]
        if any(item["id"] not in completed for item in MISSIONS if numbers[item["unit_id"]] < current):
            return False
    return not mission["requires"] or mission["requires"] in completed
