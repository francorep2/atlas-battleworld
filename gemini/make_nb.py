import json,ast
# num|nombre|llegada|escena
RAW="""1|Greenland|radioactive jungle with twisted trees, green mist and giant bones|ruined stone city swallowed by glowing vegetation, tribal banners and skull totems
2|Dystopia|post apocalyptic desert city of broken towers under an orange sky|gladiator wasteland camp made of rusted scrap
3|Domain of Apocalypse|brutal desert empire with colossal ancient machine pyramids|blue lit techno temple with huge stone thrones
4|Egypta|golden egyptian desert kingdom with giant statues at sunset|torch lit tomb hall covered in hieroglyphs
5|Technopolis|gleaming futuristic metropolis full of flying vehicles and armored towers|high tech forge workshop with holograms
6|Valley of Doom|wild west frontier town in a red rock canyon, iron green watchtower far away|dusty saloon interior at dusk
7|Spider-Island|night city covered in enormous spider webs|abandoned subway station wrapped in silk cocoons
8|The Regency|authoritarian city with giant surveillance screens and banners without text|hidden family apartment hideout at night, warm light
9|King James' England|seventeenth century London with wooden houses, fog and river Thames|royal court hall with candles and a strange glowing relic
10|Weirdworld|floating islands, giant mushrooms and impossible waterfalls in a psychedelic sky|swamp with ancient colossal skeletons
11|K'un-Lun|mystical mountain city with pagodas above the clouds|martial arts tournament courtyard with a stone dragon
12|Utopolis|pristine white utopian city with golden domes|grand marble council chamber
13|New Mars|red planet colony with tall tripod machines on the horizon|canyon settlement with glass domes
14|Doomgard|colossal ice and stone wall under an aurora, medieval fortress|snowy watch post with a great bonfire and hammers carved in rock
15|Higher Avalon|arthurian white castle floating among clouds and green hills|enchanted forest clearing with a sword in a stone
16|Arachnia|victorian steampunk city at night laced with webs|clockwork laboratory with brass spider machinery
17|Marville|sunny cartoon like suburban neighborhood with bright colors|colorful school playground with a treehouse
18|The Eye of Agamotto|sanctum floating in a cosmic void with mystic runes|library of floating books and glowing circles
19|Doomstadt|gothic Latverian capital with iron castle and green lights|throne room of iron and emerald fire, empty throne
20a|Attilan|alien royal city with crystal spires on a hovering island|misty chamber with tall glowing cocoons
20b|Marvel 616|classic New York skyline under a red cracking sky|rubble filled Manhattan street at dusk
20c|Marvel 1610|sleek modern New York at night, cold blue light|industrial rooftop overlooking the bridges
20d|Monster Metropolis|underground city of monsters lit by purple lamps|crooked night market with strange lanterns
21|The City|dense cyberpunk megacity with walls and neon|rain soaked alley with drones
22|The Warzone|city split by barricades in an endless civil war|bombed bridge between two military camps
23|New Quack City|cartoon noir city with duck shaped architecture details|smoky detective office with window blinds
24|The Far East|feudal japanese villages, bamboo forest and red maples|moonlit temple path with stone lanterns
25|Valley of Flame|prehistoric valley with volcanoes and lush jungle|giant footprints by a river of lava
26|The Hydra Empire|militaristic dieselpunk empire with red and black towers|war room with a huge wall map without text
27|2099|vertical futuristic city with holograms and flying cars|dark corporate lab with blue neon
28|Hala Field|vast alien military airfield with starfighters at dawn|hangar with sleek jets and runway lights
29|The Monarchy of M|regal palace city with magnetic floating metal structures|royal gardens with hovering steel rings
30|Sentinel Territories|ruined city patrolled by gigantic robot silhouettes|underground resistance bunker
31|The Wastelands|endless apocalyptic desert highway with rusted colossal wrecks|lonely ranch under a blood red sunset
32|Mutopia|colorful utopian island city with organic architecture|bustling plaza with strange gardens
33|Westchester|nineteen nineties mansion estate with large lawns|underground training room with metal panels
34|Killville|quiet American small town where something is very wrong, red dusk|empty diner with flickering lights, eerie
35|Arcadia|idyllic pastel beach city with tall elegant towers|sunlit headquarters terrace over the sea
36|Bar Sinister|gothic victorian genetics fortress on a cliff in storm|laboratory with rows of green glass tanks
37|Limbo|hellish demonic landscape with floating rocks and crimson fire|ruined infernal city gate
38|The Deadlands|dead grey wasteland beyond a gigantic wall|graveyard of broken buildings in fog
39|Perfection|sterile perfect white city with a single cold sun|empty symmetrical hall of polished metal
40|New Xandar|golden space city on a ringed planet|cosmic command deck facing a nebula
41|The Shield|colossal living wall protecting the lands, seen from below at sunrise|guard outpost on top of the wall overlooking two worlds"""
FILAS=[l.split('|') for l in RAW.split('\n')]
assert len(FILAS)==44
md=lambda s:{"cell_type":"markdown","metadata":{},"source":s}
code=lambda s:(ast.parse('\n'.join(l for l in s.split('\n') if not l.startswith('%'))),{"cell_type":"code","metadata":{},"execution_count":None,"outputs":[],"source":s})[1]
c1='%pip install -q -U google-genai'
c2='''# True = solo Greenland (3 imagenes) para probar. False = los 44 dominios.
PRUEBA = True
MODELO = "gemini-nano-banana-2.1"'''
c3='DOMINIOS = [\n'+''.join(f'    ({a!r}, {b!r}, {c!r}, {d!r}),\n' for a,b,c,d in FILAS)+']'
c4='''import os, io, shutil
from PIL import Image
from google import genai
from google.genai import types
from google.colab import userdata, files

client = genai.Client(api_key=userdata.get("GEMINI_API_KEY"))
ESTILO = "Painted comic book background art, cinematic light, rich detail, immersive eye level view. No characters, no people, no text, no logos."
os.makedirs("fondos", exist_ok=True)
fallos = []
for num, nombre, llegada, escena in (DOMINIOS[:1] if PRUEBA else DOMINIOS):
    pedidos = {
        "llegada": (f"{llegada}. {ESTILO}", "9:16"),
        "escena": (f"{escena}. {ESTILO}", "9:16"),
        "mapa": (f"Hand drawn fantasy map on aged parchment of a land like this: {llegada}. Top down illustrated landmarks, no text, no labels, no characters.", "3:4"),
    }
    for tipo, (prompt, formato) in pedidos.items():
        destino = f"fondos/{num}-{tipo}.jpg"
        if os.path.exists(destino):
            continue
        try:
            r = client.models.generate_content(
                model=MODELO, contents=prompt,
                config=types.GenerateContentConfig(
                    response_modalities=["IMAGE"],
                    image_config=types.ImageConfig(aspect_ratio=formato)))
            datos = next(p.inline_data.data for p in r.parts if p.inline_data)
            Image.open(io.BytesIO(datos)).convert("RGB").save(destino, quality=85)
            print("ok", destino)
        except Exception as e:
            fallos.append(destino)
            print("fallo", destino, str(e)[:300])
print("Fallaron:", len(fallos))'''
c5='''if os.listdir("fondos"):
    shutil.make_archive("fondos-battleworld", "zip", "fondos")
    files.download("fondos-battleworld.zip")
else:
    print("No se genero ninguna imagen: copia el mensaje de error de arriba.")'''
nb={"nbformat":4,"nbformat_minor":5,"metadata":{"kernelspec":{"name":"python3","display_name":"Python 3"}},"cells":[md("# Fondos de Battleworld con Gemini\nGuardá tu clave en **Secretos** (ícono de llave) como `GEMINI_API_KEY`. No la escribas en el código."),code(c1),code(c2),code(c3),code(c4),code(c5)]}
for i,c in enumerate(nb["cells"]): c["id"]=f"c{i}"
json.dump(nb,open('fondos-battleworld-gemini.ipynb','w'),indent=1,ensure_ascii=False)
print("ok")
