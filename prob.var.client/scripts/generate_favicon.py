from PIL import Image, ImageDraw
import math

def create_favicon(size=256):
    img = Image.new('RGBA', (size, size), (0,0,0,0))
    draw = ImageDraw.Draw(img)
    
    # Фон: квадрат с сильно закругленными углами как карточки на скриншоте
    # Темно-бирюзовый, как верхняя часть карточек
    bg_color = (21, 110, 130)  # #156e82
    radius = int(size * 0.22)  # закругление углов
    
    # Рисуем закругленный прямоугольник
    # Верхний левый
    draw.pieslice([0, 0, radius*2, radius*2], 180, 270, fill=bg_color)
    # Верхний правый
    draw.pieslice([size - radius*2, 0, size, radius*2], 270, 360, fill=bg_color)
    # Нижний левый
    draw.pieslice([0, size - radius*2, radius*2, size], 90, 180, fill=bg_color)
    # Нижний правый
    draw.pieslice([size - radius*2, size - radius*2, size, size], 0, 90, fill=bg_color)
    
    # Центральные прямоугольники
    draw.rectangle([radius, 0, size - radius, size], fill=bg_color)
    draw.rectangle([0, radius, size, size - radius], fill=bg_color)
    
    # --- Белый треугольник Δ (более толстый и крупный) ---
    margin = int(size * 0.18)
    top_y = int(size * 0.16)
    bottom_y = int(size * 0.70)
    mid_x = size // 2
    left_x = margin
    right_x = size - margin
    
    line_width = max(3, int(size * 0.04))
    
    # Рисуем линии треугольника
    draw.line([(mid_x, top_y), (left_x, bottom_y)], fill=(255,255,255,255), width=line_width)
    draw.line([(left_x, bottom_y), (right_x, bottom_y)], fill=(255,255,255,255), width=line_width)
    draw.line([(right_x, bottom_y), (mid_x, top_y)], fill=(255,255,255,255), width=line_width)
    
    # --- Рыбка внутри (белая, крупная) ---
    fish_y = int(size * 0.46)
    body_w = int(size * 0.20)
    body_h = int(size * 0.12)
    
    # Тело
    draw.ellipse([
        (mid_x - body_w//2, fish_y - body_h//2),
        (mid_x + body_w//2, fish_y + body_h//2)
    ], fill=(255,255,255,255))
    
    # Хвост
    tail_w = int(size * 0.10)
    tail_h = int(size * 0.08)
    draw.polygon([
        (mid_x - body_w//2, fish_y),
        (mid_x - body_w//2 - tail_w, fish_y - tail_h//2),
        (mid_x - body_w//2 - tail_w, fish_y + tail_h//2)
    ], fill=(255,255,255,255))
    
    # Глаз (темно-бирюзовый)
    eye_r = max(2, int(size * 0.022))
    eye_x = mid_x + int(size * 0.06)
    eye_y = fish_y - int(size * 0.01)
    draw.ellipse([
        (eye_x - eye_r, eye_y - eye_r),
        (eye_x + eye_r, eye_y + eye_r)
    ], fill=bg_color)
    
    # --- Волны внизу (белые, заметные) ---
    wave_y = int(size * 0.80)
    wave_w = int(size * 0.14)
    wave_h = int(size * 0.07)
    spacing = int(size * 0.16)
    start_x = int(size * 0.22)
    wave_count = 3
    
    for i in range(wave_count):
        wx = start_x + i * spacing
        # Рисуем волну как дугу
        draw.arc(
            [(wx, wave_y - wave_h), (wx + wave_w, wave_y + wave_h)],
            start=0, end=180, fill=(255,255,255,240), width=max(3, int(size*0.028))
        )
    
    return img

# Создаем мастер
master = create_favicon(256)

# PNG 32x32
png32 = master.resize((32, 32), Image.LANCZOS)
png32.save('public/delta_favicon_32.png')

# ICO с размерами
ico_img = master.resize((32, 32), Image.LANCZOS)
ico_img.save('public/delta_favicon.ico', format='ICO', sizes=[(16,16),(32,32),(48,48)])

print('Updated favicon files generated in public/')
