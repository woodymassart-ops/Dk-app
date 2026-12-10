from pathlib import Path
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parent.parent
LORE = ROOT / 'v9' / 'public' / 'lore'
ARCHIVES = ('Mordrim_Lore_Runeforged.zip', 'Mordrim_Lore_8_chapitres.zip')


def main():
    LORE.mkdir(parents=True, exist_ok=True)
    source = next((ROOT / name for name in ARCHIVES if (ROOT / name).is_file()), None)
    if source is None:
        raise FileNotFoundError('Mordrim lore archive is missing')

    with ZipFile(source) as archive:
        for member in archive.infolist():
            name = Path(member.filename).name
            if not member.is_dir() and name.endswith('.webp'):
                (LORE / name).write_bytes(archive.read(member))

    for chapter in range(1, 9):
        illustration = LORE / f'chapter-{chapter:02}.webp'
        if not illustration.is_file() or not illustration.stat().st_size:
            raise FileNotFoundError(f'Missing lore illustration: {illustration.name}')

    with ZipFile(ROOT / 'EbonBladeCompanion_V2_GitHub.zip') as archive:
        archive.extractall(ROOT / 'project')


if __name__ == '__main__':
    main()
