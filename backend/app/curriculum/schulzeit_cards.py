"""Explicit collection offers for the school unit."""
MISSION_CARDS = {
    "schooltime-timetable":["time-timetable","time-lesson","time-break","time-tuesday","school-german","time-maths"],
    "schooltime-clock":["time-clock","time-half","time-afternoon","time-rehearsal"],
    "schooltime-plan":["time-library","time-musicroom","time-piano","time-sing"],
    "library-schoolday":["time-clock","time-timetable","time-break"],
    "library-subjects":["school-german","time-maths","time-music"],
    "library-dayparts":["time-morning","time-afternoon","time-evening"],
    "music-time":["time-half","time-clock","time-rehearsal","time-fromto"],
    "music-schedule":["time-tuesday","time-lesson","sport-free","time-musicroom","time-sing"],
    "music-invitation":["time-tuesday","time-musicroom","time-rehearsal","time-sing","sport-free"],
}
GUESS_CARDS = {
    ("library-schoolday","clock"):"time-clock",
    ("library-schoolday","timetable"):"time-timetable",
    ("library-schoolday","break"):"time-break",
    ("library-subjects","german"):"school-german",
    ("library-subjects","maths"):"time-maths",
    ("library-subjects","music"):"time-music",
    ("library-dayparts","morning"):"time-morning",
    ("library-dayparts","afternoon"):"time-afternoon",
    ("library-dayparts","evening"):"time-evening",
}
