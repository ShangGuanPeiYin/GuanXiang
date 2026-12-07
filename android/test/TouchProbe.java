package app.guanxiang.test;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Insets;
import android.os.Bundle;
import android.view.WindowInsets;
import org.json.JSONArray;
import org.json.JSONObject;

/** Host injects real adb touchscreen events. JS is only used to observe geometry and outcomes. */
public class TouchProbe extends Probe {
    protected void report(String key,String value){Bundle b=new Bundle();b.putString(key,value);sendStatus(1,b);}
    protected void waitFor(String expression) throws Exception {
        for(int i=0;i<35;i++){if("true".equals(eval("!!("+expression+")")))return;Thread.sleep(80);}
        throw new Exception("state not reached: "+expression+" page="+eval("JSON.stringify([document.querySelector('dialog')?.open,document.getElementById('modal-title')?.innerText,document.activeElement?.outerHTML?.slice(0,100)])"));
    }
    protected void tap(String selector,String outcome) throws Exception {
        tapAt(selector,outcome,.52,.27);
    }
    private void tapAt(String selector,String outcome,double horizontal,double vertical) throws Exception {
        String target=JSONObject.quote(selector);
        String script="(function(){let r=document.querySelector("+target+").getBoundingClientRect();return [r.left,r.top,r.width,r.height,devicePixelRatio,visualViewport.offsetLeft,visualViewport.offsetTop,visualViewport.scale]})()";
        String observeClick="window.__gxLastPhysicalClick='';document.addEventListener('click',e=>{"
                +"const control=e.target.closest('button,a,summary,select,input')||e.target;"
                +"window.__gxLastPhysicalClick=JSON.stringify([e.clientX,e.clientY,control.tagName,control.id,"
                +"visualViewport.offsetLeft,visualViewport.offsetTop,visualViewport.scale])},{once:true,capture:true})";
        eval(observeClick);
        JSONArray rect=new JSONArray(eval(script));
        int[] offset=new int[2];runOnMainSync(()->web.getLocationOnScreen(offset));
        // DOMRect coordinates use the layout viewport. WebView may pan its visual viewport when a focused filter is visible.
        double pixelsPerCssPixel=rect.getDouble(4)*rect.getDouble(7);
        int x=offset[0]+(int)Math.round((rect.getDouble(0)-rect.getDouble(5)+rect.getDouble(2)*horizontal)*pixelsPerCssPixel);
        int y=offset[1]+(int)Math.round((rect.getDouble(1)-rect.getDouble(6)+rect.getDouble(3)*vertical)*pixelsPerCssPixel);
        report("target",selector+" "+rect+" webOrigin="+offset[0]+","+offset[1]);
        report("tap",x+","+y);
        try {waitFor(outcome);}
        catch(Exception failure){
            report("lastPhysicalClick",eval("window.__gxLastPhysicalClick||'no browser click'"));
            throw failure;
        }
        Thread.sleep(300);
    }
    protected void tapInView(String selector,String outcome) throws Exception {
        eval("document.querySelector("+JSONObject.quote(selector)+").scrollIntoView({block:'center',behavior:'instant'})");
        Thread.sleep(120);
        tap(selector,outcome);
    }
    private void setLine(int index,boolean changeMotion,boolean active) throws Exception {
        String sel="[data-"+(changeMotion?"motion":"polarity")+"='"+index+"']";
        String state="document.querySelector("+JSONObject.quote(sel)+")";
        String outcome=changeMotion ? state+".getAttribute('aria-pressed')==='"+active+"'" :
            state+".getAttribute('aria-label').includes('当前"+(active?"阳":"阴")+"')";
        tap(sel,outcome);
    }
    private void verifyManualCast() throws Exception {
        tapInView(".hero [data-action=new]","document.querySelectorAll('[data-polarity]').length===6");
        waitFor("Array.from(document.querySelectorAll('[data-polarity]')).every(e=>e.getAttribute('aria-label').includes('当前阳'))&&Array.from(document.querySelectorAll('[data-motion]')).every(e=>e.getAttribute('aria-pressed')==='false')");
        eval("document.querySelector('.line-editor').scrollIntoView({block:'center',behavior:'instant'})");
        waitFor("Array.from(document.querySelectorAll('.cast-row button')).every(e=>{let r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.top>35&&r.bottom<innerHeight-50})");
        setLine(0,false,false);setLine(1,false,false);setLine(2,false,false);
        setLine(2,false,true);setLine(2,false,false);
        setLine(3,true,true);setLine(4,true,true);setLine(1,true,true);
        setLine(4,false,false);
        waitFor("document.querySelector('[data-motion=\"4\"]').getAttribute('aria-pressed')==='true'");
        setLine(4,true,false);setLine(4,true,true);
        waitFor("document.querySelector('[data-polarity=\"4\"]').getAttribute('aria-label').includes('当前阴')");
        waitFor("(()=>{const buttons=document.querySelectorAll('#inputs button[type=submit]');if(buttons.length!==1)return false;const btn=buttons[0].getBoundingClientRect(),bottom=document.querySelector('.phone-dock').getBoundingClientRect().top,first=document.querySelector('[data-polarity=\"0\"]').getBoundingClientRect();return btn.height>=44&&first.top>0&&btn.top>=first.bottom&&btn.bottom<=bottom})()");
        tap("#inputs button[type=submit]","document.querySelector('#result').innerText.includes('火地晋')&&document.querySelector('#result').innerText.includes('风水涣')");
        waitFor("document.querySelectorAll('.video-layout tbody tr').length===6");
        waitFor("(()=>{const rows=Array.from(document.querySelectorAll('.video-layout tbody tr')).reverse();return rows.map(r=>r.querySelector('.line-state b')?.textContent||'_').join('')==='_×_○×_'&&rows[3].querySelector('.chart-line .role')?.textContent==='世'&&rows[0].querySelector('.chart-line .role')?.textContent==='应'&&rows[4].querySelector('.after-line .role')?.textContent==='世'&&rows[1].querySelector('.after-line .role')?.textContent==='应'})()");
        report("video","six lines from bottom: 8,6,8,9,6,7; 晋→涣; moving 2,4,5; 世应4/1→5/2; real adb taps on the same visible six-row editor");
        tap(".phone-dock [data-pane=input]","document.querySelector('#inputs').offsetWidth>0");
        tapInView("#inputs [data-action=spirits]","document.querySelector('dialog[open] [data-spirit-id=yima]')");
        tapInView(".rule-item details summary","document.querySelector('.rule-item details[open] .map-example')?.innerText.includes('子→寅')");
        waitFor("document.querySelector('.rule-item details[open]').innerText.includes('驿马')");
        String lastRule=".rule-item:has([data-spirit-id=wenchang]) details";
        String lastState="document.querySelector("+JSONObject.quote(lastRule)+")";
        eval(lastState+".querySelector('summary').scrollIntoView({block:'center',behavior:'instant'})");
        waitFor("Array.from(document.querySelectorAll('.rule-item details summary')).every(e=>e.getBoundingClientRect().height>=44&&e.getBoundingClientRect().width>=200)");
        tapAt(lastRule+" summary",lastState+".open",.96,.5);
        tapAt(lastRule+" summary","!"+lastState+".open",.04,.5);
        tapInView("[data-spirit-id=yima]","!document.querySelector('[data-spirit-id=yima]').checked");
        tap("button[data-action=dismiss]","!document.querySelector('dialog[open]')");
        tap(".phone-dock [data-pane=read]","document.querySelector('#result').offsetWidth>0");
        tapInView("#save-btn","document.querySelector('dialog[open] #case-name')");
        tapInView("#save-form button[type=submit]","!document.querySelector('dialog[open]')&&JSON.parse(localStorage.getItem('guanxiang.records.v1'))[0].draft.spiritConfig.enabled.indexOf('yima')===-1");
        tapInView(".hero [data-action=new]","document.querySelectorAll('[data-polarity]').length===6");
        tapInView("#inputs [data-action=spirits]","document.querySelector('dialog[open] [data-spirit-id=yima]')?.checked");
        tap("button[data-action=dismiss]","!document.querySelector('dialog[open]')");
        tap(".phone-dock [data-action=archive]","document.querySelector('dialog[open] [data-open]')");
        tapInView("button[data-open]","!document.querySelector('dialog[open]')&&document.querySelector('#result').innerText.includes('火地晋')");
        tap(".phone-dock [data-pane=input]","document.querySelector('#inputs').offsetWidth>0");
        tapInView("#inputs [data-action=spirits]","document.querySelector('dialog[open] [data-spirit-id=yima]')?.checked===false");
        tap("button[data-action=dismiss]","!document.querySelector('dialog[open]')");
        report("spirits","opened manager, verified 子→寅, disabled 驿马, saved, checked new defaults and reopened actual archive with that rule off using real adb taps");
    }
    private void baziAndKnowledge(Activity activity) throws Exception {
        tap(".phone-dock [data-action=catalog]","document.querySelector('dialog[open] [data-pick=bazi]')");
        tapInView("[data-pick=bazi]","document.querySelector('#f-flowYear')?.offsetWidth>0");
        // Fill deterministic birth data only. All method, year, month and reader navigation uses real host touch.
        eval("for(const [k,v] of [['datetime','2024-02-10T12:00'],['flowYear','2024']]){const e=document.querySelector('[data-key='+k+']');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}");
        tapInView("#inputs button[type=submit]","document.querySelector('.bazi-paper.natal thead th:last-child')?.innerText==='时柱'");
        tapInView("[data-bazi-view=flow]","document.querySelector('.bazi-selection')?.innerText.includes('未交首运')");
        tapInView("[data-luck='0']","document.querySelector('.bazi-selection')?.innerText.includes('2032 壬子年')&&document.querySelector('.bazi-selection')?.innerText.includes('丁卯大运')");
        String rows="Array.from(document.querySelectorAll('.bazi-paper.professional tbody tr'))";
        waitFor("(()=>{const rows="+rows+";const values=k=>Array.from(rows.find(r=>r.firstElementChild.innerText===k).querySelectorAll('td')).map(e=>e.innerText);return values('星运').join('')==='沐浴帝旺衰临官衰死'&&values('自坐').join('')==='帝旺病衰长生衰沐浴'&&values('主星')[0]==='偏印';})()");
        tapInView("[data-flow-year='2033']","document.querySelector('.bazi-selection')?.innerText.includes('2033 癸丑年')");
        tapInView("[data-flow-month='11']","document.querySelector('.month-detail')?.innerText.includes('2034-01')");
        tapInView("[data-action=reader]","document.querySelector('dialog[open] #knowledge-scope')?.value==='bazi'");
        eval("const e=document.querySelector('#knowledge-query');e.value='自坐';e.dispatchEvent(new Event('input',{bubbles:true}))");
        waitFor("document.querySelector('.knowledge-entry summary')");
        tapInView(".knowledge-entry summary","document.querySelector('.knowledge-entry[open] .source-list [data-copy-source]')");
        waitFor("!document.querySelector('.knowledge-entry[open] a[target]')");
        tapInView(".knowledge-entry[open] [data-copy-source]","/网址已复制|网址已选中/.test(document.querySelector('#toast')?.innerText)");
        report("clipboard","inspect native touch windows immediately after source copy");
        tap("button[data-action=dismiss]","!document.querySelector('dialog[open]')&&document.querySelector('.bazi-selection')?.innerText.includes('2033')&&document.querySelector('[data-flow-month=\"11\"]').getAttribute('aria-pressed')==='true'");
        tapInView("[data-action=reader]","document.querySelector('dialog[open] #knowledge-scope')?.value==='bazi'");
        report("hardwareBack","glossary back to current six-column chart");
        waitFor("!document.querySelector('dialog[open]')&&document.querySelector('.bazi-selection')?.innerText.includes('2033')&&document.querySelector('[data-flow-month=\"11\"]').getAttribute('aria-pressed')==='true'");
        tap(".phone-dock [data-action=catalog]","document.querySelector('dialog[open] [data-action=knowledge-all]')");
        eval("const f=document.querySelector('#method-search');f.value='八字';f.dispatchEvent(new Event('input',{bubbles:true}))");
        tapInView("[data-action=knowledge-all]","document.querySelector('#knowledge-scope')?.value==='all'");
        tapInView("[data-action=knowledge-back]","document.querySelector('dialog[open] [data-pick=bazi]')");
        tapInView("[data-action=knowledge-all]","document.querySelector('#knowledge-scope')?.value==='all'");
        report("hardwareBack","glossary back to filtered method directory");
        waitFor("document.querySelector('dialog[open] [data-pick=bazi]')&&document.querySelector('#method-search').value==='八字'");
        report("hardwareBack","ordinary directory dismissal");
        waitFor("!document.querySelector('dialog[open]')");
        tapInView("#settings-btn","document.querySelector('dialog[open]')&&document.getElementById('modal-title').innerText.includes('设置')");
        report("hardwareBack","ordinary settings dismissal");
        waitFor("!document.querySelector('dialog[open]')");
        report("hardwareBack","close foreground activity when no dialog is open");
        for(int i=0;i<50 && !activity.isFinishing()&&!activity.isDestroyed();i++)Thread.sleep(100);
        if(!activity.isFinishing()&&!activity.isDestroyed())throw new Exception("unhandled hardware back failed to leave foreground activity");
        report("bazi","2032 壬子/丁卯, all six star- and self-stages, 2033 selected, twelfth month, offline glossary, source copy, original selection and catalog back verified");
    }
    @Override public void onStart(){
        Bundle result=new Bundle();
        try{
            Intent intent=getTargetContext().getPackageManager().getLaunchIntentForPackage("app.guanxiang.studio");
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);Activity a=startActivitySync(intent);
            boolean landscape="landscape".equals(probeOptions.getString("orientation"));
            runOnMainSync(()->a.setRequestedOrientation(landscape?ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE:ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
            Thread.sleep(1000);
            runOnMainSync(()->{
                web=locate(a.getWindow().getDecorView());
                Insets insets=web.getRootWindowInsets().getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
                report("geometry",insets+" webPadding="+web.getPaddingTop()+" width="+web.getWidth());
            });
            waitFor("document.querySelector('#result .result-body')");
            waitFor(landscape?"innerWidth>innerHeight":"innerHeight>innerWidth");
            if("bazi".equals(probeOptions.getString("mode"))){
                baziAndKnowledge(a);result.putString("result","PASS physical Bazi, year and month, offline glossary from two entry points, hardware back and exit");
                finish(Activity.RESULT_OK,result);return;
            }
            tap("#settings-btn","document.querySelector('dialog[open]')&&document.getElementById('modal-title').innerText.includes('设置')");
            tap("button[data-action=dismiss]","!document.querySelector('dialog[open]')");
            tap("#archive-btn","document.querySelector('dialog[open]')&&document.getElementById('modal-title').innerText.includes('档案')");
            tap("button[data-action=dismiss]","!document.querySelector('dialog[open]')");
            tap(".catalog-trigger","document.querySelector('dialog[open] [data-pick=liuyao]')");
            tap("button[data-action=dismiss]","!document.querySelector('dialog[open]')");
            if("true".equals(eval("getComputedStyle(document.querySelector('.phone-dock')).display!=='none'"))){
                tap(".phone-dock [data-action=catalog]","document.querySelector('dialog[open] [data-pick=liuyao]')");
                tap("button[data-action=dismiss]","!document.querySelector('dialog[open]')");
                tap(".phone-dock [data-action=archive]","document.querySelector('dialog[open] [data-action=export-file]')");
                tap("button[data-action=dismiss]","!document.querySelector('dialog[open]')");
            }
            if(!landscape)verifyManualCast();
            result.putString("result","PASS real taps: header, dialogs, navigation"+(landscape?"":", manual cast"));
            finish(Activity.RESULT_OK,result);
        }catch(Exception error){result.putString("error",error.toString());finish(Activity.RESULT_CANCELED,result);}
    }
}
