package app.guanxiang.test;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.os.Bundle;
import org.json.JSONArray;
import org.json.JSONObject;

/** Exercises the published divination sheet through displayed controls on an isolated phone. */
public final class SixLinesProbe extends JourneyProbe {
    private static final String DATE="2024-02-10T12:00";

    private void checkSheet(String layout, boolean moving) throws Exception {
        String kind=moving?"has-moving":"still-sheet";
        waitFor("document.querySelector('.paper-six."+layout+"-layout."+kind+"')");
        waitFor("Array.from(document.querySelectorAll('.paper-six tbody tr')).map(r=>r.dataset.position).join('')==='654321'");
        waitFor("!document.querySelector('#result .pair')&&document.querySelectorAll('#result .hex-name').length==="+(moving?2:1));
        report("cellOverflows",eval("Array.from(document.querySelectorAll('.paper-six td,.paper-six th')).filter(c=>c.scrollWidth>c.clientWidth+1).map(c=>[c.className,c.textContent.trim(),c.scrollWidth,c.clientWidth])"));
        waitFor("(()=>{const t=document.querySelector('.paper-six'),r=t.getBoundingClientRect(),cells=Array.from(t.querySelectorAll('td,th'));return r.left>=0&&r.right<=innerWidth+1&&t.scrollWidth<=t.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1&&cells.every(c=>c.scrollWidth<=c.clientWidth+1)})()");
        report("sheetFit",eval("(()=>{const t=document.querySelector('.paper-six'),r=t.getBoundingClientRect(),a=s=>getComputedStyle(document.querySelector(s)).fontSize;return [innerWidth,Math.round(r.left),Math.round(r.right),Math.round(r.width),a('.sheet-time time'),a('[data-pillar=day] strong'),a('.hex-name'),a('.kin-name')]})()"));
    }

    private void dateHead() throws Exception {
        waitFor("document.querySelector('.sheet-time time').textContent.trim()==='2024年2月10日 12:00'&&document.querySelector('.sheet-time').innerText.includes('北京时间')");
        waitFor("Array.from(document.querySelectorAll('.sheet-pillars [data-pillar] strong')).map(s=>s.textContent).join('')==='甲辰丙寅甲辰庚午'&&document.querySelector('[data-void] strong').textContent==='寅卯'");
        waitFor("document.querySelector('.sheet-lunar').innerText.includes('正月')&&!document.querySelector('.six-season')");
    }

    private void setTextSize() throws Exception {
        boolean large="true".equals(probeOptions.getString("large"));
        tapInView("#settings-btn","document.querySelector('dialog[open] #s-large')");
        if(large!="true".equals(eval("document.querySelector('#s-large').checked")))
            tapInView("label[for=s-large]","document.body.classList.contains('large')==="+large);
        back("!document.querySelector('dialog[open]')");
    }

    private void upgradedArchive() throws Exception {
        String base=getTargetContext().getSharedPreferences("device_probe_only",0).getString("baseline",null);
        String now=eval("JSON.stringify(JSON.parse(localStorage.getItem('guanxiang.records.v1')||'[]').find(r=>r.title==='原版升级留存盘'))");
        if(base==null||!base.equals(now))throw new Exception("previous stored JSON changed at upgrade");
        tapInView("a[data-destination=archive]",page("archive"));
        fill("#record-filter","原版升级留存盘");
        tapInView("#archive-content .archive-load",page("chart")+"&&document.querySelector('.six-notes')");
        dateHead();
        waitFor("document.querySelector('.paper-six.video-layout')&&document.querySelector('#sheet-layout').value==='video'");
        tapInView(".six-question summary","document.querySelector('.six-question').open");
        waitFor("document.querySelector('.six-question p').innerText.includes('归档迁移测试')");
        waitFor("document.querySelectorAll('.star-list>span').length===5&&document.querySelector('.six-notes summary').innerText.includes('另 1 项')");
        tapInView(".six-notes summary","document.querySelector('.six-notes').open");
        waitFor("document.querySelector('.six-notes').innerText.includes('旧盘自定义神煞长名称测试规则')&&document.querySelector('.six-notes').innerText.includes('本机固定测试资料')");
        back(page("archive")+"&&document.querySelector('#record-filter').value==='原版升级留存盘'");
        tapInView("a[data-destination=cast]",page("cast"));
    }

    private void castMovingSheet() throws Exception {
        tapInView(".catalog-trigger","document.querySelector('dialog[open] [data-pick=liuyao]')");
        tapInView("[data-pick=liuyao]",page("cast")+"&&document.querySelector('#cast-page [data-action=new]')");
        tapInView("#cast-page [data-action=new]","document.querySelectorAll('[data-polarity]').length===6");
        fill("#f-datetime",DATE);
        eval("document.querySelector('.line-editor').scrollIntoView({block:'center',behavior:'instant'})");
        Thread.sleep(500);
        line(0,false,false);line(1,false,false);line(2,false,false);line(2,false,true);line(2,false,false);
        line(3,true,true);line(4,true,true);line(1,true,true);line(4,false,false);
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.mirror-layout')");
        dateHead();
        checkSheet("mirror",true);
        waitFor("document.querySelector('[data-hex=base] .hex-name').textContent==='火地晋'&&document.querySelector('[data-hex=changed] .hex-name').textContent==='风水涣'");
        waitFor("Array.from(document.querySelectorAll('.paper-six tr.mov')).map(r=>r.dataset.position).join('')==='542'&&Array.from(document.querySelectorAll('.paper-six tr.mov .line-state b')).map(b=>b.textContent).join('')==='×○×'");
        waitFor("(()=>{const r=(p,k)=>document.querySelector('.paper-six [data-position=\\\"'+p+'\\\"] '+k+' .role')?.textContent;return r(4,'.chart-line')==='世'&&r(1,'.chart-line')==='应'&&r(5,'.after-line')==='世'&&r(2,'.after-line')==='应'})()");
        waitFor("document.querySelectorAll('[data-hidden-type=missing]').length===1&&document.querySelector('tr[data-position=\\\"1\\\"] .base-kin [data-hidden-type=missing]').innerText.includes('子孙 甲子')");
        waitFor("(()=>{const row=document.querySelector('.mirror-layout .hidden-line').closest('tr'),base=row.querySelector('.main-kin .kin-pair').getBoundingClientRect(),fu=row.querySelector('.hidden-line .kin-pair').getBoundingClientRect();return fu.top>=base.bottom-1&&fu.bottom<=row.getBoundingClientRect().bottom+1})()");
        waitFor("getComputedStyle(document.querySelector('.sheet-page')).backgroundColor==='rgb(255, 249, 202)'");
        report("defaultSheet","yellow paper, 晋→涣, 子孙 甲子 under the first line");
        tapInView("[data-line-edit='0']","document.querySelector('dialog[open] .line-detail')");
        waitFor("['本爻','变爻','子孙','青龙','应'].every(s=>document.querySelector('.line-detail').innerText.includes(s))");
        back("!document.querySelector('dialog[open]')");
        nativeSelect("sheet-layout","video");checkSheet("video",true);
        waitFor("document.querySelector('[data-position=\\\"1\\\"] .fu-column [data-hidden-type=missing]')&&getComputedStyle(document.querySelector('.sheet-page')).backgroundColor==='rgb(255, 255, 255)'");
        back(page("cast")+"&&document.querySelector('[data-motion=\\\"1\\\"]').getAttribute('aria-pressed')==='true'");
    }

    private void namedAndCoins() throws Exception {
        tapInView("#cast-page [data-action=new]","document.querySelector('[data-mode=name]')");
        tapInView("[data-mode=name]","document.querySelector('#f-name')");
        nativeSelect("f-name","乾为天");
        fill("#f-datetime",DATE);
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.still-sheet')");
        dateHead();checkSheet("mirror",false);
        waitFor("document.querySelector('.six-status').textContent.includes('静卦')&&!document.querySelector('.fu-column')&&document.querySelector('[data-hex=base] .hex-name').textContent==='乾为天'");
        tapInView("[data-line-edit='5']","document.querySelector('dialog[open] .line-detail')");
        waitFor("['本爻','变爻','世'].every(s=>document.querySelector('.line-detail').innerText.includes(s))");
        back("!document.querySelector('dialog[open]')");back(page("cast"));
        tapInView("details.six-options summary","document.querySelector('details.six-options').open");
        tapInView("label[for=s-allHidden]","document.querySelector('#s-allHidden').checked");
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.still-sheet')");
        waitFor("document.querySelectorAll('[data-hidden-type=reference]').length===6&&!document.querySelector('[data-hidden-type=missing]')&&document.querySelector('.six-note').innerText.includes('本宫')");
        tapInView("[data-line-edit='0']","document.querySelector('dialog[open] .line-detail')");
        waitFor("document.querySelector('.line-detail').innerText.includes('本宫参照')");
        back("!document.querySelector('dialog[open]')");back(page("cast"));
        if(!"true".equals(eval("document.querySelector('details.six-options').open")))
            tapInView("details.six-options summary","document.querySelector('details.six-options').open");
        tapInView("label[for=s-showSpirits]","!document.querySelector('#s-showSpirits').checked");
        tapInView("label[for=s-showHidden]","!document.querySelector('#s-showHidden').checked");
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.still-sheet')");
        waitFor("!document.querySelector('.six-stars,.six-notes,.fu-column,[data-hidden-type]')");
        back(page("cast"));
        tapInView("[data-mode=coins]","document.querySelector('#coin-progress')");
        tapInView("[data-action=coin]","document.querySelector('#coin-progress').innerText.includes('1 / 6')");
        tapInView("[data-action=coin-all]","document.querySelector('#coin-progress').innerText.includes('6 / 6')");
        String values=eval("document.querySelector('.mode-note').textContent.match(/[6789]/g).map(Number)");
        JSONArray restored=new JSONArray(values);
        if(restored.length()!=6)throw new Exception("incomplete three-coin sequence");
        String expected=eval("(()=>{const q=ShuCore.liuyao({datetime:"+JSONObject.quote(DATE)+",lines:"+values+"});return [q.base.name,q.changed.name,q.rows.filter(x=>x.moving).length]})()");
        JSONArray names=new JSONArray(expected);
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.paper-six')");
        waitFor("document.querySelector('[data-hex=base] .hex-name').textContent==="+JSONObject.quote(names.getString(0))+"&&document.querySelectorAll('.paper-six tr.mov').length==="+names.getInt(2));
        if(names.getInt(2)>0)waitFor("document.querySelector('[data-hex=changed] .hex-name').textContent==="+JSONObject.quote(names.getString(1)));
        report("threeCoins",values+" → "+expected);
        back(page("cast")+"&&document.querySelector('#coin-progress').innerText.includes('6 / 6')");
    }

    @Override public void onStart(){
        Bundle out=new Bundle();
        try{
            Intent intent=getTargetContext().getPackageManager().getLaunchIntentForPackage("app.guanxiang.studio");
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);Activity a=startActivitySync(intent);
            runOnMainSync(()->a.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
            Thread.sleep(500);runOnMainSync(()->web=locate(a.getWindow().getDecorView()));waitFor(page("cast"));
            setTextSize();
            if("true".equals(probeOptions.getString("upgrade")))upgradedArchive();
            castMovingSheet();namedAndCoins();
            out.putString("result","PASS device 六爻: true touch, persisted case when requested, both layouts, independent roles, calendar, hidden lines and all three inputs");
            finish(Activity.RESULT_OK,out);
        }catch(Exception e){out.putString("error",e.toString());finish(Activity.RESULT_CANCELED,out);}
    }
}
