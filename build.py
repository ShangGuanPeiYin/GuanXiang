"""Assemble the offline prototype from the project's verified Guanxiang 2.0 client."""
from pathlib import Path
from base64 import b64encode
import re,html,sys
here = Path(__file__).resolve().parent
src = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parent/'GuanXiang'
def read(name):
    return (here/name).read_text()
def data(file):
    return b64encode(file.read_bytes()).decode('ascii')
def replace(s, a, b):
    if s.count(a)!=1: raise ValueError(f'Expected one {a!r} in client. Check source revision.')
    return s.replace(a,b)
def between(s,a,b,t):
    start=s.index(a)
    return s[:start]+t+s[s.index(b,start+1):]
def client(js):
    # Keep the actual calculation and edit workflow, with an independent profile.
    js=js.replace("'guanxiang.", "'guanxiang.prototype.")
    js=js.replace('<button class="btn" data-action="notion">Notion 同步</button>', '').replace('盘例对照、备份与同步','盘例对照与备份')
    js=js.replace('class="archive-row"','''class="archive-row" data-method-id="'+escape(r.method)+'"''')
    js=replace(js, "escape(description(r))+' · '+escape(recordStatus(r))+'</small>", """escape(description(r))+'</small><span class="record-status">'+escape(recordStatus(r))+'</span>""")
    js=replace(js,"let records=read(dbKey,[])",'let records=read(dbKey,exampleRecords())')
    js=replace(js,"const token=newId();storeState('cast',key,token,payload||", """if (!payload && key==='liuyao' && route.page==='start' && !location.hash) payload={method:key,kind:'example',draft:fresh(key)};
    const token=newId();storeState('cast',key,token,payload||""")
    js=between(js, '    set(\'.brandmark\'', '  function caseStatus()', '    prepareHeader();\n  }\n')
    js=replace(js,"modalKind=kind;","modalKind=kind;modal.dataset.kind=kind;modal.scrollTop=0;")
    js=replace(js,"modalKind='';\n    if(returnFocus", "modalKind='';delete modal.dataset.kind;\n    if(returnFocus")
    js=replace(js,"'保存盘例';\n  }","'保存盘例';\n    refreshTag(c.kind);\n  }")
    js=replace(js,"set('#companion',content+calendar+", "set('#companion',banner(content)+calendar+")
    js=between(js,"      content='<button class=\"disc-link", "    }else{\n      content='<div class=\"read-tip", "      content=livePanel(lines,base,changed);\n")
    js=between(js,"      const timeBounds='min=", "      html+='<span class=\"six-sr", "      html=timeField();\n")
    js=replace(js,"'+v+'</button>').join('')+'</div>';\n      if(draft.mode", """'+icon(({lines:'six',name:'book',coins:'coins'})[key])+v+'</button>').join('')+'</div>';
      if(draft.mode""")
    js=replace(js, '点击爻线变阴阳，右侧切换动静。', '''<span>点爻线切换阴阳，右侧开关切换动静</span><button type="button" data-action="line-help" aria-label="查看起卦说明">'+icon('help')+'</button>''')
    js=replace(js,"<small>'+(isYang?'阳':'阴')+'</small>","""<small>'+(move?'老':'少')+(isYang?'阳':'阴')+'</small>""")
    js=replace(js, """aria-pressed="'+move+'">'+state+'</button>""","""aria-pressed="'+move+'">'+state+'<i aria-hidden="true"></i></button>""")
    js=replace(js, """'+icon('cast')+(id==='liuyao'?'立即起卦':'生成并查看盘面')+'""","""'+(id==='liuyao'?'立即起卦':'生成并查看盘面')+icon('arrow')+'""")
    js=replace(js,'<summary>盘式、伏藏、用神与神煞','''<summary>'+icon('settings')+'盘式、伏藏、用神与神煞''')
    js=replace(js,'<summary>占问事项与分类','''<summary>'+icon('edit')+'占问事项与分类''')
    js=replace(js,"    const action=el.dataset.action;","    const action=el.dataset.action;\n    if(handlePrototype(el))return;")
    js=replace(js,"edited();recalc();$('#inputs [data-'+axis+",
               "edited();recalc();pulseLine(axis,i);$('#inputs [data-'+axis+")
    js=replace(js,'<p class="hint">显示偏好保存在本机。</p>','''<p class="hint">显示偏好仅保存在当前浏览器中。</p><div class="about-prototype"><b>观象 2.0 · 交互原型</b><p>原型使用独立的本地存储，内含三条示例盘例。导入、导出和保存均在本机完成。</p><button class="text-btn" data-action="licenses">第三方许可</button></div>''')
    js=replace(js,"  brandAndIcons();applyPrefs();restoreRoute();",read("interaction.js")+"\n  brandAndIcons();applyPrefs();restoreRoute();")
    return js

page=(src/'index.html').read_text().replace('content="#ffffff"','content="#f6f6f2"')
page=page.replace('id="heading" tabindex="-1"></h1>', 'id="heading" tabindex="-1"></h1><span id="draft-tag"></span>')
page=page.replace('<div class="site-sign">','<a class="site-sign" href="#/cast" aria-label="观象起盘">').replace('<strong>观象</strong></div>','<strong>观象</strong></a>')
page=page.replace('<div><button id="save-btn"', '<div><button data-action="chart-archive" class="btn quiet">盘例</button><button id="save-btn"')
page=page.replace('<meta charset="utf-8">', '''<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="connect-src 'none'; object-src 'none'; base-uri 'none'">''')
page=page.replace('>新起一盘</button>', '>新起</button>')
lic=['观象离线交互原型 · 第三方许可']
for file in sorted((src/'vendor').glob('*')):
    if 'LICENSE' in file.name or 'THIRD-PARTY' in file.name:
        lic.extend([file.name,file.read_text()])
lic.append(read("font-license.txt"))
page=page.replace('</head>','<style>\n'+read('theme.css').replace('MOUNTAIN_DATA',data(src/'art/ink-mountains.webp')).replace('FONT_DATA',data(here/'display.woff'))+'\n'+(read('sections.css') if (here/'sections.css').exists() else '')+'\n</style></head>')
page=page.replace('<script src="ui.js">','<template id="licenses"><pre>'+html.escape('\n\n'.join(lic))+'</pre></template>\n<script src="ui.js">')
def inline(m):
    path=m.group(1)
    code=(src/path).read_text()
    if path=='ui.js': code=read('dial.js')+'\n;\n'+client(code)
    code=re.sub('</script',r'<\\/script',code,flags=re.I)
    return '<script>\n'+code+'\n</script>'
page=re.sub('<script src="([^"]+)"></script>',inline,page)
page=re.sub('<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>\n'+(src/m.group(1)).read_text()+'\n</style>',page)
(here/'观象.html').write_text(page)
print('观象.html',len(page.encode()))
