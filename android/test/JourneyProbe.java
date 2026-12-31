package app.guanxiang.test;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Rect;
import android.view.accessibility.AccessibilityNodeInfo;
import android.content.pm.ActivityInfo;
import android.os.Bundle;
import org.json.JSONObject;

/** Exercises the separate pages and six-column mobile chart using Android touch and BACK events from the host. */
public class JourneyProbe extends TouchProbe {
    protected String page(String name){return "document.body.dataset.page==="+JSONObject.quote(name);}
    protected void back(String expected) throws Exception {
        report("hardwareBack","restore earlier route or dismiss dialog");
        waitFor(expected);
    }
    protected void fill(String selector,String value) throws Exception {
        eval("(()=>{const e=document.querySelector("+JSONObject.quote(selector)+");e.value="+JSONObject.quote(value)+
                ";e.dispatchEvent(new Event('input',{bubbles:true}))})()");
    }
    protected void line(int i,boolean motion,boolean on) throws Exception {
        String sel="[data-"+(motion?"motion":"polarity")+"='"+i+"']";
        String control="document.querySelector("+JSONObject.quote(sel)+")";
        tapInView(sel,motion?control+".getAttribute('aria-pressed')==='"+on+"'":
                control+".getAttribute('aria-label').includes('当前"+(on?"阳":"阴")+"')");
    }
    protected void startSix() throws Exception {
        String add = "true".equals(eval("document.querySelector('.new-page')?.offsetWidth>0"))
            ? ".new-page" : "#cast-page [data-action=new]";
        String previous=eval("location.hash");
        tapInView(add,page("cast")+"&&location.hash!=="+previous+"&&document.querySelectorAll('[data-polarity]').length===6");
        waitFor("!document.querySelector('.ref-matrix,[data-hex=changed]')&&!document.querySelector('#inputs').innerText.includes('变卦')");
    }
    private void header() throws Exception {
        waitFor("Array.from(document.querySelectorAll('.primary-nav a')).map(a=>a.dataset.destination).join(',')==='cast,archive,tools'");
        tapInView("#settings-btn","document.querySelector('dialog[open]')");
        back("!document.querySelector('dialog[open]')");
        tapInView("#inputs [data-action=catalog]","document.querySelector('dialog[open] [data-pick=bazi]')");
        waitFor("document.querySelectorAll('dialog[open] [data-pick]').length===13");
        tap("button[data-action=dismiss]","!document.querySelector('dialog[open]')");
    }
    private void archive() throws Exception {
        String expected=getTargetContext().getSharedPreferences("device_probe_only",0).getString("baseline",null);
        String actual=eval("JSON.stringify(JSON.parse(localStorage.getItem('guanxiang.records.v1')||'[]').find(r=>r.title==='原版升级留存盘'))");
        if("true".equals(probeOptions.getString("upgrade"))&&(expected==null||!expected.equals(actual)))throw new Exception("published baseline record changed on upgrade");
        tapInView("a[data-destination=archive]",page("archive"));
        if(expected!=null){
            tapInView(".archive-options summary","document.querySelector('.archive-options').open");
            waitFor("['export-file','import-file','compare'].every(action=>document.querySelector('.archive-options [data-action='+action+']')?.getBoundingClientRect().height>=40)");
            fill("#record-filter","原版升级留存盘");
            tapInView("[data-action=archive-pending]","document.querySelector('[data-action=archive-pending]').getAttribute('aria-pressed')==='true'");
            eval("document.querySelector('#archive-content .archive-load').scrollIntoView({block:'center',behavior:'instant'})");
            Thread.sleep(450);
            waitFor("(()=>{const e=document.querySelector('#archive-content .archive-load'),r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+.52*r.width,r.top+.27*r.height))})()");
            tap("#archive-content .archive-load",page("chart"));
            waitFor("document.querySelector('#return-chart').innerText.includes('盘例')");
            back(page("archive")+"&&document.querySelector('#record-filter').value==='原版升级留存盘'&&document.querySelector('[data-action=archive-pending]').getAttribute('aria-pressed')==='true'&&document.querySelector('.archive-options').open");
        }
        tapInView("a[data-destination=tools]",page("tools"));
        waitFor("document.querySelectorAll('#tools-content [data-tool]').length===10");
        tapInView("#tools-content [data-tool=hex]","document.querySelectorAll('#hex-results [data-gua]').length===64");
        back("!document.querySelector('dialog[open]')");
        tapInView("a[data-destination=cast]",page("cast"));
    }
    private void cast() throws Exception {
        startSix();
        waitFor("Array.from(document.querySelectorAll('[data-polarity]')).every(e=>e.getAttribute('aria-label').includes('当前阳'))");
        eval("document.querySelector('.b-lines').scrollIntoView({block:'center',behavior:'instant'})");
        Thread.sleep(500);
        waitFor("Array.from(document.querySelectorAll('.b-row button')).every(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+r.width*.52,r.top+r.height*.27))})");
        line(0,false,false);line(1,false,false);line(2,false,false);line(2,false,true);line(2,false,false);
        line(3,true,true);line(4,true,true);line(1,true,true);line(4,false,false);
        waitFor("document.querySelector('[data-motion=\"4\"]').getAttribute('aria-pressed')==='true'");
        String castAddress=eval("location.hash");
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('#result')?.innerText.includes('火地晋')&&document.querySelector('#result')?.innerText.includes('风水涣')");
        waitFor("!document.querySelector('#inputs')&&!document.querySelector('[data-destination]')&&document.querySelectorAll('.ref-matrix tbody tr.mov').length===3");
        String firstChart=eval("location.hash");
        tapInView(".ref-more","document.querySelector('dialog[open] [data-action=print]')");
        back("!document.querySelector('dialog[open]')&&"+page("chart"));
        back(page("cast")+"&&location.hash==="+castAddress);
        waitFor("Array.from(document.querySelectorAll('[data-motion]')).filter(e=>e.getAttribute('aria-pressed')==='true').map(e=>e.dataset.motion).join(',')==='4,3,1'");
        tapInView("[data-polarity='0']","document.querySelector('[data-polarity=\"0\"]').getAttribute('aria-label').includes('当前阳')");
        tapInView("#inputs button[type=submit]",page("chart")+"&&location.hash!=="+firstChart);
        waitFor("!document.querySelector('#result').innerText.includes('火地晋')");
        eval("location.reload()");
        waitFor(page("chart")+"&&document.querySelector('#result .result-body')");
        tapInView("#return-chart",page("cast"));
        report("journey","nine physical gestures, 晋→涣, distinct immutable chart addresses, hardware back, restored line inputs, changed result and document reload");
    }
    protected void nativeSelect(String id,String value) throws Exception {
        String selector=JSONObject.quote("#"+id);
        String script="document.querySelector("+selector+")";
        String encoded=eval("Array.from("+script+".options).find(o=>o.value==="+JSONObject.quote(value)+").text.trim()");
        String option=new org.json.JSONArray("["+encoded+"]").getString(0);
        tapInView("#"+id,"true");
        for(int attempt=0;attempt<40;attempt++){
            AccessibilityNodeInfo window=getUiAutomation().getRootInActiveWindow();
            if(window!=null)for(AccessibilityNodeInfo n:window.findAccessibilityNodeInfosByText(option)){
                if(!option.contentEquals(String.valueOf(n.getText()))||!n.isVisibleToUser()||!n.isEnabled())continue;
                boolean nativeList=false;
                for(AccessibilityNodeInfo parent=n;parent!=null;parent=parent.getParent()){
                    String type=String.valueOf(parent.getClassName());
                    if(type.contains("ListView")||type.endsWith("CheckedTextView")){nativeList=true;break;}
                    if(type.endsWith("WebView"))break;
                }
                if(!nativeList)continue;
                Rect box=new Rect();n.getBoundsInScreen(box);
                report("nativeSelect",id+" → "+option);report("tap",box.centerX()+","+box.centerY());
                waitFor(script+".value==="+JSONObject.quote(value));
                return;
            }
            Thread.sleep(100);
        }
        throw new Exception("native option unavailable: "+id+" / "+option);
    }
    private void printSelection() throws Exception {
        tapInView(".sheet-bar>div [data-action=chart-tools]","document.querySelector('dialog[open] [data-action=print]')");
        tapInView("dialog[open] [data-action=print]","true");
        String expected="com.android.printspooler";
        boolean opened=false;
        for(int i=0;i<60;i++){
            AccessibilityNodeInfo root=getUiAutomation().getRootInActiveWindow();
            if(root!=null&&expected.contentEquals(root.getPackageName())){opened=true;break;}
            Thread.sleep(150);
        }
        if(!opened)throw new Exception("Android system print preview missing");
        report("hardwareBack","close six-column Android preview");
        for(int i=0;i<60;i++){
            AccessibilityNodeInfo root=getUiAutomation().getRootInActiveWindow();
            if(root!=null&&"app.guanxiang.studio".contentEquals(root.getPackageName())){
                waitFor("document.querySelector('#bazi-year').value==='2043'&&document.querySelector('#bazi-month').value==='1'");
                report("printPreview","Android system print preview opened and restored chosen flow year and month");
                return;
            }
            Thread.sleep(150);
        }
        throw new Exception("six-column result not restored after print preview");
    }
    private void boardFits(String label) throws Exception {
        String board="document.querySelector('.bazi-paper.professional')";
        String size=eval("(()=>{const t="+board+",r=t.getBoundingClientRect(),h=Array.from(t.tHead.rows[0].cells).slice(1);return [innerWidth,Math.round(r.left),Math.round(r.right),Math.round(r.width),h.map(c=>c.textContent.trim()),h.map(c=>Math.round(c.getBoundingClientRect().width)),getComputedStyle(t.querySelector('.stem')).fontSize]})()");
        report("sixColumns",label+" "+size);
        waitFor("(()=>{const t="+board+",r=t.getBoundingClientRect();const cells=Array.from(t.tHead.rows[0].cells).slice(1);return cells.length===6&&r.left>=0&&r.right<=innerWidth+1&&t.scrollWidth<=t.clientWidth+1&&t.parentElement.scrollWidth<=t.parentElement.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1&&cells.map(c=>c.textContent.trim()).join('|')==='流年|大运|年柱|月柱|日柱|时柱'&&cells.every(c=>!c.hidden&&c.getBoundingClientRect().width>=30)&&parseFloat(getComputedStyle(t.querySelector('.stem')).fontSize)>=20})()");
        waitFor("Array.from("+board+".querySelectorAll('th,td')).filter(e=>e.getBoundingClientRect().width>0).every(e=>e.scrollWidth<=e.clientWidth+1)");
        waitFor("['#bazi-period','#bazi-year','#bazi-month','[data-action=bazi-details]'].every(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.width>=44&&r.height>=44})");
        waitFor("Array.from("+board+".querySelectorAll('tbody .stem')).map(e=>e.textContent).join('')==='壬丁甲丙甲庚子卯辰寅辰午'");
    }
    private void fourPillars(boolean inspect) throws Exception {
        tapInView("#inputs [data-action=catalog]","document.querySelector('dialog[open] [data-pick=bazi]')");
        tapInView("[data-pick=bazi]",page("cast")+"&&document.querySelector('#f-flowYear')");
        fill("#f-datetime","");
        String form=eval("location.hash");
        tapInView("#inputs button[type=submit]",page("cast")+"&&!document.querySelector('#f-datetime').validity.valid&&location.hash==="+form);
        fill("#f-datetime","2024-02-10T12:00");fill("#f-flowYear","2032");
        tapInView("#inputs button[type=submit]",page("chart")+"&&document.querySelector('.bazi-paper.natal')");
        tapInView("[data-bazi-view=flow]","document.querySelector('.bazi-selection')?.innerText.includes('2032 壬子年')&&document.querySelector('.bazi-selection')?.innerText.includes('丁卯大运')");
        if(inspect){
            boardFits("collapsed");
            tapInView("[data-action=bazi-details]","document.querySelector('[data-action=bazi-details]').getAttribute('aria-expanded')==='true'");
            boardFits("expanded");
            waitFor("['副星','星运','自坐','空亡','纳音','神煞'].every(k=>Array.from(document.querySelector('.bazi-paper.professional').rows).some(r=>r.cells[0].textContent.includes(k)&&r.getBoundingClientRect().height>0))");
            nativeSelect("bazi-period","1");
            nativeSelect("bazi-year","2043");
            nativeSelect("bazi-month","1");
            waitFor("document.querySelector('.bazi-selection').innerText.includes('癸亥')&&document.querySelector('.bazi-selection').innerText.includes('戊辰')&&document.querySelector('.month-detail').innerText.includes('惊蛰')&&document.querySelector('.month-detail').innerText.includes('乙卯')");
            waitFor("Array.from(document.querySelectorAll('.bazi-paper.professional tbody .stem')).map(e=>e.textContent).join('')==='癸戊甲丙甲庚亥辰辰寅辰午'");
            report("selection","2043 癸亥、戊辰大运、惊蛰乙卯，四柱保持甲辰 丙寅 甲辰 庚午");
            if("true".equals(probeOptions.getString("print")))printSelection();
        }
        back(page("cast")+"&&location.hash==="+form+"&&document.querySelector('#f-datetime').value==='2024-02-10T12:00'");
        report("bazi","invalid date remained on form; 2032 壬子年丁卯运; original birth date retained");
    }
    @Override public void onStart(){
        Bundle out=new Bundle();
        try{
            Intent i=getTargetContext().getPackageManager().getLaunchIntentForPackage("app.guanxiang.studio");
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);Activity a=startActivitySync(i);
            boolean landscape="landscape".equals(probeOptions.getString("orientation"));
            runOnMainSync(()->a.setRequestedOrientation(landscape?ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE:ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
            Thread.sleep(600);
            runOnMainSync(()->web=locate(a.getWindow().getDecorView()));
            waitFor(page("cast"));waitFor(landscape?"innerWidth>innerHeight":"innerHeight>innerWidth");
            if(getTargetContext().getPackageManager().getPackageInfo("app.guanxiang.studio",0).versionCode!=8)throw new Exception("expected versionCode 8");
            boolean inspect="pillars".equals(probeOptions.getString("mode"));
            header();
            if(!landscape){
                if(!inspect){archive();cast();}
                if(inspect){
                    boolean large="true".equals(probeOptions.getString("large"));
                    tapInView("#settings-btn","document.querySelector('dialog[open] #s-large')");
                    if(large!="true".equals(eval("document.querySelector('#s-large').checked")))
                        tapInView("label[for=s-large]","document.body.classList.contains('large')==="+large);
                    back("!document.querySelector('dialog[open]')");
                }
                fourPillars(inspect);
            }
            String scope=inspect?"six-column chart, native year/period/month lists, unchanged natal pillars":
                landscape?"horizontal navigation":"vertical navigation, Liuyao, Bazi, archive and tools";
            out.putString("result","PASS Android touch and hardware BACK, "+scope);
            finish(Activity.RESULT_OK,out);
        }catch(Exception error){out.putString("error",error.toString());finish(Activity.RESULT_CANCELED,out);}
    }
}
