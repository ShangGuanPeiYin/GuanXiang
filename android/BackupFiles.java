package app.guanxiang.studio;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;

/** The system picker grants access to exactly the document the user chooses. */
final class BackupFiles {
    static final int REQUEST = 301;
    private static final int LIMIT = 12 * 1024 * 1024;
    private final Activity activity;
    private final WebView web;
    private String token, kind, filename;
    private StringBuilder data;

    BackupFiles(Activity activity,WebView web){this.activity=activity;this.web=web;}
    synchronized boolean begin(String key,String mode,String name) {
        if(token!=null || key==null || !key.matches("[a-z0-9]{1,64}") || !("save".equals(mode)||"open".equals(mode)))return false;
        token=key;kind=mode;filename=name!=null&&name.matches("[a-zA-Z0-9年月日观象盘例_.-]{1,96}")?name:"观象盘例.json";
        data=new StringBuilder();return true;
    }
    synchronized boolean put(String key,String segment){
        if(!key.equals(token)||!"save".equals(kind)||segment==null||segment.length()>24000||data.length()+segment.length()>LIMIT)return false;
        data.append(segment);return true;
    }
    synchronized String take(String key,int start){
        if(!key.equals(token)||!"open".equals(kind)||start<0||start>=data.length())return "";
        int end=Math.min(start+24000,data.length());
        if(end<data.length()&&Character.isHighSurrogate(data.charAt(end-1)))end--;
        return data.substring(start,end);
    }
    synchronized void finish(String key){if(key.equals(token)){token=null;data=null;}}
    void choose(String key){
        activity.runOnUiThread(()->{
            Intent intent;
            synchronized(this){
                if(!key.equals(token))return;
                if("save".equals(kind)){
                    intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").putExtra(Intent.EXTRA_TITLE,filename);
                }else{
                    intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*");
                    intent.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/plain","application/octet-stream"});
                }
            }
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            try{activity.startActivityForResult(intent,REQUEST);}catch(RuntimeException error){complete(key,"error",0);}
        });
    }
    private void complete(String key,String status,int length){
        activity.runOnUiThread(()->{
            if(!activity.isFinishing())web.evaluateJavascript("window.GuanxiangArchive?.fileResult('"+key+"','"+status+"',"+length+")",null);
        });
    }
    void selected(int result,Intent intent) {
        final String key,mode;
        synchronized(this){key=token;mode=kind;}
        if(key==null)return;
        if(result!=Activity.RESULT_OK){complete(key,"cancel",0);return;}
        final Uri uri=intent==null?null:intent.getData();
        if(uri==null || !"content".equals(uri.getScheme())){complete(key,"error",0);return;}
        new Thread(()->{
            try{
                if("save".equals(mode)){
                    byte[] bytes;
                    synchronized(this){if(!key.equals(token))return;bytes=data.toString().getBytes(StandardCharsets.UTF_8);}
                    if(bytes.length>LIMIT){complete(key,"large",0);return;}
                    try(OutputStream output=activity.getContentResolver().openOutputStream(uri,"wt")){
                        if(output==null)throw new IOException();output.write(bytes);
                    }
                    complete(key,"ok",0);
                }else{
                    ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                    try(InputStream input=activity.getContentResolver().openInputStream(uri)){
                        if(input==null)throw new IOException();
                        byte[] buffer=new byte[16384];int n;
                        while((n=input.read(buffer))!=-1){
                            if(bytes.size()+n>LIMIT){complete(key,"large",0);return;}
                            bytes.write(buffer,0,n);
                        }
                    }
                    String content=StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes.toByteArray())).toString();
                    synchronized(this){if(!key.equals(token))return;data.append(content);}
                    complete(key,"ok",content.length());
                }
            }catch(IOException|SecurityException error){complete(key,"error",0);}
        },"guanxiang-backup").start();
    }
}
