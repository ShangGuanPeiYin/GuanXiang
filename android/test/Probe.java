package app.guanxiang.test;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import android.view.accessibility.AccessibilityNodeInfo;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.graphics.Rect;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;

/** Runs only in the separate test APK, against the signed application. */
public class Probe extends Instrumentation {
    protected WebView web;
    protected Bundle probeOptions;
    protected WebView locate(View view) {
        if (view instanceof WebView) return (WebView)view;
        if (view instanceof ViewGroup) {
            ViewGroup group=(ViewGroup)view;
            for(int i=0;i<group.getChildCount();i++){WebView found=locate(group.getChildAt(i));if(found!=null)return found;}
        }
        return null;
    }
    protected String eval(String script) throws Exception {
        ArrayBlockingQueue<String> response=new ArrayBlockingQueue<>(1);
        runOnMainSync(()->web.evaluateJavascript(script,value->response.offer(value==null?"null":value)));
        String value=response.poll(20,TimeUnit.SECONDS);
        if(value==null)throw new IllegalStateException("WebView timed out");
        return value;
    }
    private void check(String label,String test) throws Exception {
        String value=eval("(function(){try{return !!("+test+");}catch(e){return String(e);}})()");
        if(!"true".equals(value))throw new IllegalStateException(label+" failed: "+value);
    }
    private void until(String expression) throws Exception {
        for(int i=0;i<65;i++){if("true".equals(eval("!!("+expression+")")))return;Thread.sleep(100);}
        throw new IllegalStateException("Timed out: "+expression+" / "+eval("document.getElementById('toast')?.innerText"));
    }
    private AccessibilityNodeInfo findSystem(AccessibilityNodeInfo node,String needle,boolean byId) {
        if(node==null)return null;
        String value="__editor__".equals(needle)&&"android.widget.EditText".contentEquals(String.valueOf(node.getClassName()))?
            "__editor__":byId?node.getViewIdResourceName():String.valueOf(node.getText());
        if(value!=null&&(byId?value.endsWith(needle):value.startsWith(needle)))return node;
        for(int i=0;i<node.getChildCount();i++){AccessibilityNodeInfo match=findSystem(node.getChild(i),needle,byId);if(match!=null)return match;}
        return null;
    }
    private void documentTap(String needle,boolean byId) throws Exception {
        for(int i=0;i<60;i++){
            AccessibilityNodeInfo root=getUiAutomation().getRootInActiveWindow();
            if(root!=null && String.valueOf(root.getPackageName()).contains("documentsui")){
                AccessibilityNodeInfo node=findSystem(root,needle,byId);
                if(node!=null && node.isEnabled() && node.isVisibleToUser()){
                    Thread.sleep(450);
                    node=findSystem(getUiAutomation().getRootInActiveWindow(),needle,byId);
                    if(node==null||!node.isVisibleToUser())continue;
                    Rect r=new Rect();node.getBoundsInScreen(r);
                    Bundle tap=new Bundle();tap.putString("tap",r.centerX()+","+r.centerY());
                    sendStatus(1,tap);
                    return;
                }
            }
            Thread.sleep(120);
        }
        throw new IllegalStateException("DocumentsUI control missing: "+needle);
    }
    @Override public void onCreate(Bundle options) {super.onCreate(options);probeOptions=options;start();}
    @Override public void onStart() {
        Bundle result=new Bundle();
        try {
            AccessibilityServiceInfo service=getUiAutomation().getServiceInfo();
            service.flags|=AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS;
            getUiAutomation().setServiceInfo(service);
            Intent launch=getTargetContext().getPackageManager().getLaunchIntentForPackage("app.guanxiang.studio");
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            Activity activity=startActivitySync(launch);
            runOnMainSync(()->web=locate(activity.getWindow().getDecorView()));
            boolean ready=false;
            for(int i=0;i<60;i++){
                if("true".equals(eval("document.body?.dataset.page==='cast'||!!document.querySelector('#result .result-body')"))){ready=true;break;}
                Thread.sleep(150);
            }
            if(!ready)throw new IllegalStateException("initial chart missing: "+eval("document.body?.innerText?.slice(0,280)"));
            if("cold".equals(probeOptions.getString("mode"))){
                String last=getTargetContext().getSharedPreferences("device_probe_only",0).getString("latest",null);
                if(last==null)throw new IllegalStateException("new archive marker missing from test setup");
                check("cold restart newest archive","JSON.parse(localStorage.getItem('guanxiang.records.v1')||'[]').some(r=>r.title==='"+last+"')");
                result.putString("result","PASS cold restart of upgraded app retained restored JSON record");finish(Activity.RESULT_OK,result);return;
            }
            if("seed".equals(probeOptions.getString("mode"))){
                int code=getTargetContext().getPackageManager().getPackageInfo("app.guanxiang.studio",0).versionCode;
                if(code<1||code>4)throw new IllegalStateException("expected published baseline version code 1–4");
                if(code>=3){
                    check("baseline input form","document.body.dataset.page==='cast'&&document.querySelector('#inputs')");
                    if(code==4){
                        eval("document.querySelector('#cast-page [data-action=example]').click()");
                        until("document.querySelector('[data-polarity]')");
                        eval("(()=>{for(const [k,v] of [['datetime','2024-02-10T12:00'],['question','归档迁移测试，六爻本卦变卦的不同世应，保留原始占问、占时、规则和同一编号。'.repeat(3)]]){const e=document.querySelector('#f-'+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}})()");
                        eval("document.querySelector('[data-action=spirits]').click();document.querySelector('[data-action=rule-new]').click()");
                        eval("(()=>{for(const [id,v] of [['rule-name','旧盘自定义神煞长名称测试规则'],['rule-source','本机固定测试资料']]){let e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}document.querySelector('[data-action=rule-example]').click();document.querySelector('[data-action=rule-save]').click()})()");
                        until("document.querySelector('#modal-content').innerText.includes('旧盘自定义神煞长名称测试规则')");
                        eval("document.querySelector('[data-action=dismiss]').click()");
                    }
                    eval("document.querySelector('#inputs').requestSubmit()");
                    until("document.body.dataset.page==='chart'&&document.querySelector('#result .result-body')");
                }
                eval("document.getElementById('save-btn').click();document.getElementById('case-name').value='原版升级留存盘';document.getElementById('case-note').value='实测原版保存后的自验备注';document.getElementById('save-form').requestSubmit()");
                check("old archive seed","localStorage.getItem('guanxiang.records.v1').includes('原版升级留存盘')");
                String original=eval("JSON.stringify(JSON.parse(localStorage.getItem('guanxiang.records.v1')).find(r=>r.title==='原版升级留存盘'))");
                getTargetContext().getSharedPreferences("device_probe_only",0).edit().putString("baseline",original).commit();
                runOnMainSync(()->activity.moveTaskToBack(true));
                // Instrumentation.finish terminates the target process; allow Chromium's deferred LevelDB commit.
                Thread.sleep(3500);
                result.putString("result","PASS stored archive in versionCode "+code);finish(Activity.RESULT_OK,result);return;
            }
            if("seedcheck".equals(probeOptions.getString("mode"))||"true".equals(probeOptions.getString("upgrade"))){
                String expected=getTargetContext().getSharedPreferences("device_probe_only",0).getString("baseline",null);
                String actual=eval("JSON.stringify(JSON.parse(localStorage.getItem('guanxiang.records.v1')||'[]').find(r=>r.title==='原版升级留存盘'))");
                if(expected==null||!expected.equals(actual))throw new IllegalStateException("stored original ID, note, time or draft missing or changed");
                if("seedcheck".equals(probeOptions.getString("mode"))){
                    result.putString("result","PASS cold restart of previous APK retained same ID, note, date and draft");finish(Activity.RESULT_OK,result);return;
                }
                if(getTargetContext().getPackageManager().getPackageInfo("app.guanxiang.studio",0).versionCode!=2)throw new IllegalStateException("expected upgraded version code 2");
            }
            check("offline origin","location.origin==='https://appassets.androidplatform.net'");
            check("mobile navigation","getComputedStyle(document.querySelector('.phone-dock')).display!=='none'");
            check("core 64 hexagrams","ShuCore.hexagrams.length===64");
            check("archive button","(document.getElementById('save-btn').click(),document.getElementById('save-form'))");
            String marker="emulator-probe-"+System.currentTimeMillis();
            check("save","(document.getElementById('case-name').value='"+marker+"',document.getElementById('save-form').requestSubmit(),localStorage.getItem('guanxiang.records.v1').includes('"+marker+"'))");
            check("archive restored","(document.getElementById('archive-btn').click(),document.getElementById('modal-content').innerText.includes('"+marker+"'))");
            // Export from the archive, then import that file using the system picker.
            // Use a unique suggested name in the test to avoid selecting another run's backup.
            eval("document.querySelector('[data-action=export-file]').click()");
            AccessibilityNodeInfo nameField=null;
            for(int i=0;i<50&&nameField==null;i++){
                AccessibilityNodeInfo root=getUiAutomation().getRootInActiveWindow();
                if(root!=null && String.valueOf(root.getPackageName()).contains("documentsui"))
                    nameField=findSystem(root,"__editor__",true);
                if(nameField==null)Thread.sleep(120);
            }
            if(nameField==null)throw new IllegalStateException("system export filename missing");
            Bundle rename=new Bundle();rename.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE,marker+".json");
            if(!nameField.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT,rename))throw new IllegalStateException("system filename edit rejected");
            documentTap("/button1",true);
            until("document.getElementById('toast')?.innerText.includes('导出')");
            eval("const r=JSON.parse(localStorage.getItem('guanxiang.records.v1')).find(v=>v.title==='"+marker+"');[...document.querySelectorAll('[data-remove]')].find(e=>e.dataset.remove===r.id).click();document.querySelector('[data-confirm-remove]').click()");
            check("only test record removed","!localStorage.getItem('guanxiang.records.v1').includes('"+marker+"')");
            eval("document.querySelector('[data-action=import-file]').click()");
            documentTap(marker,false);
            until("localStorage.getItem('guanxiang.records.v1')?.includes('"+marker+"')");
            getTargetContext().getSharedPreferences("device_probe_only",0).edit().putString("latest",marker).commit();
            eval("document.getElementById('modal').close();window.__probeBeforeReload=true;location.reload()");
            boolean persisted=false;
            for(int i=0;i<40;i++){
                if("true".equals(eval("!window.__probeBeforeReload&&document.readyState==='complete'&&!!document.querySelector('#result .result-body')&&!!localStorage.getItem('guanxiang.records.v1')?.includes('"+marker+"')"))){persisted=true;break;}
                Thread.sleep(100);
            }
            if(!persisted)throw new IllegalStateException("saved record missing after reload");
            // Published 2024 Annual Flying Stars, Joey Yap's 2024 FSA notes, p. 4 (south at top).
            eval("document.querySelector('.catalog-trigger').click();document.querySelector('[data-pick=xuankong]').click()");
            until("document.querySelector('[data-key=period]')");
            eval("(function(){for(const [k,v] of [['datetime','2024-02-10T12:00'],['period','流年']]){let el=document.querySelector('[data-key='+k+']');el.value=v;el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));}document.querySelector('#inputs').requestSubmit();})()");
            check("2024 Annual Flying Stars: all nine published directions and stars",
              "(function(){const cells=[...document.querySelectorAll('#result .grid-chart .grid-cell')];const expected=[['东南','二黑'],['正南','七赤'],['西南','九紫'],['正东','一白'],['中宫','三碧'],['正西','五黄'],['东北','六白'],['正北','八白'],['西北','四绿']];return cells.length===9&&expected.every((p,i)=>p.every(t=>cells[i].textContent.includes(t)));})()");
            until("String(window.print).includes('GuanxiangAndroid')");
            eval("document.getElementById('settings-btn').click()");
            until("document.querySelector('dialog[open] [data-action=print]')");
            eval("document.querySelector('dialog[open] [data-action=print]').click()");
            boolean preview=false;
            for(int i=0;i<60;i++){
                AccessibilityNodeInfo window=getUiAutomation().getRootInActiveWindow();
                if(window!=null && "com.android.printspooler".contentEquals(String.valueOf(window.getPackageName()))){preview=true;break;}
                Thread.sleep(150);
            }
            if(!preview)throw new IllegalStateException("Android system print preview missing");
            result.putString("result","PASS launch, offline origin, mobile layout, hexagrams, save, system JSON export/import, archive, reload, published 2024 nine-palace chart, system print preview");
            finish(Activity.RESULT_OK,result);
        }catch(Exception ex){result.putString("error",ex.toString());finish(Activity.RESULT_CANCELED,result);}
    }
}
