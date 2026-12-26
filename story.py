"""Maharashtra gift reel. All timing / camera / events live here."""
AUDIO_FILE = "voiceover.mp3"
VIDEO_END = 44.04
UNROLL_CUT = -180.0
HOOK_EASE = True
HOOK_BLUR = 1.6
AVATAR_CAP = (170, 40, 40)
CAPTION = dict(size=44, y=1050)

PHRASES = [
    ("Chalo dekhte hain, kis state ne Bharat ko kya diya.", 0.09, 2.46, {"state", "bharat"}),
    ("Aaj baari hai Maharashtra ki.", 2.46, 4.44, {"maharashtra"}),
    ("Pehla gift: Mumbai, Bharat ki financial capital.", 4.44, 7.57, {"mumbai", "financial", "capital"}),
    ("RBI aur Asia ka sabse purana stock exchange yahin hai.", 7.57, 10.96, {"rbi", "asia", "stock", "exchange"}),
    ("Doosra gift: Bollywood.", 10.96, 12.99, {"bollywood"}),
    ("Filmon ki duniya ka dil, Mumbai mein dhadakta hai.", 12.99, 15.16, {"dil", "mumbai"}),
    ("Teesra gift: pehli train.", 15.16, 16.67, {"pehli", "train"}),
    ("1853 mein Bori Bunder se Thane tak chali.", 16.67, 19.69, {"1853", "bori", "bunder", "thane"}),
    ("Chautha gift: Ajanta aur Ellora ki gufayein.", 19.69, 21.63, {"ajanta", "ellora"}),
    ("Patthar mein ukeri hui kahaniyan.", 21.63, 23.08, {"patthar", "kahaniyan"}),
    ("Paanchwa gift: Ratnagiri ka Hapus aam, yaani Alphonso.", 23.08, 25.71, {"ratnagiri", "hapus", "alphonso"}),
    ("Naam sunte hi muh mein paani.", 25.71, 26.74, {"paani"}),
    ("Chhatha gift: Nashik.", 26.74, 28.50, {"nashik"}),
    ("Angooron aur wine ki rajdhani.", 28.50, 30.64, {"angooron", "wine"}),
    ("Saatwa gift: Ganesh Chaturthi.", 30.64, 32.57, {"ganesh", "chaturthi"}),
    ("Ganpati Bappa Morya!", 32.57, 34.40, {"ganpati", "bappa", "morya"}),
    ("Aur ek aur: India ki sabse badi state economy,", 34.40, 36.30, {"sabse", "badi", "economy"}),
    ("aur Pune jaisa IT hub.", 36.30, 37.30, {"pune", "it", "hub"}),
    ("Toh ye tha Maharashtra ka gift pack.", 37.30, 38.60, {"maharashtra", "gift", "pack"}),
    ("Agla state kaun sa chahiye?", 38.60, 40.10, {"agla", "state"}),
    ("Comment mein apne state ka naam likho,", 40.10, 41.30, {"comment", "naam"}),
    ("aur channel ko subscribe karo.", 41.30, 42.27, {"subscribe"}),
    ("Chalo dekhte hain, kis state ne Bharat ko kya diya.", 42.27, 44.00, {"state", "bharat"}),
]

WAYPOINTS = [("a", 72.88, 19.07, "w"), ("b", 75.7, 19.3, "w")]
ROUTE_SCHEDULE = [(0.0, 0)]
ROUTE_HIDE = [(0.0, 100.0)]
WALKER = None

HOME = (75.7, 19.3, 110.0, -25, 52)
CAMERA = [
    (0.0, *HOME),
    (1.6, 78.5, 21.0, 20, 0, 34),
    (2.46, 78.0, 21.0, 22, 3, 36),
    (4.0, 76.3, 19.0, 68, -6, 38),
    (4.44, 76.2, 19.0, 70, -6, 38),
    (5.6, 73.4, 19.0, 120, 8, 42),
    (7.57, 73.3, 19.0, 135, 4, 44),
    (8.8, 73.1, 18.9, 160, -8, 46),
    (10.96, 73.15, 18.95, 150, -12, 44),
    (12.0, 73.3, 19.0, 115, 10, 40),
    (15.16, 73.2, 19.05, 145, 2, 44),
    (16.4, 73.0, 19.1, 170, -8, 38),
    (19.69, 73.05, 19.1, 185, -3, 36),
    (21.0, 75.4, 20.2, 120, 10, 44),
    (23.08, 75.35, 20.2, 150, -4, 48),
    (24.4, 73.7, 17.3, 115, -10, 42),
    (26.74, 73.6, 17.2, 140, -4, 44),
    (28.0, 74.0, 19.9, 120, 10, 44),
    (30.64, 73.9, 19.95, 140, 2, 46),
    (31.8, 75.9, 19.0, 66, -8, 36),
    (34.4, 75.9, 19.0, 76, 6, 40),
    (36.0, 75.8, 19.0, 68, 0, 36),
    (37.3, 74.3, 18.7, 110, -8, 42),
    (38.6, 76.3, 19.0, 66, 0, 34),
    (40.1, 78.5, 21.0, 24, 6, 34),
    (42.27, 78.3, 21.0, 22, -4, 34),
    (43.95, *HOME),
]

mumbai, thane, ajanta, ellora = (72.877, 19.07), (72.98, 19.22), (75.70, 20.55), (75.18, 20.03)
ratna, nashik, pune = (73.31, 16.99), (73.79, 20.0), (73.86, 18.52)

def tag(text, t0, t1, y, size=56, mode="white", rot=0, x=360):
    return dict(type="tag", text=text, screen=(x, y), t0=t0, t1=t1, size=size, mode=mode, rot=rot, fade=0.15)

def icon(kind, t0, t1, x=360, y=560, r=105, fill=(230, 110, 20), bob=7):
    return dict(type="icon", kind=kind, screen=(x, y), t0=t0, t1=t1, r=r, fill=fill, bob=bob, fade=0.2)

def place(name, geo, t0, t1, dy=-62, size=44):
    return [dict(type="pin", geo=geo, t0=t0, t1=t1),
            dict(type="tag", text=name, geo=geo, dy=dy, t0=t0, t1=t1, size=size, mode="blue", fade=0.15)]

def gift(n, title, t0, t1):
    return [tag(f"GIFT #{n}", t0, t1, 190, 66, "yellow", -4), tag(title, t0 + 0.3, t1, 280, 54, "red", 2)]

EVENTS = [
    dict(type="state", t0=1.9, t1=42.3, fade=0.8),
    dict(type="badge", screen=(360, 830), t0=0.12, t1=1.7, fade=0.5, r=90, shape="hex", spin=-34),
    # hook
    icon("gift", -0.4, 2.3, y=560, r=140, fill=(210, 36, 46)),
    tag("Kis state ne", -0.4, 2.35, 230, 74, "white", -4),
    tag("BHARAT ko kya diya?", -0.4, 2.35, 335, 52, "red", 2),
    tag("Aaj ki baari", 2.55, 4.3, 230, 56, "white", -3),
    tag("MAHARASHTRA", "w1:maharashtra", 4.3, 330, 74, "yellow", 2),
    # 1 Mumbai
    *gift(1, "MUMBAI", 4.44, 10.85),
    *place("Mumbai", mumbai, "w2:mumbai", 10.85),
    icon("rupee", "w2:financial", 7.45, y=455),
    tag("Financial Capital", "w2:financial", 7.45, 800, 52),
    icon("bank", "w3:rbi", 10.85, x=190, y=455, r=88, fill=(50, 90, 190)),
    tag("RBI", "w3:rbi+0.2", 10.85, 800, 50, "white", 0, 205),
    icon("chart", "w3:stock", 10.85, x=530, y=455, r=88, fill=(30, 160, 80)),
    tag("Asia ka sabse", "w3:stock", 10.85, 800, 34, "white", 0, 515),
    tag("purana exchange", "w3:stock+0.15", 10.85, 846, 34, "white", 0, 515),
    # 2 Bollywood
    *gift(2, "BOLLYWOOD", 10.96, 15.05),
    icon("film", 11.5, 15.05, r=130, fill=(150, 50, 180)),
    dict(type="confetti", screen=(360, 540), t0="w4:bollywood", dur=1.4),
    tag("Filmon ka DIL", "w5:dil", 15.05, 760, 58, "white", -3),
    *place("Mumbai", mumbai, "w5:mumbai", 15.05),
    # 3 Train
    *gift(3, "PEHLI TRAIN", 15.16, 19.6),
    icon("train", 15.4, 16.6, r=130, fill=(210, 36, 46)),
    tag("1853", "w7:1853", 19.6, 430, 120, "yellow", -3),
    dict(type="ride", t0=16.75, t1=19.6, y=720, run=2.4, fade=0.15),
    tag("Bori Bunder", "w7:bori", 19.6, 790, 36, "blue", 0, 160),
    tag("Thane", "w7:thane", 19.6, 790, 40, "blue", 0, 590),
    # 4 Caves
    *gift(4, "AJANTA - ELLORA", 19.69, 22.98),
    icon("cave", 19.85, 22.98, r=100, y=440),
    *place("Ajanta", ajanta, "w8:ajanta", 22.98),
    *place("Ellora", ellora, "w8:ellora", 22.98, dy=60),
    tag("Patthar mein kahaniyan", "w9:patthar", 22.98, 880, 40),
    # 5 Alphonso
    *gift(5, "HAPUS AAM", 23.08, 26.65),
    *place("Ratnagiri", ratna, "w10:ratnagiri", 26.65),
    icon("mango", "w10:hapus", 26.65, y=440, r=115, fill=(245, 165, 0)),
    tag("ALPHONSO", "w10:alphonso", 26.65, 830, 62, "yellow", -3),
    dict(type="confetti", screen=(360, 500), t0="w11:paani", dur=0.9),
    # 6 Nashik
    *gift(6, "NASHIK", 26.74, 30.55),
    *place("Nashik", nashik, "w12:nashik", 30.55),
    icon("grapes", "w13:angooron", 30.55, y=430, r=115, fill=(130, 50, 170)),
    tag("Wine Capital", "w13:wine", 30.55, 830, 58),
    # 7 Ganesh
    *gift(7, "GANESH CHATURTHI", 30.64, 34.3),
    icon("modak", 30.9, 34.3, y=560, r=130, fill=(230, 90, 20)),
    tag("Ganpati Bappa", "w15:ganpati", 34.3, 760, 66, "yellow", -3),
    tag("MORYA!", "w15:morya", 34.3, 855, 84, "red", 3),
    dict(type="confetti", screen=(360, 540), t0="w15:ganpati", dur=1.7, count=140),
    # bonus
    tag("EK AUR GIFT!", 34.4, 37.25, 190, 64, "yellow", -4),
    icon("chart", "w16:sabse", 36.3, y=480, r=110, fill=(30, 160, 80)),
    tag("Sabse badi", "w16:sabse", 36.3, 680, 62),
    tag("STATE ECONOMY", "w16:state", 36.3, 775, 54, "red", -2),
    icon("chip", 36.3, 37.25, y=480, r=120, fill=(40, 150, 240)),
    *place("Pune", pune, 36.3, 37.25),
    tag("IT HUB", "w17:it", 37.25, 700, 70, "yellow"),
    # outro
    icon("gift", 37.3, 38.55, y=520, r=135, fill=(210, 36, 46)),
    tag("Maharashtra ka", 37.35, 38.55, 230, 58),
    tag("GIFT PACK", "w18:gift", 38.55, 325, 72, "yellow", -3),
    tag("Agla state kaun sa?", 38.65, 40.05, 300, 56, "red", -3),
    tag("?", 38.8, 40.05, 560, 260, "yellow", 6),
    tag("COMMENT karo", "w20:comment", 41.25, 300, 64, "yellow", -3),
    tag("apne state ka naam", "w20:apne", 41.25, 400, 46),
    tag("SUBSCRIBE", "w21:subscribe", 42.2, 520, 78, "red", -2),
    icon("gift", 42.35, 44.04, y=560, r=140, fill=(210, 36, 46), bob=0),
    tag("Kis state ne", 42.4, 44.04, 230, 74, "white", -4),
    tag("BHARAT ko kya diya?", "w22:bharat", 44.04, 335, 52, "red", 2),
]
FINALE = None
