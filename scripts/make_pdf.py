#!/usr/bin/env python3
"""PDF brochure based on the AI agents landing page."""
from pathlib import Path
import math
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader

ROOT = Path(__file__).resolve().parents[1]
OUT = Path.home() / "Downloads" / "DG_AI_Agents.pdf"
QR = ROOT / "assets" / "max-qr.png"

W, H = landscape(A4)
PAGE = (W, H)

BLACK = colors.HexColor("#080808")
BLACK2 = colors.HexColor("#111111")
WHITE = colors.HexColor("#FFFFFF")
GRAY = colors.HexColor("#8A8A8A")
DIM = colors.HexColor("#5C5C5C")
LINE = colors.HexColor("#D8D8D2")
LINE_DARK = colors.HexColor("#2A2A2A")

REG = "ArialUnicode"
BOLD = "ArialBold"
BLACK_FONT = "ArialBlack"
COND = "DINCond"
MONO = "Courier"

for name, path in [
    ("ArialUnicode", "/Library/Fonts/Arial Unicode.ttf"),
    ("ArialBold", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"),
    ("ArialBlack", "/System/Library/Fonts/Supplemental/Arial Black.ttf"),
    ("DINCond", "/System/Library/Fonts/Supplemental/DIN Condensed Bold.ttf"),
]:
    try:
        pdfmetrics.registerFont(TTFont(name, path))
    except Exception:
        pass


def _draw(c, s, x, y, size, color, font, char_space=0):
    t = c.beginText(x, y)
    t.setFont(font, size)
    t.setFillColor(color)
    t.setCharSpace(char_space)
    t.textOut(s)
    c.drawText(t)


def text(c, s, x, y, size=10, color=WHITE, font=REG, max_width=None, leading=1.22):
    if max_width is None:
        _draw(c, s, x, y, size, color, font)
        return
    words, lines, line = s.split(), [], ""
    for word in words:
        t = (line + " " + word).strip()
        if stringWidth(t, font, size) <= max_width or not line:
            line = t
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    for i, ln in enumerate(lines):
        _draw(c, ln, x, y - i * size * leading, size, color, font)


def right_text(c, s, x, y, size=8, color=GRAY, font=REG):
    _draw(c, s, x - stringWidth(s, font, size), y, size, color, font)


def centered(c, s, x, y, size=10, color=WHITE, font=REG):
    _draw(c, s, x - stringWidth(s, font, size) / 2, y, size, color, font)


def spaced(c, s, x, y, size=8, color=GRAY, font=BOLD, tracking=1.4):
    _draw(c, s, x, y, size, color, font, tracking)


def fit_size(s, font, max_width, start, floor=8):
    size = start
    while size > floor and stringWidth(s, font, size) > max_width:
        size -= 1
    return size


def bg(c, color):
    c.setFillColor(color)
    c.rect(0, 0, W, H, fill=1, stroke=0)


def grid(c, color=colors.HexColor("#111111")):
    c.setStrokeColor(color)
    c.setLineWidth(0.4)
    for x in range(0, int(W), 36):
        c.line(x, 0, x, H)
    for y in range(0, int(H), 36):
        c.line(0, y, W, y)


def topbar(c, num, dark=True):
    fg = WHITE if dark else BLACK
    sub = GRAY if dark else colors.HexColor("#6E6E6E")
    spaced(c, "DG DAMIR GROUP", 34, H - 32, 8, fg, BOLD, 1.8)
    right_text(c, "AI-INTEGRATION / 2026", W - 96, H - 32, 7, sub)
    right_text(c, f"{num:02d} / 08", W - 34, H - 32, 7, sub)
    c.setStrokeColor(LINE_DARK if dark else LINE)
    c.setLineWidth(0.6)
    c.line(34, H - 44, W - 34, H - 44)


def footer(c, dark=True):
    fg = GRAY if dark else colors.HexColor("#6E6E6E")
    c.setStrokeColor(LINE_DARK if dark else LINE)
    c.setLineWidth(0.6)
    c.line(34, 38, W - 34, 38)
    text(c, "damircrm.ru", 34, 24, 7, fg, REG)
    right_text(c, "vicktorspark@yandex.ru · 8-987-145-6927", W - 34, 24, 7, fg, REG)


def box(c, x, y, w, h, stroke=LINE, fill=None, width=0.7):
    if fill is not None:
        c.setFillColor(fill)
    c.setStrokeColor(stroke)
    c.setLineWidth(width)
    c.rect(x, y, w, h, fill=1 if fill is not None else 0, stroke=1)


def dg_logo(c, dark=True, x=34, y=H - 100, size=44):
    fg = BLACK if dark else WHITE
    bgc = WHITE if dark else BLACK
    c.setFillColor(bgc)
    c.rect(x, y, size, size, fill=1, stroke=0)
    centered(c, "DG", x + size / 2, y + size * 0.28, size * 0.52, fg, COND)
    text(c, "DAMIR GROUP", x + size + 12, y + size * 0.53, 12, WHITE if dark else BLACK, BLACK_FONT)
    text(c, "AI INTEGRATION", x + size + 12, y + size * 0.28, 6, GRAY if dark else DIM, BOLD)


def globe(c, cx, cy, r, dark=True):
    line = WHITE if dark else BLACK
    c.saveState()
    # clip to sphere
    clip = c.beginPath()
    clip.circle(cx, cy, r)
    c.clipPath(clip, stroke=0, fill=0)

    c.setStrokeColor(colors.Color(line.red, line.green, line.blue, 0.28))
    c.setLineWidth(0.6)

    # latitude lines
    for lat in (-60, -30, 0, 30, 60):
        rad = math.radians(lat)
        yy = cy + r * math.sin(rad)
        hh = 2 * r * math.cos(rad)
        c.ellipse(cx - r, yy - hh / 2, cx + r, yy + hh / 2, fill=0, stroke=1)

    # longitude lines
    for k in (0.18, 0.36, 0.55, 0.75, 0.9):
        c.ellipse(cx - r * k, cy - r, cx + r * k, cy + r, fill=0, stroke=1)
    c.line(cx, cy - r, cx, cy + r)

    # surface dots
    c.setFillColor(colors.Color(line.red, line.green, line.blue, 0.4))
    for lat in (-60, -30, 0, 30, 60):
        rad = math.radians(lat)
        for lon in range(0, 360, 30):
            theta = math.radians(lon)
            x = cx + r * math.cos(rad) * math.cos(theta)
            y = cy + r * math.sin(rad)
            c.circle(x, y, 0.8, fill=1, stroke=0)

    c.restoreState()

    c.setStrokeColor(colors.Color(line.red, line.green, line.blue, 0.7))
    c.setLineWidth(0.9)
    c.circle(cx, cy, r, fill=0, stroke=1)

    # agents
    nodes = [
        (0.00, 0.58, "AI"),
        (-0.62, 0.32, "CRM"),
        (0.62, 0.32, "1C"),
        (-0.46, -0.32, "FIN"),
        (0.46, -0.32, "HR"),
        (-0.12, -0.72, "DOC"),
        (0.18, 0.72, "OPS"),
        (0.82, -0.06, "AN"),
    ]
    points = []
    for nx, ny, label in nodes:
        points.append((cx + nx * r, cy + ny * r, label))

    # dashed connections
    links = [(0, 3), (1, 4), (2, 5), (6, 7), (0, 6), (3, 5)]
    c.setStrokeColor(colors.Color(line.red, line.green, line.blue, 0.32))
    c.setLineWidth(0.7)
    c.setDash(2, 5)
    for a, b in links:
        c.line(points[a][0], points[a][1], points[b][0], points[b][1])
    c.setDash()

    for x, y, label in points:
        c.setFillColor(BLACK if dark else WHITE)
        c.setStrokeColor(WHITE if dark else BLACK)
        c.setLineWidth(0.8)
        c.circle(x, y, 13, fill=1, stroke=1)
        centered(c, label, x, y - 2.5, 6.5, WHITE if dark else BLACK, BOLD)


def qr(c, x, y, size):
    if QR.exists():
        c.drawImage(ImageReader(str(QR)), x, y, width=size, height=size, mask="auto")


def cover(c):
    bg(c, BLACK)
    grid(c)
    topbar(c, 1, True)
    dg_logo(c, True, 34, H - 100, 44)

    spaced(c, "ЛОКАЛЬНЫЙ ИИ-КОНТУР", 34, 445, 8, GRAY, BOLD, 1.8)
    s1 = fit_size("Интеграция ИИ-агента", COND, 420, 50)
    text(c, "Интеграция ИИ-агента", 34, 385, s1, WHITE, COND)
    s2 = fit_size("в деятельность", COND, 420, 50)
    text(c, "в деятельность", 34, 330, s2, WHITE, COND)
    s3 = fit_size("компании", COND, 420, 50)
    text(c, "компании", 34, 275, s3, WHITE, COND)

    c.setFillColor(WHITE)
    c.rect(34, 218, 2, 26, fill=1, stroke=0)
    text(c, "Не вытеснение, а ускорение", 50, 225, 15, WHITE, BOLD)
    text(c, "Заявки, счета, отчёты, клиентская база и аналитика — в одном помощнике.", 34, 188, 9, GRAY, REG, max_width=390)
    text(c, "Бесплатный пилот · 1 агент · 1 сценарий", 34, 160, 8, WHITE, BOLD)

    text(c, "damircrm.ru · vicktorspark@yandex.ru · 8-987-145-6927", 34, 66, 7.5, GRAY, REG)
    right_text(c, "2026", W - 34, 66, 7.5, GRAY, REG)
    c.setStrokeColor(LINE_DARK)
    c.setLineWidth(0.6)
    c.line(34, 54, W - 34, 54)

    globe(c, W - 220, 305, 168, True)
    centered(c, "КОРПОРАТИВНАЯ СЕТЬ АГЕНТОВ", W - 220, 104, 6, GRAY, BOLD)
    c.showPage()


def capabilities(c):
    bg(c, WHITE)
    topbar(c, 2, False)
    spaced(c, "01 / ВОЗМОЖНОСТИ", 34, 505, 7.5, colors.HexColor("#6E6E6E"), BOLD, 1.6)
    s1 = fit_size("Что уже можно делать", COND, 760, 40)
    text(c, "Что уже можно делать", 34, 452, s1, BLACK, COND)
    s2 = fit_size("сегодня с Агентом", COND, 760, 40)
    text(c, "сегодня с Агентом", 34, 412, s2, BLACK, COND)
    text(c, "Не «когда-нибудь», а в ежедневной работе.", 34, 382, 9, DIM, REG)

    cards = [
        ("01", "Заявки", "Почта, MAX и ВКонтакте — в одну очередь."),
        ("02", "Коммерческие предложения", "Состав, цены, сроки и варианты."),
        ("03", "Счета и оплаты", "Выставление, сверка, просрочки."),
        ("04", "Доходы и расходы", "Дельта, отклонения, точки роста."),
        ("05", "Планирование", "Загрузка, задачи, напоминания."),
        ("06", "Отчёты", "Сбор данных, проверка, оформление."),
        ("07", "Клиентская база", "История и следующий шаг."),
        ("08", "Коммуникации", "Черновики ответов в почте и MAX."),
        ("09", "От вашего имени", "Действия по согласованию."),
        ("10", "Психология", "Мотивация, возражения, шаг."),
        ("11", "Аналитика", "Продажи, заявки, конверсия."),
        ("→", "Ваш сценарий", "Покажем на бесплатном пилоте."),
    ]
    cw = (W - 68 - 30) / 4
    ch = 85
    for i, (num, title, body) in enumerate(cards):
        col = i % 4
        row = i // 4
        x = 34 + col * (cw + 10)
        y = 285 - row * 95
        is_cta = i == 11
        box(c, x, y, cw, ch, BLACK if is_cta else colors.HexColor("#111111"), BLACK if is_cta else None, 0.8)
        fg = WHITE if is_cta else BLACK
        muted = GRAY if is_cta else DIM
        text(c, num, x + 10, y + ch - 16, 8.5, GRAY if not is_cta else colors.HexColor("#B9B9B3"), MONO)
        text(c, title, x + 10, y + ch - 33, 11.5, fg, BOLD, max_width=cw - 20)
        text(c, body, x + 10, y + 22, 9, muted, REG, max_width=cw - 20)

    footer(c, False)
    c.showPage()


def example(c):
    bg(c, BLACK)
    topbar(c, 3, True)
    spaced(c, "02 / ПРИМЕР", 34, 505, 7.5, GRAY, BOLD, 1.6)
    s = fit_size("Как это выглядит в OpenCode Desktop", COND, 760, 36)
    text(c, "Как это выглядит в OpenCode Desktop", 34, 455, s, WHITE, COND)
    text(c, "Оператор задаёт вопрос словами. Агент показывает таблицу и график.", 34, 422, 8.5, GRAY, REG)

    wx, wy, ww, wh = 34, 80, W - 68, 320
    box(c, wx, wy, ww, wh, LINE_DARK, BLACK2, 0.8)
    c.setFillColor(colors.HexColor("#1A1A1A"))
    c.rect(wx, wy + wh - 24, ww, 24, fill=1, stroke=0)
    for i in range(3):
        c.setFillColor(colors.HexColor("#3A3A3A"))
        c.circle(wx + 12 + i * 12, wy + wh - 12, 2.4, fill=1, stroke=0)
    text(c, "OpenCode Desktop · session", wx + 52, wy + wh - 16, 7.5, GRAY, MONO)

    text(c, "you", wx + 16, wy + wh - 48, 7, GRAY, BOLD)
    text(c, "Проверь новые заявки из почты, MAX и ВКонтакте. Собери в таблицу: канал, клиент, тема, срочность. Срочные — отдельно.", wx + 48, wy + wh - 48, 9.5, WHITE, REG, max_width=620)

    # table
    tx, ty = wx + 16, wy + 210
    cols = [70, 110, 220, 90]
    headers = ["Канал", "Клиент", "Тема", "Срочность"]
    x = tx
    for i, htext in enumerate(headers):
        text(c, htext, x, ty, 8.5, GRAY, BOLD)
        x += cols[i]
    c.setStrokeColor(colors.HexColor("#3A3A3A"))
    c.setLineWidth(0.5)
    c.line(tx, ty - 5, tx + sum(cols), ty - 5)

    rows = [
        ["Почта", "ООО «Альфа»", "Замена домофона, 3 подъезда", "Высокая"],
        ["MAX", "ЖК «Север»", "Не открывается шлагбаум", "Критичная"],
        ["ВКонтакте", "Иванов И.И.", "Нет связи с трубкой", "Средняя"],
        ["Почта", "УК «Запад»", "Счёт на обслуживание", "Низкая"],
    ]
    yy = ty - 22
    for row in rows:
        x = tx
        for i, cell in enumerate(row):
            text(c, cell, x, yy, 8.5, WHITE if i < 3 else colors.HexColor("#D0D0CA"), REG, max_width=cols[i] - 12)
            x += cols[i]
        c.setStrokeColor(colors.HexColor("#242424"))
        c.setLineWidth(0.4)
        c.line(tx, yy - 6, tx + sum(cols), yy - 6)
        yy -= 22

    # chart
    cx0, cy0 = wx + 570, wy + 110
    text(c, "ЗАЯВКИ ПО КАНАЛАМ", cx0, wy + 250, 7.5, GRAY, BOLD)
    values = [12, 8, 5]
    labels = ["Почта", "MAX", "ВКонтакте"]
    maxv = max(values)
    base = wy + 135
    for i, value in enumerate(values):
        bh = (value / maxv) * 90
        bx = cx0 + i * 62
        c.setFillColor(WHITE)
        c.rect(bx, base, 38, bh, fill=1, stroke=0)
        text(c, str(value), bx + 19, base + bh + 6, 8.5, WHITE, BOLD)
        text(c, labels[i], bx + 19, base - 14, 7, GRAY, REG)
    c.setStrokeColor(colors.HexColor("#3A3A3A"))
    c.setLineWidth(0.5)
    c.line(cx0 - 8, base, cx0 + 190, base)

    text(c, "Срочные заявки вынесены отдельно. Ответы клиентам — только после подтверждения.", wx + 16, wy + 26, 8.5, GRAY, REG)
    footer(c, True)
    c.showPage()


def benefits(c):
    bg(c, WHITE)
    topbar(c, 4, False)
    spaced(c, "03 / ЭФФЕКТ", 34, 505, 7.5, colors.HexColor("#6E6E6E"), BOLD, 1.6)
    s = fit_size("С ИИ-агентом вы и ваши сотрудники", COND, 760, 38)
    text(c, "С ИИ-агентом вы и ваши сотрудники", 34, 455, s, BLACK, COND)
    text(c, "Меньше рутины — больше времени на клиентов и развитие.", 34, 422, 9, DIM, REG)

    items = [
        ("01", "Меньше утомляемости", "Рутина уходит агенту. У команды остаётся энергия на сложные задачи."),
        ("02", "Фокус на клиентах", "Меньше бюрократии и учёта — больше времени на клиента."),
        ("03", "Скорость клиентской базы", "Быстрее находите историю, ответы и следующие шаги."),
        ("04", "Стратегический уровень", "Высвобожденное время идёт на развитие компании."),
    ]
    bw, bh = 370, 92
    for i, (num, title, body) in enumerate(items):
        x = 34 + (i % 2) * (bw + 18)
        y = 295 - (i // 2) * 105
        box(c, x, y, bw, bh, colors.HexColor("#111111"), None, 0.8)
        text(c, num, x + 12, y + bh - 18, 8.5, GRAY, MONO)
        text(c, title, x + 12, y + bh - 36, 13, BLACK, BOLD)
        text(c, body, x + 12, y + 20, 10, DIM, REG, max_width=bw - 24)

    # A2A bonus
    bx, by, bw2, bh2 = 34, 60, 774, 115
    box(c, bx, by, bw2, bh2, BLACK, BLACK, 0.8)
    text(c, "БОНУС", bx + 18, by + 92, 6.5, GRAY, BOLD)
    text(c, "Корпоративная A2A-сеть", bx + 18, by + 68, 16, WHITE, COND)
    text(c, "Агенты общаются между собой внутри компании: согласованная работа, единая отчётность и связанные процессы.", bx + 18, by + 42, 8, colors.HexColor("#B9B9B3"), REG, max_width=470)

    # diagram
    nodes = [(620, 128, "AI"), (700, 145, "CRM"), (760, 112, "1C"), (655, 82, "DOC"), (735, 78, "HR")]
    links = [(0, 1), (1, 2), (0, 3), (3, 4), (4, 2), (0, 4)]
    c.setStrokeColor(colors.HexColor("#555555"))
    c.setLineWidth(0.7)
    c.setDash(2, 4)
    for a, b in links:
        c.line(nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1])
    c.setDash()
    for x, y, label in nodes:
        c.setFillColor(BLACK)
        c.setStrokeColor(WHITE)
        c.setLineWidth(0.7)
        c.circle(x, y, 14, fill=1, stroke=1)
        centered(c, label, x, y - 2, 5.5, WHITE, BOLD)

    footer(c, False)
    c.showPage()


def pilot(c):
    bg(c, WHITE)
    topbar(c, 5, False)
    spaced(c, "04 / ПИЛОТ И ПРОДАКШН", 34, 505, 7.5, colors.HexColor("#6E6E6E"), BOLD, 1.6)
    s1 = fit_size("Начните с одного агента.", COND, 760, 38)
    text(c, "Начните с одного агента.", 34, 455, s1, BLACK, COND)
    s2 = fit_size("Дальше — по задаче.", COND, 760, 38)
    text(c, "Дальше — по задаче.", 34, 415, s2, BLACK, COND)

    # pilot panel
    px, py, pw, ph = 34, 90, 370, 290
    box(c, px, py, pw, ph, BLACK, BLACK, 0.8)
    text(c, "ПИЛОТ", px + 18, py + ph - 26, 8.5, GRAY, BOLD)
    text(c, "Бесплатно", px + 18, py + ph - 56, 24, WHITE, COND)
    text(c, "Настраиваем одного ИИ-агента для руководителя или сотрудника.", px + 18, py + ph - 80, 10.5, colors.HexColor("#B9B9B3"), REG, max_width=pw - 36)
    bullets = ["1 агент и 1 сценарий", "демонстрация на ваших данных", "без обязательной интеграции на старте", "понятный результат"]
    yy = py + ph - 120
    for item in bullets:
        text(c, "—", px + 18, yy, 10, WHITE, BOLD)
        text(c, item, px + 30, yy, 10, colors.HexColor("#B9B9B3"), REG, max_width=pw - 54)
        yy -= 22

    c.setStrokeColor(WHITE)
    c.setLineWidth(0.8)
    c.roundRect(px + 18, py + 24, 150, 32, 16, fill=0, stroke=1)
    text(c, "Запустить пилот →", px + 34, py + 34, 9.5, WHITE, BOLD)

    # production panel
    qx, qy, qw, qh = 420, 90, W - 454, 290
    box(c, qx, qy, qw, qh, colors.HexColor("#111111"), None, 0.8)
    text(c, "ПРОДАКШН-ВЕРСИЯ", qx + 18, qy + qh - 26, 8.5, GRAY, BOLD)
    text(c, "Интеграция в архитектуру", qx + 18, qy + qh - 56, 18, BLACK, COND)
    text(c, "Агент работает с вашими данными — полностью или ограниченно.", qx + 18, qy + qh - 80, 10.5, DIM, REG, max_width=qw - 36)
    bullets2 = ["1С, CRM, Google-таблицы и документы, файлы", "доступы и политика безопасности", "индивидуальная структура данных", "обучение и сопровождение"]
    yy = qy + qh - 120
    for item in bullets2:
        text(c, "—", qx + 18, yy, 10, BLACK, BOLD)
        text(c, item, qx + 30, yy, 10, DIM, REG, max_width=qw - 54)
        yy -= 22

    c.setFillColor(BLACK)
    c.roundRect(qx + 18, qy + 24, 172, 32, 16, fill=1, stroke=0)
    text(c, "Обсудить интеграцию →", qx + 32, qy + 34, 9.5, WHITE, BOLD)

    footer(c, False)
    c.showPage()


def roadmap(c):
    bg(c, WHITE)
    topbar(c, 6, False)
    spaced(c, "05 / МАРШРУТ", 34, 505, 7.5, colors.HexColor("#6E6E6E"), BOLD, 1.6)
    s = fit_size("Маршрутная карта интеграции", COND, 760, 40)
    text(c, "Маршрутная карта интеграции", 34, 455, s, BLACK, COND)
    text(c, "От первого разговора до работающего агента и сопровождения.", 34, 422, 9, DIM, REG)

    steps = [
        ("01", "Диагностика", "Процессы, данные, роли и узкие места."),
        ("02", "Архитектура", "Агент, сценарии, источники и доступы."),
        ("03", "Пилот", "Один агент, один процесс, реальная задача."),
        ("04", "Интеграция данных", "1С, CRM, таблицы, документы, диски."),
        ("05", "Безопасность", "Доступы, политика, аудит, регламенты."),
        ("06", "Обучение и запуск", "Команда, запуск, сопровождение."),
    ]
    bw, bh = 238, 125
    for i, (num, title, body) in enumerate(steps):
        x = 34 + (i % 3) * (bw + 10)
        y = 270 - (i // 3) * 140
        box(c, x, y, bw, bh, colors.HexColor("#111111"), None, 0.8)
        text(c, num, x + 12, y + bh - 18, 8.5, GRAY, MONO)
        text(c, title, x + 12, y + bh - 42, 14, BLACK, BOLD, max_width=bw - 24)
        text(c, body, x + 12, y + 56, 10, DIM, REG, max_width=bw - 24)

    footer(c, False)
    c.showPage()


def pricing(c):
    bg(c, BLACK)
    topbar(c, 7, True)
    spaced(c, "06 / СТОИМОСТЬ", 34, 505, 7.5, GRAY, BOLD, 1.6)
    s = fit_size("Стоимость интеграции и сопровождения", COND, 760, 36)
    text(c, "Стоимость интеграции и сопровождения", 34, 455, s, WHITE, COND)
    text(c, "Интеграция — разово, сопровождение — ежемесячно. Учитываем размер компании и объём.", 34, 422, 8.5, GRAY, REG)

    # quick start row: first row of the pricing block
    qx, qy, qw, qh = 34, 360, W - 68, 42
    box(c, qx, qy, qw, qh, colors.HexColor("#3A3A3A"), colors.HexColor("#0D0D0D"), 0.8)
    segments = [
        (qx + 14, "ПИЛОТ", "Бесплатно"),
        (300, "АГЕНТ ДЛЯ СЕБЯ", "5 000 руб."),
        (560, "СОПРОВОЖДЕНИЕ", "от 1 000 руб./мес"),
    ]
    for x, label, value in segments:
        text(c, label, x, qy + 27, 6.5, GRAY, BOLD)
        text(c, value, x, qy + 11, 11, WHITE, BOLD)
    c.setStrokeColor(colors.HexColor("#2A2A2A"))
    c.setLineWidth(0.6)
    c.line(300, qy + 8, 300, qy + qh - 8)
    c.line(560, qy + 8, 560, qy + qh - 8)

    tx, ty, tw = 34, 315, W - 68
    col_widths = [170, 125, 125, 125, 229]
    headers = ["Сегмент", "Старт", "Оптимум", "Максимум", "Сопровождение"]
    x = tx
    for i, htext in enumerate(headers):
        text(c, htext, x, ty, 7.5, GRAY, BOLD)
        x += col_widths[i]
    c.setStrokeColor(colors.HexColor("#3A3A3A"))
    c.setLineWidth(0.7)
    c.line(tx, ty - 8, tx + sum(col_widths), ty - 8)

    rows = [
        ["Микропредприятие", "45 000 руб.", "75 000 руб.", "120 000 руб.", "10 / 18 / 30 тыс. руб./мес"],
        ["МСП 100–500", "150 000 руб.", "290 000 руб.", "450 000 руб.", "35 / 60 / 95 тыс. руб./мес"],
        ["Крупное предприятие", "Индивидуально", "Индивидуально", "Индивидуально", "120 / 200 / 350 тыс. руб./мес"],
    ]
    yy = ty - 36
    for row in rows:
        x = tx
        for i, cell in enumerate(row):
            size = 9 if i == 0 else 10
            text(c, cell, x, yy, size, WHITE if i < 4 else colors.HexColor("#D0D0CA"), BOLD if i == 0 else REG, max_width=col_widths[i] - 12)
            x += col_widths[i]
        c.setStrokeColor(colors.HexColor("#242424"))
        c.setLineWidth(0.5)
        c.line(tx, yy - 10, tx + sum(col_widths), yy - 10)
        yy -= 36

    text(c, "Старт: 1 агент / 1 сценарий. Оптимум: 3–5 агентов и сценариев. Максимум: 5–10 агентов, A2A и политика безопасности.", 34, 185, 7.5, GRAY, REG, max_width=760)
    text(c, "Обучение включено в интеграцию. Платные ИИ-модели — 20–40 $/мес (зависит от объёма), оплачиваем на зарубежный счёт.", 34, 161, 7.5, GRAY, REG, max_width=760)
    text(c, "Цены ориентировочные, не являются публичной офертой. Точная смета — после диагностики.", 34, 137, 7.5, colors.HexColor("#7F7F79"), REG, max_width=760)
    text(c, "Обсудить пилот →", 34, 110, 9.5, WHITE, BOLD)
    footer(c, True)
    c.showPage()


def cta(c):
    bg(c, BLACK)
    topbar(c, 8, True)
    dg_logo(c, True, 34, H - 100, 44)
    spaced(c, "07 / СТАРТ", 34, 455, 7.5, GRAY, BOLD, 1.6)
    s1 = fit_size("Начнём", COND, 520, 64)
    text(c, "Начнём", 34, 395, s1, WHITE, COND)
    s2 = fit_size("с диагностики.", COND, 520, 64)
    text(c, "с диагностики.", 34, 330, s2, WHITE, COND)
    text(c, "20–30 минут: смотрим процессы, данные и точки, где ИИ даст эффект быстрее всего.", 34, 290, 9.5, GRAY, REG, max_width=480)

    text(c, "Виктор Казадаев", 34, 230, 14, WHITE, BOLD)
    text(c, "DG DAMIR GROUP", 34, 212, 8, GRAY, REG)
    text(c, "vicktorspark@yandex.ru", 34, 188, 9.5, WHITE, BOLD)
    text(c, "8-987-145-6927 · телефон / MAX", 34, 168, 9.5, WHITE, REG)
    text(c, "damircrm.ru", 34, 148, 8, GRAY, REG)

    qr(c, W - 210, 210, 130)
    centered(c, "MAX: присоединиться", W - 145, 190, 6.5, GRAY, BOLD)

    c.setFillColor(WHITE)
    c.rect(34, 92, W - 68, 44, fill=1, stroke=0)
    text(c, "ОБСУДИТЬ ПИЛОТ", 50, 107, 11, BLACK, BOLD)
    c.setStrokeColor(BLACK)
    c.setLineWidth(1.2)
    c.line(W - 76, 114, W - 52, 114)
    c.line(W - 60, 121, W - 52, 114)
    c.line(W - 60, 107, W - 52, 114)

    text(c, "Не вытеснение, а ускорение", 34, 70, 7.5, GRAY, REG)
    footer(c, True)
    c.showPage()


def main():
    c = canvas.Canvas(str(OUT), pagesize=PAGE)
    c.setTitle("DG DAMIR GROUP — интеграция ИИ-агента")
    c.setAuthor("DG DAMIR GROUP")
    cover(c)
    capabilities(c)
    example(c)
    benefits(c)
    pilot(c)
    roadmap(c)
    pricing(c)
    cta(c)
    c.save()
    print(OUT)


if __name__ == "__main__":
    main()
