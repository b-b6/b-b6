"""
High-DPI Soft-3D Vector Sprite Studio via resvg_py.
Matches the smooth geometric soft-gradient Rive/Kurzgesagt aesthetic of 1256552027005638440.mp4:
- Volumetric radial/linear gradients, soft cast shadows, zero harsh comic black outlines
- Reusable modular characters, expressions, hairstyles, desk props, tools, and BarberMap badge
"""
import io
import resvg_py
from PIL import Image


def svg_to_pil(svg_str: str) -> Image.Image:
    png_bytes = resvg_py.svg_to_bytes(svg_str, font_dirs=["promo_assets/fonts"])
    return Image.open(io.BytesIO(png_bytes)).convert("RGBA")


def build_sprites() -> dict[str, Image.Image]:
    sp = {}

    # 1. Wall Clock face (240x240)
    ticks = []
    for i in range(12):
        ang = i * 30
        w = 5 if i % 3 == 0 else 3
        h = 16 if i % 3 == 0 else 10
        ticks.append(f'<rect x="{120 - w/2}" y="26" width="{w}" height="{h}" rx="2" fill="#474247" transform="rotate({ang} 120 120)"/>')
    sp["clock"] = svg_to_pil(f'''<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
      <defs>
        <radialGradient id="clRim" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#585258"/><stop offset="100%" stop-color="#2D282E"/>
        </radialGradient>
        <radialGradient id="clFace" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#EAE3D5"/>
        </radialGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <circle cx="120" cy="126" r="100" fill="#000" opacity="0.18" filter="url(#sh)"/>
      <circle cx="120" cy="120" r="100" fill="url(#clRim)"/>
      <circle cx="120" cy="120" r="86" fill="url(#clFace)"/>
      {"".join(ticks)}
      <circle cx="120" cy="120" r="7" fill="#3B363B"/>
    </svg>''')

    # 2. Price Board "NARXLAR" (260x260)
    sp["narxlar"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260" viewBox="0 0 260 260">
      <defs>
        <linearGradient id="nb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4A4549"/><stop offset="100%" stop-color="#2E2A2E"/>
        </linearGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <rect x="24" y="28" width="212" height="206" rx="22" fill="#000" opacity="0.20" filter="url(#sh)"/>
      <rect x="24" y="20" width="212" height="206" rx="22" fill="url(#nb)"/>
      <text x="130" y="66" font-family="Montserrat, sans-serif" font-weight="800" font-size="24" fill="#F8FAFC" text-anchor="middle">NARXLAR</text>
      <line x1="46" y1="84" x2="214" y2="84" stroke="#645E64" stroke-width="2"/>
      <text x="48" y="118" font-family="Montserrat, sans-serif" font-weight="700" font-size="20" fill="#E2E8F0">Soch</text>
      <circle cx="182" cy="112" r="4" fill="#FACC15"/><circle cx="195" cy="112" r="4" fill="#FACC15"/><circle cx="208" cy="112" r="4" fill="#FACC15"/>
      <text x="48" y="156" font-family="Montserrat, sans-serif" font-weight="700" font-size="20" fill="#E2E8F0">Soqol</text>
      <circle cx="182" cy="150" r="4" fill="#34D399"/><circle cx="195" cy="150" r="4" fill="#34D399"/><circle cx="208" cy="150" r="4" fill="#34D399"/>
      <text x="48" y="194" font-family="Montserrat, sans-serif" font-weight="700" font-size="20" fill="#E2E8F0">Kompleks</text>
      <circle cx="195" cy="188" r="4" fill="#60A5FA"/><circle cx="208" cy="188" r="4" fill="#60A5FA"/>
    </svg>''')

    # 3. Barber Chair (440x480)
    sp["chair"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="440" height="480" viewBox="0 0 440 480">
      <defs>
        <linearGradient id="chMain" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#45A27F"/><stop offset="100%" stop-color="#226B50"/>
        </linearGradient>
        <linearGradient id="chSeat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#358C6B"/><stop offset="100%" stop-color="#1E5D45"/>
        </linearGradient>
        <linearGradient id="armG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F8FAFC"/><stop offset="100%" stop-color="#B8C4D4"/>
        </linearGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
      </defs>
      <rect x="82" y="34" width="276" height="390" rx="56" fill="#000" opacity="0.16" filter="url(#sh)"/>
      <rect x="82" y="24" width="276" height="390" rx="56" fill="url(#chMain)"/>
      <rect x="82" y="310" width="276" height="104" rx="34" fill="url(#chSeat)"/>
      <!-- Left armrest & chrome post -->
      <rect x="34" y="352" width="18" height="110" rx="8" fill="#CBD5E1"/>
      <rect x="12" y="330" width="84" height="34" rx="17" fill="url(#armG)"/>
      <!-- Right armrest & chrome post -->
      <rect x="388" y="352" width="18" height="110" rx="8" fill="#CBD5E1"/>
      <rect x="344" y="330" width="84" height="34" rx="17" fill="url(#armG)"/>
    </svg>''')

    # 4. Grandpa Waiting on Purple Sofa (340x480)
    sp["grandpa"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="340" height="480" viewBox="0 0 340 480">
      <defs>
        <linearGradient id="sofaG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8B6BB8"/><stop offset="100%" stop-color="#5E4287"/>
        </linearGradient>
        <radialGradient id="gSkin" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#E7B38C"/><stop offset="100%" stop-color="#BD825B"/>
        </radialGradient>
        <linearGradient id="gShirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#41AF8A"/><stop offset="100%" stop-color="#22795C"/>
        </linearGradient>
        <radialGradient id="gHair" cx="45%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#E5E7EB"/><stop offset="100%" stop-color="#9CA3AF"/>
        </radialGradient>
      </defs>
      <!-- Purple waiting sofa -->
      <rect x="14" y="190" width="312" height="180" rx="36" fill="url(#sofaG)"/>
      <rect x="14" y="295" width="312" height="80" rx="26" fill="#6F4E9E"/>
      <!-- Legs/pants -->
      <rect x="96" y="325" width="148" height="84" rx="28" fill="#6B5B53"/>
      <rect x="96" y="395" width="64" height="32" rx="14" fill="#3B3538"/>
      <rect x="180" y="395" width="64" height="32" rx="14" fill="#3B3538"/>
      <!-- Shirt + arms holding mini phone -->
      <rect x="86" y="194" width="168" height="145" rx="48" fill="url(#gShirt)"/>
      <rect x="52" y="210" width="48" height="110" rx="24" fill="url(#gShirt)" transform="rotate(14 76 265)"/>
      <rect x="240" y="210" width="48" height="110" rx="24" fill="url(#gShirt)" transform="rotate(-14 264 265)"/>
      <!-- Neck + Head -->
      <rect x="148" y="168" width="44" height="36" rx="14" fill="#BD825B"/>
      <circle cx="106" cy="126" r="16" fill="#C68963"/>
      <circle cx="234" cy="126" r="16" fill="#C68963"/>
      <rect x="108" y="56" width="124" height="122" rx="52" fill="url(#gSkin)"/>
      <path d="M108 106 C108 46, 232 46, 232 106 L224 90 C200 84, 140 84, 116 90 Z" fill="url(#gHair)"/>
      <!-- Brows & gentle eyes -->
      <rect x="128" y="96" width="28" height="7" rx="3.5" fill="#9CA3AF"/>
      <rect x="184" y="96" width="28" height="7" rx="3.5" fill="#9CA3AF"/>
      <circle cx="144" cy="118" r="11" fill="#FFF"/>
      <circle cx="144" cy="119" r="5" fill="#231F20"/>
      <circle cx="196" cy="118" r="11" fill="#FFF"/>
      <circle cx="196" cy="119" r="5" fill="#231F20"/>
      <circle cx="170" cy="130" r="11" fill="#C88B65"/>
      <path d="M158 152 Q170 158 182 152" stroke="#7A4932" stroke-width="4" stroke-linecap="round" fill="none"/>
      <!-- Hands & phone -->
      <circle cx="136" cy="306" r="18" fill="url(#gSkin)"/>
      <circle cx="204" cy="306" r="18" fill="url(#gSkin)"/>
      <rect x="145" y="272" width="50" height="78" rx="10" fill="#2D313A"/>
      <rect x="150" y="278" width="40" height="66" rx="7" fill="#A7F3D0"/>
    </svg>''')

    # 5. Barber Sardor Torso + Apron (560x580)
    sp["barber_torso"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="560" height="580" viewBox="0 0 560 580">
      <defs>
        <linearGradient id="shirtG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#E2E8F0"/>
        </linearGradient>
        <linearGradient id="apronG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2FA47A"/><stop offset="100%" stop-color="#196F4F"/>
        </linearGradient>
        <filter id="sh" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="8"/></filter>
      </defs>
      <rect x="112" y="42" width="336" height="500" rx="88" fill="#000" opacity="0.12" filter="url(#sh)"/>
      <!-- Shirt body -->
      <rect x="108" y="34" width="344" height="495" rx="92" fill="url(#shirtG)"/>
      <!-- Collar V-notch -->
      <polygon points="240,34 320,34 280,98" fill="#C78A61"/>
      <polygon points="222,34 252,34 276,82 238,88" fill="#F1F5F9"/>
      <polygon points="338,34 308,34 284,82 322,88" fill="#F1F5F9"/>
      <!-- Apron straps + front -->
      <rect x="176" y="34" width="22" height="160" rx="10" fill="#1E7B59"/>
      <rect x="362" y="34" width="22" height="160" rx="10" fill="#1E7B59"/>
      <rect x="148" y="132" width="264" height="404" rx="44" fill="url(#apronG)"/>
      <!-- Apron pocket -->
      <rect x="218" y="214" width="124" height="82" rx="18" fill="#145A40" opacity="0.55"/>
    </svg>''')

    # 6. Barber Sardor Head variants (neutral / worried / happy grin) - 420x420
    def make_barber_head(mood="neutral"):
        if mood == "happy":
            eyes = '''
              <path d="M140 202 Q160 176 180 202" stroke="#1E1B1E" stroke-width="11" stroke-linecap="round" fill="none"/>
              <path d="M240 202 Q260 176 280 202" stroke="#1E1B1E" stroke-width="11" stroke-linecap="round" fill="none"/>
            '''
            mouth = '''
              <path d="M174 268 Q210 262 246 268 Q242 308 210 308 Q178 308 174 268 Z" fill="#FFFFFF"/>
              <path d="M188 294 Q210 306 232 294 Q224 308 210 308 Q196 308 188 294 Z" fill="#E05C5C"/>
            '''
            brows = '''
              <rect x="130" y="142" width="58" height="18" rx="9" fill="#1C191B" transform="rotate(-6 159 151)"/>
              <rect x="232" y="142" width="58" height="18" rx="9" fill="#1C191B" transform="rotate(6 261 151)"/>
            '''
        elif mood == "worried":
            eyes = '''
              <circle cx="160" cy="196" r="24" fill="#FFFFFF"/>
              <circle cx="160" cy="200" r="12" fill="#181518"/>
              <circle cx="166" cy="193" r="4" fill="#FFFFFF"/>
              <circle cx="260" cy="196" r="24" fill="#FFFFFF"/>
              <circle cx="260" cy="200" r="12" fill="#181518"/>
              <circle cx="266" cy="193" r="4" fill="#FFFFFF"/>
            '''
            mouth = '''
              <path d="M188 286 Q210 272 232 286" stroke="#D18A68" stroke-width="10" stroke-linecap="round" fill="none"/>
            '''
            brows = '''
              <rect x="130" y="148" width="58" height="17" rx="8.5" fill="#1C191B" transform="rotate(-11 159 156)"/>
              <rect x="232" y="148" width="58" height="17" rx="8.5" fill="#1C191B" transform="rotate(11 261 156)"/>
            '''
        else:
            eyes = '''
              <circle cx="160" cy="196" r="24" fill="#FFFFFF"/>
              <circle cx="160" cy="198" r="12" fill="#181518"/>
              <circle cx="166" cy="191" r="4" fill="#FFFFFF"/>
              <circle cx="260" cy="196" r="24" fill="#FFFFFF"/>
              <circle cx="260" cy="198" r="12" fill="#181518"/>
              <circle cx="266" cy="191" r="4" fill="#FFFFFF"/>
            '''
            mouth = '''
              <ellipse cx="210" cy="280" rx="22" ry="12" fill="#E39B78"/>
              <ellipse cx="210" cy="280" rx="11" ry="6" fill="#5A2A22"/>
            '''
            brows = '''
              <rect x="130" y="148" width="58" height="17" rx="8.5" fill="#1C191B"/>
              <rect x="232" y="148" width="58" height="17" rx="8.5" fill="#1C191B"/>
            '''
        return svg_to_pil(f'''<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420">
          <defs>
            <radialGradient id="bSkin" cx="42%" cy="32%" r="72%">
              <stop offset="0%" stop-color="#DFAA80"/><stop offset="100%" stop-color="#BA7E53"/>
            </radialGradient>
            <linearGradient id="beardG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2D282B"/><stop offset="100%" stop-color="#171416"/>
            </linearGradient>
            <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2E292C"/><stop offset="100%" stop-color="#161315"/>
            </linearGradient>
            <radialGradient id="noseG" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#F1BF98"/><stop offset="100%" stop-color="#BA7A50"/>
            </radialGradient>
            <clipPath id="bHeadClip">
              <rect x="86" y="64" width="248" height="278" rx="92"/>
            </clipPath>
            <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
          </defs>
          <rect x="172" y="320" width="76" height="72" rx="24" fill="#AD7048"/>
          <rect x="86" y="74" width="248" height="278" rx="92" fill="#000" opacity="0.16" filter="url(#sh)"/>
          <!-- Ears -->
          <circle cx="80" cy="204" r="24" fill="#C4865B"/>
          <circle cx="340" cy="204" r="24" fill="#C4865B"/>
          <!-- Yellow pencil tucked behind right ear (f_001/f_005 signature!) -->
          <g transform="rotate(24 338 164)">
            <rect x="330" y="96" width="16" height="122" rx="4" fill="#FACC15"/>
            <rect x="330" y="92" width="16" height="16" rx="4" fill="#F472B6"/>
            <polygon points="330,218 346,218 338,236" fill="#FDE68A"/>
            <polygon points="335,229 341,229 338,236" fill="#1F2937"/>
          </g>
          <!-- Face clipped & shaded cleanly -->
          <rect x="86" y="64" width="248" height="278" rx="92" fill="url(#bSkin)"/>
          <g clip-path="url(#bHeadClip)">
            <!-- Hair crown flush with skull top -->
            <path d="M76 52 L344 52 L344 156 L308 118 Q210 108 112 118 L76 156 Z" fill="url(#hairG)"/>
            <!-- Beard wrapping jaw -->
            <path d="M76 196 L112 196 C116 244, 146 250, 210 250 C274 250, 304 244, 308 196 L344 196 L344 360 L76 360 Z" fill="url(#beardG)"/>
          </g>
          <!-- Rosy cheeks subtle warm glow -->
          <circle cx="128" cy="236" r="24" fill="#E67E73" opacity="0.24"/>
          <circle cx="292" cy="236" r="24" fill="#E67E73" opacity="0.24"/>
          {brows}
          {eyes}
          <!-- 3D button nose -->
          <circle cx="210" cy="228" r="21" fill="url(#noseG)"/>
          {mouth}
        </svg>''')

    sp["barber_head_neutral"] = make_barber_head("neutral")
    sp["barber_head_worried"] = make_barber_head("worried")
    sp["barber_head_happy"] = make_barber_head("happy")

    # 7. Curly Glasses Client Cape Body (380x360)
    sp["client_cape"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="380" height="360" viewBox="0 0 380 360">
      <defs>
        <linearGradient id="capeG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#D2DCE8"/>
        </linearGradient>
        <linearGradient id="collarG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E2E8F0"/><stop offset="100%" stop-color="#94A3B8"/>
        </linearGradient>
      </defs>
      <path d="M126 36 L254 36 L354 336 Q190 352 26 336 Z" fill="url(#capeG)"/>
      <path d="M162 84 L132 336" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
      <path d="M190 84 L190 340" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round" opacity="0.5"/>
      <path d="M218 84 L248 336" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round" opacity="0.6"/>
      <rect x="114" y="18" width="152" height="36" rx="18" fill="url(#collarG)"/>
    </svg>''')

    # 8. Curly Glasses Client Head (hair: full / half / neat, mouth: smile / worried) - 380x400
    def make_client_head(hair="half", mood="smile"):
        if hair == "full":
            hair_svg = '''
              <circle cx="116" cy="138" r="46" fill="url(#hCurl)"/>
              <circle cx="152" cy="108" r="50" fill="url(#hCurl)"/>
              <circle cx="204" cy="100" r="50" fill="url(#hCurl)"/>
              <circle cx="256" cy="112" r="46" fill="url(#hCurl)"/>
              <path d="M104 178 C104 128, 276 128, 276 178 L276 210 L256 172 Q190 156 124 172 L104 210 Z" fill="url(#hFlat)"/>
            '''
        elif hair == "half":
            hair_svg = '''
              <!-- Left puffy curls (f_001/f_006 signature!) + right freshly buzzed fade -->
              <circle cx="112" cy="138" r="46" fill="url(#hCurl)"/>
              <circle cx="150" cy="106" r="50" fill="url(#hCurl)"/>
              <circle cx="202" cy="96" r="48" fill="url(#hCurl)"/>
              <circle cx="246" cy="108" r="44" fill="url(#hCurl)"/>
              <!-- Buzzed right side fade lines -->
              <path d="M236 132 L276 146 L276 212 L236 196 Z" fill="#D5A67E" opacity="0.92"/>
              <line x1="244" y1="142" x2="244" y2="202" stroke="#B6845E" stroke-width="4" opacity="0.5"/>
              <line x1="258" y1="145" x2="258" y2="206" stroke="#B6845E" stroke-width="4" opacity="0.5"/>
              <line x1="270" y1="149" x2="270" y2="210" stroke="#B6845E" stroke-width="4" opacity="0.5"/>
              <path d="M102 184 L102 152 Q170 132 238 144 L238 176 Q170 162 122 178 L114 216 L102 216 Z" fill="url(#hFlat)"/>
            '''
        else:  # neat styled fade (after haircut f_035!)
            hair_svg = '''
              <path d="M106 192 L106 138 C106 98, 274 98, 274 138 L274 192 L262 162 Q190 150 118 162 Z" fill="url(#hFlat)"/>
            '''

        mouth_svg = '''<path d="M168 294 Q190 310 212 294" stroke="#7A3E2A" stroke-width="7" stroke-linecap="round" fill="none"/>''' if mood == "smile" else \
                    '''<line x1="170" y1="298" x2="210" y2="306" stroke="#7A3E2A" stroke-width="8" stroke-linecap="round"/>'''

        return svg_to_pil(f'''<svg xmlns="http://www.w3.org/2000/svg" width="380" height="400" viewBox="0 0 380 400">
          <defs>
            <radialGradient id="cSkin" cx="42%" cy="35%" r="72%">
              <stop offset="0%" stop-color="#F7D3B5"/><stop offset="100%" stop-color="#D9A37B"/>
            </radialGradient>
            <radialGradient id="hCurl" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#9B6E4A"/><stop offset="100%" stop-color="#6B462B"/>
            </radialGradient>
            <linearGradient id="hFlat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#8C603E"/><stop offset="100%" stop-color="#654228"/>
            </linearGradient>
            <radialGradient id="cnose" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#FADDC6"/><stop offset="100%" stop-color="#CE926B"/>
            </radialGradient>
            <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
          </defs>
          <rect x="162" y="328" width="56" height="58" rx="18" fill="#CE956E"/>
          <rect x="94" y="138" width="192" height="202" rx="74" fill="#000" opacity="0.14" filter="url(#sh)"/>
          <!-- Ears -->
          <circle cx="88" cy="236" r="22" fill="#DEAB84"/>
          <circle cx="292" cy="236" r="22" fill="#DEAB84"/>
          <!-- Face -->
          <rect x="94" y="132" width="192" height="202" rx="74" fill="url(#cSkin)"/>
          <!-- Hair -->
          {hair_svg}
          <!-- Rosy cheeks -->
          <circle cx="130" cy="272" r="24" fill="#F29994" opacity="0.65"/>
          <circle cx="250" cy="272" r="24" fill="#F29994" opacity="0.65"/>
          <!-- Brows -->
          <rect x="128" y="182" width="44" height="10" rx="5" fill="#744B2F"/>
          <rect x="208" y="182" width="44" height="10" rx="5" fill="#744B2F"/>
          <!-- Eyes -->
          <circle cx="150" cy="226" r="22" fill="#FFFFFF"/>
          <circle cx="150" cy="228" r="10" fill="#181416"/>
          <circle cx="155" cy="222" r="4" fill="#FFFFFF"/>
          <circle cx="230" cy="226" r="22" fill="#FFFFFF"/>
          <circle cx="230" cy="228" r="10" fill="#181416"/>
          <circle cx="235" cy="222" r="4" fill="#FFFFFF"/>
          <!-- Signature Coral-Orange Round Glasses -->
          <line x1="94" y1="214" x2="116" y2="222" stroke="#E55828" stroke-width="9" stroke-linecap="round"/>
          <line x1="286" y1="214" x2="264" y2="222" stroke="#E55828" stroke-width="9" stroke-linecap="round"/>
          <line x1="181" y1="224" x2="199" y2="224" stroke="#E55828" stroke-width="9"/>
          <circle cx="150" cy="226" r="32" fill="#FFFFFF" fill-opacity="0.16" stroke="#E55828" stroke-width="9"/>
          <circle cx="230" cy="226" r="32" fill="#FFFFFF" fill-opacity="0.16" stroke="#E55828" stroke-width="9"/>
          <!-- Nose + Mouth -->
          <circle cx="190" cy="252" r="16" fill="url(#cnose)"/>
          {mouth_svg}
        </svg>''')

    sp["client_head_full_smile"] = make_client_head("full", "smile")
    sp["client_head_half_smile"] = make_client_head("half", "smile")
    sp["client_head_half_worried"] = make_client_head("half", "worried")
    sp["client_head_neat_smile"] = make_client_head("neat", "smile")

    # Cylindrical articulated arm segments for Sardor
    sp["arm_sleeve"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="90" height="220" viewBox="0 0 90 220">
      <defs>
        <linearGradient id="slG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#CBD5E1"/>
        </linearGradient>
      </defs>
      <rect x="14" y="10" width="62" height="200" rx="31" fill="url(#slG)"/>
    </svg>''')
    sp["arm_forearm"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="80" height="220" viewBox="0 0 80 220">
      <defs>
        <linearGradient id="faG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#DFAA80"/><stop offset="100%" stop-color="#B0734B"/>
        </linearGradient>
      </defs>
      <rect x="14" y="10" width="52" height="200" rx="26" fill="url(#faG)"/>
    </svg>''')

    # 9. Happy Young Client in Yellow Jacket (f_032 character!) - 380x480
    sp["young_client"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="380" height="480" viewBox="0 0 380 480">
      <defs>
        <radialGradient id="ySkin" cx="42%" cy="35%" r="72%">
          <stop offset="0%" stop-color="#F6CEA8"/><stop offset="100%" stop-color="#D79F74"/>
        </radialGradient>
        <linearGradient id="jktG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#EAB308"/>
        </linearGradient>
        <linearGradient id="pompG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#353136"/><stop offset="100%" stop-color="#19161A"/>
        </linearGradient>
      </defs>
      <!-- Jacket & white tee -->
      <rect x="94" y="294" width="192" height="170" rx="54" fill="url(#jktG)"/>
      <polygon points="154,294 226,294 206,464 174,464" fill="#F8FAFC"/>
      <polygon points="140,294 170,294 176,348 134,332" fill="#FACC15"/>
      <polygon points="240,294 210,294 204,348 246,332" fill="#FACC15"/>
      <!-- Neck + Face -->
      <rect x="164" y="264" width="52" height="48" rx="18" fill="#CE956B"/>
      <circle cx="98" cy="204" r="20" fill="#D49A70"/>
      <circle cx="282" cy="204" r="20" fill="#D49A70"/>
      <rect x="104" y="106" width="172" height="176" rx="68" fill="url(#ySkin)"/>
      <!-- Pompadour hair -->
      <path d="M100 162 L94 112 C92 52, 290 44, 286 112 L280 162 L256 122 Q190 108 124 122 Z" fill="url(#pompG)"/>
      <!-- Happy curved eyes & bright grin -->
      <rect x="132" y="156" width="38" height="10" rx="5" fill="#231F24"/>
      <rect x="210" y="156" width="38" height="10" rx="5" fill="#231F24"/>
      <path d="M136 196 Q151 174 166 196" stroke="#231F24" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M214 196 Q229 174 244 196" stroke="#231F24" stroke-width="8" stroke-linecap="round" fill="none"/>
      <circle cx="190" cy="212" r="14" fill="#DDA67D"/>
      <path d="M164 238 Q190 232 216 238 Q210 264 190 264 Q170 264 164 238 Z" fill="#FFFFFF"/>
    </svg>''')

    # 10. Desk & Flat-lay Barber Props
    sp["purple_bottle"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="170" height="280" viewBox="0 0 170 280">
      <defs>
        <linearGradient id="pb" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#A78BFA"/><stop offset="55%" stop-color="#7C5DFA"/><stop offset="100%" stop-color="#5B3FD6"/>
        </linearGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <rect x="30" y="76" width="110" height="184" rx="34" fill="#000" opacity="0.22" filter="url(#sh)"/>
      <rect x="64" y="24" width="42" height="54" rx="10" fill="#2E2A32"/>
      <rect x="64" y="20" width="76" height="16" rx="8" fill="#3D3842"/>
      <rect x="30" y="70" width="110" height="184" rx="34" fill="url(#pb)"/>
      <rect x="46" y="96" width="12" height="126" rx="6" fill="#FFFFFF" opacity="0.32"/>
    </svg>''')

    sp["blue_cup"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="160" height="220" viewBox="0 0 160 220">
      <defs>
        <linearGradient id="cupG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#BAE6FD" stop-opacity="0.88"/><stop offset="100%" stop-color="#38BDF8" stop-opacity="0.72"/>
        </linearGradient>
      </defs>
      <!-- Comb & scissor handles sticking out -->
      <rect x="52" y="16" width="12" height="130" rx="4" fill="#334155"/>
      <rect x="92" y="24" width="10" height="120" rx="4" fill="#475569"/>
      <rect x="26" y="74" width="108" height="128" rx="26" fill="url(#cupG)"/>
    </svg>''')

    sp["clipper"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90" viewBox="0 0 160 90">
      <defs>
        <linearGradient id="clB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4B5563"/><stop offset="100%" stop-color="#1F2937"/>
        </linearGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
      </defs>
      <rect x="18" y="28" width="102" height="44" rx="20" fill="#000" opacity="0.22" filter="url(#sh)"/>
      <rect x="114" y="20" width="24" height="50" rx="6" fill="#E5E7EB"/>
      <rect x="18" y="23" width="102" height="44" rx="20" fill="url(#clB)"/>
      <rect x="56" y="38" width="24" height="13" rx="6.5" fill="#FACC15"/>
    </svg>''')

    sp["comb"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="320" height="100" viewBox="0 0 320 100">
      <defs>
        <filter id="sh" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="4"/></filter>
      </defs>
      <g filter="url(#sh)" opacity="0.22">
        <rect x="20" y="24" width="280" height="22" rx="8" fill="#000"/>
      </g>
      <rect x="20" y="18" width="280" height="22" rx="8" fill="#2A2E35"/>
      ''' + "".join(f'<rect x="{28 + i*14}" y="36" width="7" height="40" rx="2.5" fill="#1E2228"/>' for i in range(19)) + '''
    </svg>''')

    sp["scissors"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="220" height="160" viewBox="0 0 220 160">
      <defs>
        <linearGradient id="bl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F8FAFC"/><stop offset="100%" stop-color="#CBD5E1"/>
        </linearGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
      </defs>
      <g filter="url(#sh)" opacity="0.20">
        <rect x="84" y="72" width="118" height="14" rx="7" fill="#000" transform="rotate(-18 92 78)"/>
        <rect x="84" y="72" width="118" height="14" rx="7" fill="#000" transform="rotate(18 92 78)"/>
      </g>
      <rect x="84" y="68" width="118" height="14" rx="7" fill="url(#bl)" transform="rotate(-18 92 75)"/>
      <rect x="84" y="68" width="118" height="14" rx="7" fill="url(#bl)" transform="rotate(18 92 75)"/>
      <circle cx="54" cy="52" r="24" fill="none" stroke="#1E293B" stroke-width="11"/>
      <circle cx="54" cy="100" r="24" fill="none" stroke="#1E293B" stroke-width="11"/>
      <circle cx="94" cy="75" r="7" fill="#475569"/>
    </svg>''')

    sp["towel"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="220" height="160" viewBox="0 0 220 160">
      <defs>
        <linearGradient id="tw" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#D8E2EC"/>
        </linearGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <rect x="22" y="28" width="176" height="114" rx="18" fill="#000" opacity="0.20" filter="url(#sh)"/>
      <rect x="22" y="20" width="176" height="114" rx="18" fill="url(#tw)"/>
      <rect x="22" y="42" width="176" height="11" fill="#EF4444"/>
      <rect x="22" y="102" width="176" height="11" fill="#EF4444"/>
    </svg>''')

    sp["wax"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
      <defs>
        <radialGradient id="wx" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#FB7185"/><stop offset="55%" stop-color="#EF4444"/><stop offset="100%" stop-color="#B91C1C"/>
        </radialGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <circle cx="80" cy="86" r="60" fill="#000" opacity="0.22" filter="url(#sh)"/>
      <circle cx="80" cy="80" r="60" fill="url(#wx)"/>
      <text x="80" y="88" font-family="Montserrat, sans-serif" font-weight="800" font-size="26" fill="#FFFFFF" text-anchor="middle">WAX</text>
    </svg>''')

    sp["pencil_3d"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="80" height="280" viewBox="0 0 80 280">
      <defs>
        <linearGradient id="penB" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#60A5FA"/><stop offset="55%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#1D4ED8"/>
        </linearGradient>
        <filter id="sh" x="-30%" y="-20%" width="160%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <rect x="24" y="24" width="32" height="190" rx="14" fill="#000" opacity="0.18" filter="url(#sh)"/>
      <rect x="24" y="18" width="32" height="190" rx="14" fill="url(#penB)"/>
      <polygon points="24,202 56,202 40,256" fill="#FDE68A"/>
      <polygon points="35,238 45,238 40,256" fill="#1E293B"/>
    </svg>''')

    # 11. Overhead Hand Gripping Dark iPhone (f_008/009 signature!) - 460x720
    sp["hand_phone"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="460" height="720" viewBox="0 0 460 720">
      <defs>
        <linearGradient id="phBack" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#52525B"/><stop offset="100%" stop-color="#27272A"/>
        </linearGradient>
        <linearGradient id="armSk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#E7B38A"/><stop offset="55%" stop-color="#D2986F"/><stop offset="100%" stop-color="#B0744B"/>
        </linearGradient>
        <radialGradient id="palmG" cx="45%" cy="40%" r="65%">
          <stop offset="0%" stop-color="#ECC09B"/><stop offset="100%" stop-color="#BA7E55"/>
        </radialGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>
      </defs>
      <!-- Matte back of iPhone -->
      <rect x="92" y="38" width="276" height="466" rx="48" fill="#000" opacity="0.28" filter="url(#sh)"/>
      <rect x="92" y="28" width="276" height="466" rx="48" fill="url(#phBack)" stroke="#18181B" stroke-width="6"/>
      <!-- Camera bump -->
      <rect x="112" y="48" width="114" height="114" rx="28" fill="#3F3F46"/>
      <circle cx="144" cy="82" r="22" fill="#18181B"/><circle cx="144" cy="82" r="9" fill="#52525B"/>
      <circle cx="192" cy="128" r="22" fill="#18181B"/><circle cx="192" cy="128" r="9" fill="#52525B"/>
      <circle cx="192" cy="78" r="8" fill="#FDE68A"/>
      <!-- Arm reaching up + Fingers wrapped over -->
      <rect x="174" y="352" width="112" height="296" rx="44" fill="url(#armSk)"/>
      <circle cx="230" cy="340" r="68" fill="url(#palmG)"/>
      <rect x="98" y="314" width="72" height="38" rx="19" fill="url(#palmG)"/>
      <rect x="166" y="236" width="32" height="78" rx="16" fill="url(#palmG)"/>
      <rect x="200" y="226" width="32" height="84" rx="16" fill="url(#palmG)"/>
      <rect x="234" y="228" width="32" height="82" rx="16" fill="url(#palmG)"/>
      <rect x="268" y="242" width="30" height="72" rx="15" fill="url(#palmG)"/>
      <!-- Crisp white cuff -->
      <rect x="150" y="596" width="160" height="120" rx="28" fill="#F8FAFC"/>
    </svg>''')

    # 12. BarberMap Sleek App Icon (for purple diamond finale!) - 240x240
    sp["bm_icon"] = svg_to_pil('''<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
      <defs>
        <linearGradient id="bmBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#1D4ED8"/>
        </linearGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
      </defs>
      <rect x="24" y="30" width="192" height="192" rx="46" fill="#000" opacity="0.28" filter="url(#sh)"/>
      <rect x="24" y="22" width="192" height="192" rx="46" fill="url(#bmBg)" stroke="#93C5FD" stroke-width="4" stroke-opacity="0.45"/>
      <!-- Clean BarberMap Pin + Pole accent -->
      <path d="M120 62 C88 62, 64 86, 64 116 C64 152, 120 186, 120 186 C120 186, 176 152, 176 116 C176 86, 152 62, 120 62 Z" fill="#FFFFFF"/>
      <circle cx="120" cy="114" r="24" fill="#1D4ED8"/>
      <circle cx="120" cy="114" r="10" fill="#FACC15"/>
    </svg>''')

    return sp


if __name__ == "__main__":
    import os
    os.makedirs("/tmp/ref2", exist_ok=True)
    sp = build_sprites()
    sheet = Image.new("RGBA", (1440, 1080), (232, 155, 108, 255))
    # Tile all sprites cleanly for inspection
    coords = [
        ("barber_torso", 20, 40, 260),
        ("barber_head_neutral", 300, 40, 220),
        ("barber_head_happy", 530, 40, 220),
        ("barber_head_worried", 760, 40, 220),
        ("client_cape", 1000, 40, 220),
        ("client_head_half_smile", 1220, 40, 220),
        ("client_head_neat_smile", 20, 340, 220),
        ("young_client", 250, 320, 260),
        ("grandpa", 530, 320, 260),
        ("chair", 780, 320, 260),
        ("hand_phone", 1060, 300, 340),
        ("clock", 20, 680, 150),
        ("narxlar", 190, 680, 160),
        ("purple_bottle", 370, 660, 190),
        ("blue_cup", 510, 680, 160),
        ("clipper", 660, 740, 80),
        ("comb", 810, 740, 75),
        ("scissors", 1060, 710, 120),
        ("towel", 660, 850, 120),
        ("wax", 850, 850, 120),
        ("pencil_3d", 1010, 830, 170),
        ("bm_icon", 1160, 820, 170),
    ]
    for name, x, y, th in coords:
        im = sp[name]
        nw = int(im.width * th / im.height)
        sheet.alpha_composite(im.resize((nw, th), Image.Resampling.LANCZOS), (x, y))
    sheet.convert("RGB").save("/tmp/ref2/test_studio_sprites.png")
    print("Saved /tmp/ref2/test_studio_sprites.png with", len(sp), "sprites")
