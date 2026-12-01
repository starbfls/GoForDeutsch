"""Unit 3 explicit card collection and shared-word reuse."""
MISSION_CARDS = {
    "baseball-notice":["sport-baseball","sport-training","sport-saturday","sport-time","sport-meet"],
    "baseball-messages":["sport-baseball","sport-cycling","sport-running","sport-sunday","park-bench"],
    "baseball-plan":["school-football","sport-baseball","sport-training","sport-meet"],
    "sports-ballgames":["sport-baseball","school-football","sport-tabletennis"],
    "sports-movement":["sport-running","sport-cycling","sport-practice"],
    "sports-equipment":["sport-glove","sport-racket","sport-goal"],
    "tabletennis-interests":["sport-tabletennis","sport-gladly","sport-can","sport-free"],
    "tabletennis-invitation":["sport-together","sport-saturday","sport-time","sport-table","sport-meet"],
    "tabletennis-weekend":["sport-tabletennis","sport-together","sport-time","sport-table","sport-saturday"],
}
GUESS_CARDS = {
    ("sports-ballgames","baseball"):"sport-baseball",
    ("sports-ballgames","football"):"school-football",
    ("sports-ballgames","tabletennis"):"sport-tabletennis",
    ("sports-movement","running"):"sport-running",
    ("sports-movement","cycling"):"sport-cycling",
    ("sports-movement","training"):"sport-practice",
    ("sports-equipment","glove"):"sport-glove",
    ("sports-equipment","racket"):"sport-racket",
    ("sports-equipment","goal"):"sport-goal",
}
