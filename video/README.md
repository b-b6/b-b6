# Davronbek ролик — 1080×1080, 60 fps

`davronbek_roll_1080x1080_60fps.mp4` — 50.8 s, 1080×1080, 60 fps, H.264 + AAC.

## Как собрано

| Шаг | Файл | Что делает |
|---|---|---|
| 1 | `source/script.txt` | точный текст озвучки (103 слова) |
| 2 | `source/align2.py` | выравнивание: паузы в аудио → клаузы → тайминги слов по слогам → `words.json` |
| 3 | `source/build_timeline.py` | 19 клауз → 28 битов (≤4 слова), картинка на клаузу → `timeline.json` |
| 4 | `source/make_ui_cards.py` | 9 UI-карточек моушн-графики (Pillow) для второй половины |
| 5 | `source/engine.py` + `source/scene.py` | 3D-карточки (перспективная гомография), фон, частицы, субтитры, рендер в ffmpeg |

## Перезапуск

```bash
python3 source/scene.py source/timeline.json out.mp4 "ElevenLabs_2026-12-06T04_03_39_Davronbek - Journalist_pvc_s66_sim75_v4.mp3"
```

Требуется ffmpeg (в песочнице использовался бинарь из `imageio-ffmpeg`), Pillow, numpy.
Скорость ~6.3 кадра/с на 2 ядрах → 3048 кадров ≈ 8 минут.
