import io
from PIL import Image, ImageDraw
from generator.qr_renderer import render_qr_image


def build_pass_card(
    pass_id: str,
    qr_data: str,
    slot_label: str = "",
    gate_label: str = "",
    card_size: tuple[int, int] = (720, 420),
) -> bytes:
    width, height = card_size
    card = Image.new("RGB", (width, height), color=(248, 250, 252))
    draw = ImageDraw.Draw(card)

    draw.rectangle([0, 0, width, 64], fill=(15, 23, 42))
    draw.text((24, 22), "GHATSLOT DIGITAL PASS", fill=(255, 255, 255))

    qr_size = min(280, height - 120)
    qr_img = render_qr_image(qr_data, box_size=7, border=2).resize((qr_size, qr_size))
    qr_x = width - qr_size - 32
    qr_y = 96
    card.paste(qr_img, (qr_x, qr_y))

    text_x = 32
    draw.text((text_x, 110), f"Pass ID: {pass_id}", fill=(15, 23, 42))
    if slot_label:
        draw.text((text_x, 155), f"Slot: {slot_label}", fill=(51, 65, 85))
    if gate_label:
        draw.text((text_x, 200), f"Gate: {gate_label}", fill=(51, 65, 85))

    buf = io.BytesIO()
    card.save(buf, format="PNG")
    return buf.getvalue()
