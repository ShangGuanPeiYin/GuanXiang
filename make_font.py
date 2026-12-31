"""Include a Simplified Chinese display font for devices without a local Song font."""
import re
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
r = Path('../GuanXiang')
text = ''.join(p.read_text() for p in r.glob('*.js') if '.test.' not in p.name)
text += (r/'index.html').read_text() + '观象排盘起卦工具档案知识库时刻占时上下年月日时分秒周星期前后此刻卦象预览动爻查看四柱农历请输入一二三四五六七八九十零二十四节气实时选择确认时间单双宜忌本宫爻历法参考速查即时阴阳小大小寒霜降大雪立春收藏关注'
font=TTFont('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',fontNumber=2)
chars = {ord(c) for c in text if '\u3400'<=c<='\u9fff'}
sub = subset.Subsetter()
sub.populate(unicodes=chars)
sub.subset(font)
for n in font['name'].names:
    if n.nameID in [1,4,6,16]:
        n.string='GXDisplay'.encode(n.getEncoding())
font.flavor='woff'
font.save('display.woff')
print(len(chars),Path('display.woff').stat().st_size)
