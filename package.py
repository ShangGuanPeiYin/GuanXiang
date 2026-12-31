"""Package only the standalone prototype and the user-facing guide and screenshots."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parent
members = ['观象.html', '使用说明.txt', '手机流程.png', '桌面起盘.png']
output = root / '观象原型.zip'
with ZipFile(output, 'w', ZIP_DEFLATED, compresslevel=7) as bundle:
    for name in members:
        bundle.write(root / name, name)
with ZipFile(output) as bundle:
    assert bundle.testzip() is None
    for name in members:
        assert bundle.read(name) == (root / name).read_bytes()
        print(name, bundle.getinfo(name).file_size)
