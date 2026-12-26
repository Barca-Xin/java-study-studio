import com.sun.jdi.*;
import com.sun.jdi.connect.*;
import com.sun.jdi.event.*;
import com.sun.jdi.request.*;
import javax.tools.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.stream.*;
import static java.nio.charset.StandardCharsets.UTF_8;
import static java.util.concurrent.TimeUnit.MILLISECONDS;

/** Line protocol used only over the desktop host's private stdin/out handles. */
public final class IslandEngine {
    static int major(){return Integer.parseInt(System.getProperty("java.specification.version").replace("1.",""));}
    static final int MAX_OUTPUT = 16384, MAX_STEPS = 160;
    static final JavaCompiler COMPILER = ToolProvider.getSystemJavaCompiler();
    static final ExecutorService WORK = Executors.newCachedThreadPool(r -> {
        Thread t = new Thread(r); t.setDaemon(true); return t;
    });
    static Path root, classes, policy, work;
    static String classPath;
    static Path libs() {
        try {return Paths.get(IslandEngine.class.getProtectionDomain().getCodeSource().getLocation().toURI()).resolve("lib");}
        catch(Exception e){throw new IllegalStateException("缺少课堂库目录",e);}
    }
    static String pathsFor(String src) {
        StringBuilder cp=new StringBuilder(classes.toString());
        if(src.contains("java.sql.")||src.contains("jdbc:hsqldb:")||src.contains("org.hsqldb."))cp.append(File.pathSeparator).append(libs().resolve("hsqldb-2.7.4-jdk8.jar"));
        if(src.contains("com.google.gson"))cp.append(File.pathSeparator).append(libs().resolve("gson-2.13.2.jar"));
        return cp.toString();
    }
    static Map<String,Integer> rowStart=new HashMap<>(),posStart=new HashMap<>();
    static java.util.regex.Pattern part=java.util.regex.Pattern.compile("(?m)^// file: ([A-Za-z][A-Za-z0-9_]{0,49}\\.java)[ \\t]*(?:\\n|$)");
    static java.util.regex.Pattern framePattern=java.util.regex.Pattern.compile("\\(([A-Za-z][A-Za-z0-9_]*\\.java):(\\d+)\\)");
    static Map<Long,Integer> tags=new LinkedHashMap<>();
    static String tag(ObjectReference o) {
        Long id=o.uniqueID();
        if(!tags.containsKey(id)) tags.put(id,tags.size()+1);
        return "#"+tags.get(id);
    }
    static int firstUserLine(String err){
        java.util.regex.Matcher m=framePattern.matcher(err);
        while(m.find()) if(rowStart.containsKey(m.group(1))){
            try{return Integer.parseInt(m.group(2))+rowStart.get(m.group(1));}catch(NumberFormatException ignored){}
        }
        return 0;
    }
    static String previous;
    static List<Object> messages;
    static boolean compiled;
    static volatile Process running;
    static ByteArrayOutputStream transcript;
    static final String JAVA = Paths.get(System.getProperty("java.home"), "bin", "java.exe").toString();
    static final List<String> FLAGS = Arrays.asList("-Dfile.encoding=UTF-8","-Dstdout.encoding=UTF-8",
        "-Dstderr.encoding=UTF-8","-Duser.language=en","-Duser.country=US",
        "-Xmx96m","-Xss768k","-Djava.security.manager");
    static Map<String,Object> map(Object... parts) {
        Map<String,Object> m = new LinkedHashMap<>();
        for(int i=0;i<parts.length;i+=2)m.put((String)parts[i],parts[i+1]);return m;
    }
    static String json(Object x) {
        if(x==null || x instanceof Number || x instanceof Boolean)return String.valueOf(x);
        if(x instanceof Map) return ((Map<?,?>)x).entrySet().stream().map(e->json(e.getKey())+":"+json(e.getValue())).collect(Collectors.joining(",","{","}"));
        if(x instanceof Collection) return ((Collection<?>)x).stream().map(IslandEngine::json).collect(Collectors.joining(",","[","]"));
        String s=x.toString(); StringBuilder b=new StringBuilder().append('"');
        for(int i=0;i<s.length();i++){
            char c=s.charAt(i);
            if(c=='\\'||c=='"')b.append('\\').append(c);
            else if(c<32 || Character.isSurrogate(c) || c=='\u2028' || c=='\u2029')b.append(String.format("\\u%04x",(int)c));
            else b.append(c);
        }
        return b.append('"').toString();
    }
    static String decode(String s) { return new String(Base64.getDecoder().decode(s),UTF_8); }
    static void clear(Path at) {
        if(at==null || !at.toAbsolutePath().normalize().startsWith(root))return;
        try(Stream<Path> paths=Files.walk(at)){
            for(Path p: paths.sorted(Comparator.reverseOrder()).collect(Collectors.toList())){
                try{ Files.deleteIfExists(p); }catch(IOException ignored){}
            }
        }catch(IOException ignored){}
    }
    static void compile(String src)throws IOException {
        if(src.equals(previous))return;
        previous=null; compiled=false; messages=new ArrayList<>();
        clear(classes); classes=Files.createTempDirectory(root,"lesson-");
        List<File> files=new ArrayList<>();
        rowStart.clear();posStart.clear();
        String name="Main.java";
        int start=0,offset=0;
        java.util.regex.Matcher split=part.matcher(src);
        Set<String> used=new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        for(;;){
            boolean more=split.find();
            String text=src.substring(start,more?split.start():src.length());
            if(files.size()>=16||!used.add(name)||name.toUpperCase(Locale.ROOT).matches("(?:CON|PRN|AUX|NUL|COM[0-9]|LPT[0-9])\\.JAVA"))
                throw new IOException("文件名重复、为保留名或超过 16 个文件："+name);
            files.add(Files.write(classes.resolve(name),text.getBytes(UTF_8)).toFile());
            rowStart.put(name,offset);posStart.put(name,start);
            if(!more)break;
            name=split.group(1);start=split.end();
            offset=(int)src.substring(0,start).chars().filter(c->c==10).count();
        }
        classPath=pathsFor(src);
        DiagnosticCollector<JavaFileObject> dc=new DiagnosticCollector<>();
        try(StandardJavaFileManager fm=COMPILER.getStandardFileManager(dc,Locale.ENGLISH,UTF_8)){
            List<String> opt=Arrays.asList("-encoding","UTF-8","-g","-proc:none","-Xlint:unchecked","-Xlint:deprecation",
                    "-classpath",classPath,"-d",classes.toString(),"-Xmaxerrs","8","-Xmaxwarns","6");
            compiled=COMPILER.getTask(new StringWriter(),fm,dc,opt,null,fm.getJavaFileObjectsFromFiles(files)).call();
        }
        for(Diagnostic<? extends JavaFileObject> d:dc.getDiagnostics()){
            String message=d.getMessage(Locale.ENGLISH).replace(classes.toString(),"");
            String filename=d.getSource()==null?"Main.java":new File(d.getSource().getName()).getName();
            int chars=posStart.getOrDefault(filename,0);
            messages.add(map("file",filename,"localLine",d.getLineNumber(),"line",d.getLineNumber()+rowStart.getOrDefault(filename,0),"col",d.getColumnNumber(),"start",d.getStartPosition()<0?-1:d.getStartPosition()+chars,"end",d.getEndPosition()<0?-1:d.getEndPosition()+chars,
                    "kind",d.getKind().toString(),"code",d.getCode(),"msg",shorten(message,1200)));
        }
        previous=src;
    }
    static List<String> options(){
        List<String> opts=new ArrayList<>(FLAGS);
        if(!System.getProperty("java.vm.name","").toLowerCase().contains("j9")){
            opts.addAll(Arrays.asList("-XX:+IgnoreUnrecognizedVMOptions","-XX:MaxMetaspaceSize=64m","-XX:ActiveProcessorCount=2","-XX:TieredStopAtLevel=1","-XX:+UseSerialGC","-XX:+DisableAttachMechanism"));
        }
        if(major()<=23)opts.add("-Djava.security.policy=="+policy.toUri().toASCIIString());else opts.remove("-Djava.security.manager");
        opts.add("-ea");
        opts.add("-Dlab.dir="+work.toAbsolutePath());
        opts.add("-classpath");opts.add(classPath);return opts;
    }
    static Process plain()throws IOException {
        List<String> cmd=new ArrayList<>(); cmd.add(JAVA); cmd.addAll(options());cmd.add("Main");
        ProcessBuilder pb=new ProcessBuilder(cmd).directory(work.toFile());
        Map<String,String> env=pb.environment(); env.keySet().removeIf(k->!Arrays.asList("SYSTEMROOT","WINDIR","TEMP","TMP").contains(k.toUpperCase(Locale.ROOT)));
        return pb.start();
    }
    static VirtualMachine debug()throws Exception {
        LaunchingConnector lc=Bootstrap.virtualMachineManager().defaultConnector();
        Map<String,Connector.Argument> args=lc.defaultArguments();
        String opts=options().stream().map(o->o.contains(" ")?("\""+o+"\""):o).collect(Collectors.joining(" "));
        args.get("options").setValue(opts);
        args.get("main").setValue("Main");
        args.get("suspend").setValue("true");
        VirtualMachine vm=lc.launch(args);running=vm.process();
        ClassPrepareRequest cp=vm.eventRequestManager().createClassPrepareRequest();
        cp.addClassExclusionFilter("java.*");cp.addClassExclusionFilter("sun.*");
        cp.addClassExclusionFilter("org.hsqldb.*");cp.addClassExclusionFilter("com.google.gson.*");
        cp.addClassExclusionFilter("jdk.*");cp.addClassExclusionFilter("com.sun.*");
        cp.setSuspendPolicy(EventRequest.SUSPEND_ALL); cp.enable();
        return vm;
    }
    static String shorten(String s,int n){return s.length()<=n?s:s.substring(0,n)+"…";}
    static String entryValue(ObjectReference e,boolean keyOnly){
        String key=val(e.getValue(e.referenceType().fieldByName("key")),1);
        return keyOnly?key:key+"="+val(e.getValue(e.referenceType().fieldByName("value")),1);
    }
    static String val(Value v,int depth){
        if(v==null)return "null";
        try{
            if(v instanceof StringReference) return "\""+shorten(((StringReference)v).value(),96).replace("\n","\\n")+"\"";
            if(v instanceof CharValue) return "'"+((CharValue)v).value()+"'";
            if(v instanceof PrimitiveValue)return v.toString();
            if(v instanceof ArrayReference && depth<2){
                ArrayReference a=(ArrayReference)v;
                int size=a.length(),limit=Math.min(size,depth==0?14:5);
                String items=a.getValues(0,limit).stream().map(it->val(it,depth+1)).collect(Collectors.joining(", "));
                return tag(a)+" ["+items+(size>limit?", … ("+size+")":"")+"]";
            }
            if(v instanceof ObjectReference){
                ObjectReference o=(ObjectReference)v;
                String type=o.referenceType().name();String name=type.substring(type.lastIndexOf('.')+1);
                if(Arrays.asList("Integer","Long","Double","Boolean","Float","Short","Byte").contains(name) && type.startsWith("java.lang."))
                    return val(o.getValue(o.referenceType().fieldByName("value")),depth+1);
                if(type.equals("java.time.LocalDate")){
                    int y=((PrimitiveValue)o.getValue(o.referenceType().fieldByName("year"))).intValue();
                    int m=((PrimitiveValue)o.getValue(o.referenceType().fieldByName("month"))).intValue();
                    int d=((PrimitiveValue)o.getValue(o.referenceType().fieldByName("day"))).intValue();
                    return java.time.LocalDate.of(y,m,d).toString();
                }
                if(type.equals("java.math.BigDecimal")){
                    long digits=((LongValue)o.getValue(o.referenceType().fieldByName("intCompact"))).value();
                    int scale=((IntegerValue)o.getValue(o.referenceType().fieldByName("scale"))).value();
                    if(digits!=Long.MIN_VALUE&&scale>-45&&scale<45)return java.math.BigDecimal.valueOf(digits,scale).toPlainString();
                    return "BigDecimal "+tag(o)+" · scale "+scale;
                }
                if(type.equals("java.util.concurrent.atomic.AtomicInteger")||type.equals("java.util.concurrent.atomic.AtomicLong"))
                    return name+" "+tag(o)+" = "+o.getValue(o.referenceType().fieldByName("value"));
                if(type.startsWith("sun.nio.fs.")&&type.endsWith("Path")){
                    Field f=o.referenceType().fieldByName("path");
                    if(f!=null && o.getValue(f) instanceof StringReference){
                        String full=((StringReference)o.getValue(f)).value();
                        return "Path "+tag(o)+" · "+shorten(Paths.get(full).getFileName().toString(),96);
                    }
                    return "Path "+tag(o);
                }
                if(type.startsWith("sun.")||type.startsWith("jdk.")||type.startsWith("com.sun."))return name+" "+tag(o);
                if(type.indexOf('.')<0 && o.referenceType() instanceof ClassType && ((ClassType)o.referenceType()).isEnum()){
                    for(Field field:o.referenceType().allFields())if(field.name().equals("name")&&field.declaringType().name().equals("java.lang.Enum")){
                        Value label=o.getValue(field);
                        if(label instanceof StringReference)return name+"."+((StringReference)label).value();
                    }
                }
                if(depth==0 && type.equals("java.util.ArrayList")){
                    IntegerValue size=(IntegerValue)o.getValue(o.referenceType().fieldByName("size"));
                    ArrayReference arr=(ArrayReference)o.getValue(o.referenceType().fieldByName("elementData"));
                    return tag(o)+" ["+arr.getValues(0,Math.min(size.value(),14)).stream().map(it->val(it,1)).collect(Collectors.joining(", "))+(size.value()>14?", …":"")+"]";
                }
                if(depth==0 && (type.equals("java.util.LinkedHashMap")||type.equals("java.util.HashMap")||type.equals("java.util.HashSet")||type.equals("java.util.LinkedHashSet"))){
                    boolean set=type.endsWith("Set");
                    ObjectReference map=set?(ObjectReference)o.getValue(o.referenceType().fieldByName("map")):o;
                    int size=((IntegerValue)map.getValue(map.referenceType().fieldByName("size"))).intValue();
                    List<String> shown=new ArrayList<>();
                    if(map.referenceType().name().equals("java.util.LinkedHashMap")){
                        ObjectReference entry=(ObjectReference)map.getValue(map.referenceType().fieldByName("head"));
                        while(entry!=null&&shown.size()<8){
                            shown.add(entryValue(entry,set));
                            entry=(ObjectReference)entry.getValue(entry.referenceType().fieldByName("after"));
                        }
                    }else{
                        ArrayReference bins=(ArrayReference)map.getValue(map.referenceType().fieldByName("table"));
                        if(bins!=null)for(Value it:bins.getValues(0,Math.min(bins.length(),64))){
                            ObjectReference entry=(ObjectReference)it;
                            while(entry!=null&&shown.size()<8){
                                shown.add(entryValue(entry,set));
                                entry=(ObjectReference)entry.getValue(entry.referenceType().fieldByName("next"));
                            }
                        }
                    }
                    if(shown.size()<size)shown.add("… "+size+" 项");
                    return tag(o)+" {"+String.join(", ",shown)+"}";
                }
                if(depth==0 && type.equals("java.lang.StringBuilder")){
                    int count=((IntegerValue)o.getValue(o.referenceType().fieldByName("count"))).value();
                    return "StringBuilder "+tag(o)+" · 长度 "+count;
                }
                if(depth==0 && !type.startsWith("java.")){
                    String fields=o.referenceType().allFields().stream().filter(f->!f.isStatic()&&!f.isSynthetic()).limit(6)
                         .map(f->f.name()+"="+val(o.getValue(f),1)).collect(Collectors.joining(", "));
                    return name+" "+tag(o)+" {"+fields+"}";
                }
                return name+" "+tag(o);
            }
        }catch(Exception ignored){return v instanceof ObjectReference?((ObjectReference)v).referenceType().name()+" "+tag((ObjectReference)v):"…";}
        return shorten(v.toString(),80);
    }
    static void snapshot(BreakpointEvent event,List<Object> steps) {
        try{
            ThreadReference thread=event.thread(); StackFrame f=thread.frame(0);
            Map<String,Object> vars=new LinkedHashMap<>();
            if(f.thisObject()!=null)vars.put("this",shorten(val(f.thisObject(),0),260));
            List<LocalVariable> locals=f.visibleVariables();
            Map<LocalVariable,Value> values=f.getValues(locals);
            for(LocalVariable x:locals) {
                if(x.name().equals("args")&&x.typeName().equals("java.lang.String[]")&&f.location().method().name().equals("main"))continue;
                if(vars.size()<14) vars.put(x.name(),shorten(val(values.get(x),0),300));
            }
            for(Field field:f.location().declaringType().fields()){
                if(field.isStatic()&&!field.isSynthetic()&&vars.size()<14 && !vars.containsKey(field.name()))
                    vars.put(field.name(),shorten(val(f.location().declaringType().getValue(field),0),200));
            }
            List<String> stack=thread.frames(0,Math.min(6,thread.frameCount())).stream().map(StackFrame::location)
                .filter(l->{try{return rowStart.containsKey(l.sourceName());}catch(AbsentInformationException e){return false;}}).map(l->l.declaringType().name()+"."+(l.method().name().equals("<init>")?"构造":l.method().name())+"()").collect(Collectors.toList());
            String file=event.location().sourceName();
            int local=event.location().lineNumber();
            Map<String,Object> item=map("thread",thread.name(),"file",file,"localLine",local,"line",local+rowStart.getOrDefault(file,0),"stack",stack,"vars",vars,"out",shorten(transcript.toString("UTF-8").replace("\r\n","\n"),500));
            if(steps.isEmpty()||!steps.get(steps.size()-1).equals(item))steps.add(item);
        }catch(Exception ignored){}
    }
    static boolean trace(VirtualMachine vm,List<Object> steps,long until) throws Exception {
        boolean cut=false;
        try{
            while(System.nanoTime()<until){
                EventSet set=vm.eventQueue().remove(150);
                if(set==null)continue;
                for(Event ev:set){
                    if(ev instanceof VMDisconnectEvent)return cut;
                    if(ev instanceof VMDeathEvent){set.resume();try { vm.dispose(); }catch(Exception ignored){}return cut;}
                    if(ev instanceof ClassPrepareEvent && !cut){
                        ClassPrepareEvent prepare=(ClassPrepareEvent)ev;
                        ReferenceType ref=prepare.referenceType();
                        try{
                            if(!rowStart.containsKey(ref.sourceName()))continue;
                            for(Location line:ref.allLineLocations()){
                                BreakpointRequest br=vm.eventRequestManager().createBreakpointRequest(line);
                                br.setSuspendPolicy(EventRequest.SUSPEND_EVENT_THREAD);br.enable();
                            }
                        }catch(AbsentInformationException ignored){}
                    }
                    if(ev instanceof BreakpointEvent && !cut){
                        BreakpointEvent bp=(BreakpointEvent)ev;
                        snapshot(bp,steps);
                        if(steps.size()>=MAX_STEPS){
                            cut=true;vm.eventRequestManager().deleteAllBreakpoints();
                        }
                    }
                }
                set.resume();
            }
        }catch(VMDisconnectedException ignored){}
        return cut;
    }
    static String drain(InputStream s,Process p,AtomicBoolean limited,ByteArrayOutputStream b) throws IOException {
        byte[] buf=new byte[4096];
        try(InputStream stream=s){
            for(int n;(n=stream.read(buf))!=-1;){
                int room=MAX_OUTPUT-b.size();
                b.write(buf,0,Math.min(n,room));
                if(n>room){limited.set(true);p.destroyForcibly();break;}
            }
        }catch(IOException ex){if(p.isAlive()&&!limited.get())throw ex;}
        return b.toString("UTF-8").replace("\r\n","\n");
    }
    // Only the named lesson artefacts, in the current exercise directory, are visible to the UI.
    static byte[] readLessonFile(Path file,int max)throws IOException {
        if(!Files.isRegularFile(file,LinkOption.NOFOLLOW_LINKS)||Files.size(file)>max)return null;
        try(InputStream stream=Files.newInputStream(file,StandardOpenOption.READ,LinkOption.NOFOLLOW_LINKS);
            ByteArrayOutputStream copy=new ByteArrayOutputStream()){
            byte[] buf=new byte[4096];
            for(int n;(n=stream.read(buf))!=-1;){
                if(n+copy.size()>max)return null;
                copy.write(buf,0,n);
            }
            return copy.toByteArray();
        }
    }
    static void lessonOutput(Map<String,Object> result){
        try{
            byte[] text=readLessonFile(work.resolve("mydata.txt"),24000);
            if(text!=null)result.put("lessonText",new String(text,UTF_8).replace("\r\n","\n"));
            Path file=work.resolve("mydata.bin");
            if(Files.isRegularFile(file,LinkOption.NOFOLLOW_LINKS))result.put("binaryBytes",Files.size(file));
            byte[] png=readLessonFile(work.resolve("preview.png"),384*1024);
            if(png!=null&&png.length>=33){
                java.nio.ByteBuffer header=java.nio.ByteBuffer.wrap(png);
                if(header.getLong()!=0x89504E470D0A1A0AL||header.getInt()!=13||header.getInt()!=0x49484452)return;
                int w=header.getInt(),h=header.getInt();
                if(w>=1&&h>=1&&w<=1600&&h<=1200){
                    result.put("preview",Base64.getEncoder().encodeToString(png));
                    result.put("imageWidth",w);result.put("imageHeight",h);
                }
            }
        }catch(IOException|SecurityException e){
            result.put("previewError","课堂文件无法读取，请检查是否已经关闭输出流。");
        }
    }
    static Map<String,Object> run(String input,boolean tracing,String seed)throws Exception {
        tags.clear();work=Files.createTempDirectory(root,"data-");
        try{
            String base=work.toAbsolutePath().toString().replace("\\","/").replace("\"","\\\"");
            policy=Files.write(root.resolve("lesson.policy"),("grant { permission java.lang.RuntimePermission \"modifyThread\"; permission java.io.FilePermission \""+base+"/-\", \"read,write,delete\"; permission java.util.PropertyPermission \"lab.dir\", \"read\"; permission java.util.PropertyPermission \"java.version\", \"read\"; permission java.util.PropertyPermission \"file.encoding\", \"read\"; permission java.util.PropertyPermission \"file.separator\", \"read\"; permission java.util.PropertyPermission \"path.separator\", \"read\"; permission java.util.PropertyPermission \"java.specification.version\", \"read\"; permission java.util.PropertyPermission \"hsqldb.*\", \"read\"; permission java.util.PropertyPermission \"line.separator\", \"read\"; };").getBytes(UTF_8));
            Path stored=work.resolve("inventory.txt");
            if(seed!=null)Files.write(stored,seed.getBytes(UTF_8));
            Map<String,Object> result=execute(input,tracing);
            result.put("errorLine",firstUserLine((String)result.get("err")));
            if(Files.isRegularFile(stored,LinkOption.NOFOLLOW_LINKS)&&Files.size(stored)<=24000){
                String saved=new String(Files.readAllBytes(stored),UTF_8).replace("\r\n","\n");
                result.put("file",saved);
            }
            lessonOutput(result);
            return result;
        }finally{clear(work);}
    }
    static Map<String,Object> execute(String input,boolean tracing)throws Exception {
        AtomicBoolean limited=new AtomicBoolean();
        List<Object> steps=new ArrayList<>();
        long start=System.nanoTime();
        VirtualMachine vm=tracing?debug():null;
        Process p=running=tracing?vm.process():plain();
        try{
            transcript=new ByteArrayOutputStream();
            Future<String> out=WORK.submit(()->drain(p.getInputStream(),p,limited,transcript));
            Future<String> err=WORK.submit(()->drain(p.getErrorStream(),p,limited,new ByteArrayOutputStream()));
            WORK.submit(()->{
                try(OutputStream in=p.getOutputStream()){
                    in.write((input+(input.endsWith("\n")||input.isEmpty()?"":"\n")).getBytes(UTF_8));
                }catch(IOException ignored){}
            });
            long until=System.nanoTime()+(tracing?7_000_000_000L:3_500_000_000L);
            boolean cut=tracing && trace(vm,steps,until);
            boolean timed=!p.waitFor(Math.max(5,(until-System.nanoTime())/1000000L),MILLISECONDS);
            if(timed){p.destroyForcibly();p.waitFor(1500,MILLISECONDS);}
            String stdout=out.get(2,TimeUnit.SECONDS),stderr=err.get(2,TimeUnit.SECONDS)
                .replace("WARNING: A command line option has enabled the Security Manager\n","")
                .replace("WARNING: The Security Manager is deprecated and will be removed in a future release\n","");
            return map("out",stdout,"err",stderr,"exit",p.exitValue(),"timed",timed,"limit",limited.get(),
                "ms",(System.nanoTime()-start)/1000000,"steps",steps,"cut",cut);
        }finally{ if(p.isAlive())p.destroyForcibly();running=null; }
    }
    static Object request(int id,String[] parts)throws Exception{
        String cmd=parts[1]; if(cmd.equals("api"))return map("id",id,"types",ApiIndex.get());
        if(cmd.equals("ping")){
            if(COMPILER!=null)compile("public class Main { public static void main(String[] args) {} }");
            return map("id",id,"version",System.getProperty("java.version"),"major",major(),"vendor",System.getProperty("java.vendor"),"ready",COMPILER!=null&&compiled);
        }
        if(!Arrays.asList("check","run","trace","test","persist").contains(cmd)||parts.length>11)throw new Exception("操作无效");
        String src=decode(parts[2]);
        if(src.length()>64000)throw new Exception("程序太长，请将本次练习控制在 64,000 个字符以内。");
        compile(src);
        List<Object> runs=new ArrayList<>();
        if(compiled&&!cmd.equals("check")){
            boolean persist=cmd.equals("persist");
            for(int i=3;i<(persist?4:Math.max(4,parts.length));i++){
                String in=i<parts.length?decode(parts[i]):"";
                if(in.length()>24000)throw new Exception("输入过长，请控制在 24,000 个字符以内。");
                Map<String,Object> r=run(in,persist||cmd.equals("trace") || (cmd.equals("test") && i==3),persist&&parts.length>4?decode(parts[4]):null);runs.add(r);
                if((boolean)r.get("timed")||(boolean)r.get("limit") || (!r.get("exit").equals(0) && ((String)r.get("err")).contains("Error: Main method not found")))break;
            }
        }
        return map("id",id,"ok",compiled,"diagnostics",messages,"runs",runs);
    }
    public static void main(String[] args)throws Exception {
        Locale.setDefault(Locale.US); root=Files.createTempDirectory("java-study-studio-").toAbsolutePath();
        Runtime.getRuntime().addShutdownHook(new Thread(()->{
            Process p=running;if(p!=null && p.isAlive())p.destroyForcibly();
            clear(root);
        }));
        BufferedReader input=new BufferedReader(new InputStreamReader(System.in,UTF_8));
        PrintWriter output=new PrintWriter(new OutputStreamWriter(System.out,UTF_8),true);
        for(String line;(line=input.readLine())!=null;){
            int id=-1;
            try{
                String[] parts=line.split("\t",-1);
                id=Integer.parseInt(parts[0]);output.println(json(request(id,parts)));
            }catch(Throwable t){
                String detail=t.getClass().getSimpleName()+": "+String.valueOf(t.getMessage());
                output.println(json(map("id",id,"error",shorten(detail,400))));
                if(t instanceof VirtualMachineError)break;
            }
        }
    }
}
