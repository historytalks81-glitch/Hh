# Kis state ne Bharat ko kya diya - Uttar Pradesh (48 s, Hinglish captions, no travel lines)
import json, math, os
_UP = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "up.json")))

VIDEO_END = 48.06
HOOK_BLUR = 1.6
CAPTION = dict(size=42, y=1070)

# (Hinglish caption, start, end, yellow words) - timings aligned to the voiceover
PHRASES = [
    ("Chalo dekhte hain, kis state ne Bharat ko kya diya.", 0.09, 2.67, {"state", "bharat"}),
    ("Aaj baari hai Uttar Pradesh ki.", 2.71, 4.37, {"uttar", "pradesh"}),
    ("Pehla gift: chai ki meethi cheeni.", 4.37, 6.45, {"gift", "cheeni"}),
    ("Ganna sabse zyada Uttar Pradesh mein hota hai.", 6.45, 8.89, {"ganna", "zyada"}),
    ("Doosra gift: aamon ka raja.", 8.89, 10.47, {"gift", "raja"}),
    ("Malihabad ka Dussehri aam.", 10.47, 12.02, {"malihabad", "dussehri"}),
    ("Garmi ki sabse badi khushi.", 12.05, 13.61, {"khushi"}),
    ("Teesra gift: Kathak.", 13.61, 14.62, {"gift", "kathak"}),
    ("Ghungroo ki awaaz se kahani sunane wala dance, yahin se aaya.", 14.64, 17.28, {"ghungroo", "dance"}),
    ("Chautha gift: Taj Mahal. Agra mein.", 17.35, 19.75, {"gift", "taj", "mahal", "agra"}),
    ("Duniya bhar se log yahan selfie lene aate hain.", 19.75, 21.95, {"selfie"}),
    ("Paanchva gift: Kashi. Varanasi.", 21.95, 23.52, {"gift", "kashi", "varanasi"}),
    ("Ganga kinare subah ki aarti, aur Banarasi saree.", 23.56, 26.61, {"ganga", "aarti", "banarasi", "saree"}),
    ("Chhatha gift: Meerut.", 26.61, 27.65, {"gift", "meerut"}),
    ("1857 ki azadi ki ladai ki chingari yahin se bhadki.", 27.67, 31.26, {"1857", "chingari"}),
    ("Saatvan gift: Kumbh Mela, Prayagraj.", 31.26, 32.99, {"gift", "kumbh", "prayagraj"}),
    ("Duniya ka sabse bada dharmik mela.", 33.02, 35.19, {"bada", "mela"}),
    ("Aur ek aur: Lok Sabha mein sabse zyada seats, 80, Uttar Pradesh ke paas hain.", 35.19, 39.35, {"lok", "sabha", "80"}),
    ("Toh ye tha Uttar Pradesh ka gift pack.", 39.35, 41.0, {"gift", "pack"}),
    ("Agla state kaunsa chahiye?", 41.06, 42.26, {"state"}),
    ("Comment mein apne state ka naam likho,", 42.26, 43.95, {"comment", "naam"}),
    ("aur channel ko subscribe karo.", 43.98, 45.38, {"subscribe"}),
    ("Chalo dekhte hain, kis state ne Bharat ko kya diya.", 45.38, 48.0, {"state", "bharat"}),
]

# no travelling line / no walker: waypoints are unused placeholders, the line never starts
WAYPOINTS = [("a", 80.0, 27.0, "w"), ("b", 80.1, 27.0, "w")]
ROUTE_SCHEDULE = [(0, 0)]
WALKER = None
FINALE = None

# ---------------- camera: a new move roughly every 3 s
INDIA = (80.5, 22.5, 19, 0, 34)
UPV = (80.6, 26.9, 58, -6, 40)


def over(lon, lat, z, rot, tilt):
    """Frame a place so it sits below the sticker (about y=830)."""
    z = z * 0.6
    return (lon, lat + 190.0 / z * 1.05, z, rot, tilt)


START = (80.6, 26.8, 70, -34, 52)
CAMERA = [(0.0,) + START, (1.9,) + INDIA]


def beat(t, pose, move=0.85, drift=True):
    lon, lat, z, rot, tilt = pose
    _, plon, plat, pz, prot, ptilt = CAMERA[-1]
    # slow drift until the next beat starts, then fly to the new pose
    CAMERA.append((t - 0.1, plon, plat, pz * 1.05, prot + 2.5, ptilt))
    CAMERA.append((t - 0.1 + move, lon, lat, z, rot, tilt))


beat(2.75, UPV)
beat(4.37, over(77.7, 29.3, 82, 12, 46))     # chini - west UP
beat(6.45, over(79.6, 28.4, 68, -10, 38))    # ganna
beat(8.89, over(80.71, 26.92, 88, 14, 50))   # Malihabad
beat(11.9, over(80.71, 26.92, 66, -8, 40))
beat(13.55, over(80.95, 26.85, 90, -16, 48))  # Kathak
beat(17.3, over(78.04, 27.17, 90, 12, 50))   # Agra
beat(19.75, over(78.04, 27.17, 72, -10, 40))
beat(21.95, over(82.99, 25.32, 86, -14, 48))  # Varanasi
beat(25.0, over(82.99, 25.32, 98, 8, 52))
beat(26.6, over(77.71, 28.98, 90, 16, 50))   # Meerut
beat(31.2, over(81.85, 25.44, 84, -14, 48))  # Prayagraj
beat(33.9, over(81.85, 25.44, 64, 8, 40))
beat(35.2, (80.6, 27.6, 56, 0, 36))          # Lok Sabha
beat(39.35, (80.6, 27.2, 48, -10, 40))
beat(41.05, INDIA, 1.0)
beat(43.95, (80.5, 22.5, 22, 10, 40))
beat(45.38, START, 2.6)                      # back to the first frame -> seamless loop
EVENTS = []


def E(**k):
    EVENTS.append(k)


def sticker(name, t0, t1, x=360, y=510, size=350):
    E(type="sticker", name=name, screen=(x, y), size=size, t0=t0, t1=t1, fade=0.12)


def tag(text, t0, t1, y, size=64, mode="white", rot=0, x=360):
    E(type="tag", text=text, screen=(x, y), size=size, mode=mode, rot=rot, t0=t0, t1=t1, fade=0.12)


def gift(n, t0, t1, lon, lat, place):
    tag(f"GIFT #{n}", t0, t1, 150, 56, "red", -4)
    E(type="pin", geo=(lon, lat), t0=t0 + 0.5, t1=t1, fade=0.1)
    E(type="tag", text=place, geo=(lon, lat), dy=62, size=40, mode="blue", t0=t0 + 0.7, t1=t1, fade=0.1)


# UP stays outlined on the map, brighter for the intro and the Lok Sabha beat
E(type="poly", coords=_UP, color=(255, 190, 40), line=(255, 240, 170), alpha=0.16, t0=0.0, t1=49, **{"in": 0.01})
E(type="poly", coords=_UP, color=(255, 190, 40), line=(255, 240, 170), alpha=0.22, t0=2.7, t1=4.4)
E(type="poly", coords=_UP, color=(255, 190, 40), line=(255, 240, 170), alpha=0.22, t0=35.2, t1=41.0)

# hook
tag("KIS STATE NE", 0.25, 2.6, 250, 70, "white", -3)
tag("BHARAT KO", 0.8, 2.6, 345, 84, "yellow", 2)
tag("KYA DIYA?", 1.4, 2.6, 450, 84, "red", -3)
sticker("gift", 0.12, 2.6, y=680, size=330)
# aaj ki baari
tag("AAJ KI BAARI", 2.8, 4.25, 200, 58, "white", -3)
tag("UTTAR PRADESH", "w1:Uttar", 4.25, 310, 70, "red", 2)
sticker("gift", 3.0, 4.25, y=930, size=190)

gift(1, 4.4, 8.75, 77.71, 29.47, "West UP")
tag("CHEENI", "w2:cheeni", 6.3, 250, 84, "yellow", 3)
sticker("sugar", "w2:chai", 6.3)
sticker("cane", 6.45, 8.75)
tag("GANNA: NO. 1", "w3:zyada", 8.75, 250, 68, "white", -3)

gift(2, 8.92, 13.5, 80.71, 26.92, "Malihabad")
tag("AAMON KA RAJA", "w4:aamon", 10.4, 250, 64, "yellow", -3)
sticker("mango", "w4:aamon", 11.9)
tag("DUSSEHRI AAM", "w5:Dussehri", 11.9, 250, 68, "yellow", 3)
sticker("sun", 12.05, 13.5)
tag("GARMI KI KHUSHI", 12.1, 13.5, 250, 60, "white", -3)

gift(3, 13.63, 17.2, 80.95, 26.85, "Lucknow")
tag("KATHAK", "w7:Kathak", 17.2, 250, 96, "yellow", -3)
sticker("dance", 13.75, 15.55)
sticker("ghungroo", 15.55, 17.2)

gift(4, 17.37, 21.85, 78.04, 27.17, "Agra")
tag("TAJ MAHAL", "w9:Taj", 21.85, 250, 86, "yellow", 2)
sticker("taj", "w9:Taj", 21.85, size=380)
sticker("selfie", "w10:selfie", 21.85, x=580, y=690, size=200)

gift(5, 21.97, 26.5, 82.99, 25.32, "Varanasi")
tag("KASHI", "w11:Kashi", 23.45, 250, 100, "yellow", -3)
sticker("diya", 22.2, 25.3)
tag("GANGA AARTI", "w12:Ganga", 25.3, 250, 74, "yellow", 2)
tag("BANARASI SAREE", "w12:Banarasi", 26.5, 250, 60, "white", -2)
sticker("sari", "w12:Banarasi", 26.5)

gift(6, 26.63, 31.15, 77.71, 28.98, "Meerut")
tag("1857", 27.7, 31.15, 260, 120, "red", -4)
sticker("fire", "w14:chingari", 31.15)

gift(7, 31.28, 35.1, 81.85, 25.44, "Prayagraj")
tag("KUMBH MELA", "w15:Kumbh", 35.1, 250, 78, "yellow", -3)
sticker("tent", 31.6, 35.1)
tag("SABSE BADA MELA", "w16:bada", 35.1, 725, 52, "red", 2)

tag("BONUS", 35.25, 39.25, 150, 60, "red", -4)
tag("LOK SABHA", "w17:Lok", 39.25, 250, 74, "white", 2)
sticker("parl", "w17:Lok", 39.25, y=500, size=290)
E(type="counter", fmt="{n} SEATS", n0=1, n1=80, c0="w17:zyada", c1="w17:80:e", screen=(360, 830), size=92,
  t0="w17:zyada", t1=39.25, fade=0.12)

tag("UP KA GIFT PACK", 39.4, 40.95, 230, 62, "yellow", -3)
for i, (n, x, y) in enumerate([("cane", 180, 430), ("mango", 360, 430), ("ghungroo", 540, 430), ("taj", 180, 620),
                               ("diya", 360, 620), ("fire", 540, 620), ("tent", 270, 810), ("parl", 450, 810)]):
    sticker(n, 39.45 + i * 0.09, 40.95, x=x, y=y, size=185)

tag("AGLA STATE?", 41.1, 43.9, 250, 86, "red", -4)
sticker("chat", 41.3, 43.9, y=520, size=300)
tag("COMMENT KARO", "w20:Comment", 43.9, 790, 64, "yellow", 3)
sticker("bell", 43.98, 45.35, size=330)
tag("SUBSCRIBE", "w21:subscribe", 45.35, 250, 90, "red", -3)
sticker("gift", 45.6, 48.1, y=680, size=330)
tag("KIS STATE NE", 45.5, 48.1, 250, 70, "white", -3)
tag("BHARAT KO", 46.2, 48.1, 345, 84, "yellow", 2)
tag("KYA DIYA?", 46.9, 48.1, 450, 84, "red", -3)
