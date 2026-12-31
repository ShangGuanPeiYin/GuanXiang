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

    private void checkSheet(boolean moving) throws Exception {
        waitFor("Array.from(document.querySelectorAll('.ref-matrix tbody tr')).map(r=>r.dataset.position).join('')==='654321'");
        waitFor("document.querySelectorAll('.ref-heading .hex-name').length==="+(moving?2:1));
        waitFor("Array.from(document.querySelectorAll('.sheet-bar>div button')).filter(b=>b.offsetWidth).map(b=>b.dataset.action).join(',')==='save'");
        waitFor("(()=>{const t=document.querySelector('.ref-matrix'),r=t.getBoundingClientRect(),cells=Array.from(t.querySelectorAll('td,th'));return r.left>=0&&r.right<=innerWidth+1&&t.scrollWidth<=t.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1&&cells.every(c=>c.scrollWidth<=c.clientWidth+1)})()");
        waitFor("Array.from(document.querySelectorAll('.ref-matrix .yao i')).every(seg=>{let [r,g,b]=getComputedStyle(seg).backgroundColor.match(/[0-9]+/g).map(Number);return seg.closest('.mov')?r>140&&r>2*Math.max(g,b):Math.max(r,g,b)<80})");
        report("sheetFit",eval("(()=>{const t=document.querySelector('.ref-matrix'),r=t.getBoundingClientRect(),a=s=>getComputedStyle(document.querySelector(s)).fontSize;return [innerWidth,Math.round(r.left),Math.round(r.right),Math.round(r.width),a('.ref-date time'),a('.ref-pillars strong'),a('.hex-name'),a('.ref-kin')]})()"));
    }

    private void chooseDate() throws Exception {
        tapInView("[data-action=time-b]","document.querySelector('dialog[open] #when')");
        fill("#when",DATE);
        tapInView("#b-time button[type=submit]","!document.querySelector('dialog[open]')&&document.querySelector('.date-b').textContent.includes('2024.02.10')");
    }

    private void dateHead() throws Exception {
        waitFor("document.querySelector('.ref-date time').getAttribute('datetime')==="+JSONObject.quote(DATE));
        waitFor("Array.from(document.querySelectorAll('.ref-pillars strong')).map(s=>s.textContent).join('')==='甲辰丙寅甲辰庚午'&&document.querySelector('.ref-cycle b').textContent==='寅卯'");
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
        tapInView("#archive-content .archive-load",page("chart")+"&&document.querySelector('.ref-stars')");
        dateHead();
        waitFor("document.querySelector('[data-note=question]').value.includes('归档迁移测试')");
        waitFor("document.querySelectorAll('.ref-stars>span').length===6");
        tapInView(".ref-stars","document.querySelector('dialog[open] .ref-list')");
        waitFor("document.querySelector('.ref-list').innerText.includes('旧盘自定义神煞长名称测试规则')&&document.querySelector('.ref-list').innerText.includes('本机固定测试资料')");
        back("!document.querySelector('dialog[open]')");
        back(page("archive")+"&&document.querySelector('#record-filter').value==='原版升级留存盘'");
        tapInView("a[data-destination=cast]",page("cast"));
    }

    private void castMovingSheet() throws Exception {
        startSix();
        chooseDate();
        line(0,false,false);line(1,false,false);line(2,false,false);line(2,false,true);line(2,false,false);
        line(3,true,true);line(4,true,true);line(1,true,true);line(4,false,false);
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.ref-matrix')");
        dateHead();
        checkSheet(true);
        waitFor("document.querySelector('[data-hex=base] .hex-name').textContent==='火地晋'&&document.querySelector('[data-hex=changed] .hex-name').textContent==='风水涣'");
        waitFor("Array.from(document.querySelectorAll('.ref-matrix tr.mov')).map(r=>r.dataset.position).join('')==='542'&&Array.from(document.querySelectorAll('.ref-matrix tr.mov .ref-motion')).map(b=>b.textContent).join('')==='X○X'");
        waitFor("(()=>{const r=(p,k)=>document.querySelector('.ref-matrix [data-position=\\\"'+p+'\\\"] '+k+' .ref-role')?.textContent;return r(4,'[data-line-edit]')==='世'&&r(1,'[data-line-edit]')==='应'&&r(5,'.after-line')==='世'&&r(2,'.after-line')==='应'})()");
        waitFor("document.querySelectorAll('.ref-hidden span').length===1&&document.querySelector('.ref-matrix tr:last-child .ref-hidden').textContent==='孙甲子'");
        report("defaultSheet","晋→涣, 子孙甲子 in the first line's hidden column");
        tapInView("[data-line-edit='0']","document.querySelector('dialog[open] .line-detail')");
        waitFor("['本爻','变爻','子孙','青龙','应'].every(s=>document.querySelector('.line-detail').innerText.includes(s))");
        back("!document.querySelector('dialog[open]')");
        back(page("cast")+"&&document.querySelector('[data-motion=\\\"1\\\"]').getAttribute('aria-pressed')==='true'");
    }

    private void namedAndCoins() throws Exception {
        startSix();
        tapInView("[data-mode=name]","document.querySelector('#f-name')");
        nativeSelect("f-name","乾为天");
        chooseDate();
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.ref-static')");
        dateHead();checkSheet(false);
        waitFor("document.querySelector('.ref-heading').textContent.includes('静卦')&&!document.querySelector('.after-line')&&document.querySelector('[data-hex=base] .hex-name').textContent==='乾为天'");
        tapInView("[data-line-edit='5']","document.querySelector('dialog[open] .line-detail')");
        waitFor("['本爻','变爻','世'].every(s=>document.querySelector('.line-detail').innerText.includes(s))");
        back("!document.querySelector('dialog[open]')");back(page("cast"));
        tapInView("details.six-options summary","document.querySelector('details.six-options').open");
        tapInView("label[for=s-allHidden]","document.querySelector('#s-allHidden').checked");
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.ref-static')");
        waitFor("document.querySelectorAll('.ref-hidden span').length===6");
        tapInView("[data-line-edit='0']","document.querySelector('dialog[open] .line-detail')");
        waitFor("document.querySelector('.line-detail').innerText.includes('本宫参照')");
        back("!document.querySelector('dialog[open]')");back(page("cast"));
        if(!"true".equals(eval("document.querySelector('details.six-options').open")))
            tapInView("details.six-options summary","document.querySelector('details.six-options').open");
        tapInView("label[for=s-showSpirits]","!document.querySelector('#s-showSpirits').checked");
        tapInView("label[for=s-showHidden]","!document.querySelector('#s-showHidden').checked");
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.ref-static')");
        waitFor("!document.querySelector('.ref-stars,.ref-hidden span')");
        back(page("cast"));
        tapInView("[data-mode=coins]","document.querySelector('.b-progress')");
        tapInView("[data-action=coin]","document.querySelectorAll('.b-progress .yao').length===1");
        tapInView("[data-action=coin-all]","document.querySelectorAll('.b-progress .yao').length===6");
        String values=eval("Array.from(document.querySelectorAll('.b-progress .yao'),e=>e.children.length===1?(e.classList.contains('moving')?9:7):(e.classList.contains('moving')?6:8))");
        JSONArray restored=new JSONArray(values);
        if(restored.length()!=6)throw new Exception("incomplete three-coin sequence");
        String expected=eval("(()=>{const q=ShuCore.liuyao({datetime:"+JSONObject.quote(DATE)+",lines:"+values+"});return [q.base.name,q.changed.name,q.rows.filter(x=>x.moving).length]})()");
        JSONArray names=new JSONArray(expected);
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.ref-matrix')");
        waitFor("document.querySelector('[data-hex=base] .hex-name').textContent==="+JSONObject.quote(names.getString(0))+"&&document.querySelectorAll('.ref-matrix tr.mov').length==="+names.getInt(2));
        if(names.getInt(2)>0)waitFor("document.querySelector('[data-hex=changed] .hex-name').textContent==="+JSONObject.quote(names.getString(1)));
        report("threeCoins",values+" → "+expected);
        back(page("cast")+"&&document.querySelectorAll('.b-progress .yao').length===6");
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
            out.putString("result","PASS device 六爻: true touch, persisted case when requested, moving and static charts, independent roles, selected time, hidden lines and all three inputs");
            finish(Activity.RESULT_OK,out);
        }catch(Exception e){out.putString("error",e.toString());finish(Activity.RESULT_CANCELED,out);}
    }
}
