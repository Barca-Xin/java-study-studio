import java.io.*;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.TimeUnit;

public class VerifyExamples {
    private static final boolean CHECK_BINARY = false;
    private static final boolean CHECK_PICTURE = false;
    private static final boolean CHECK_RECTANGLE = false;
    static boolean inspectPicture(Path png, Path input) throws IOException {
        if (!Files.isRegularFile(png) || Files.size(png)>393216) return false;
        java.awt.image.BufferedImage image = javax.imageio.ImageIO.read(png.toFile());
        if (image==null) return false;
        if (!CHECK_RECTANGLE) return true;
        if (image.getWidth()!=240 || image.getHeight()!=150) return false;
        try (Scanner scanner = new Scanner(input.toFile(), "UTF-8")) {
            int x = scanner.nextInt(), y = scanner.nextInt();
            for (int j=0; j<150; j++) {
                for (int i=0; i<240; i++) {
                    boolean inside = x<=i && i<x+80 && y<=j && j<y+45;
                    int color = inside ? java.awt.Color.ORANGE.getRGB() : java.awt.Color.WHITE.getRGB();
                    if (image.getRGB(i,j)!=color) {
                        System.out.println("像素不匹配 (" + i + ", " + j + ")");
                        return false;
                    }
                }
            }
        }
        return true;
    }
    static String read(Path p) throws IOException {
        if (!Files.isRegularFile(p)) return "<missing>";
        if (Files.size(p)>262144) return "<output exceeds 256 KiB>";
        String s=new String(Files.readAllBytes(p),StandardCharsets.UTF_8).replace("\r\n","\n").replace('\r','\n');
        return s.replaceAll("(?m)[ \\t]+$", "").replaceAll("\\n+\\z","");
    }

    public static void main(String[] args) throws Exception {
        Path cases=Paths.get("cases").toAbsolutePath();
        Path classes=Paths.get("out").toAbsolutePath();
        String java=Paths.get(System.getProperty("java.home"),"bin","java").toString();
        int passed=0,total=0;
        try(DirectoryStream<Path> list=Files.newDirectoryStream(cases,"*.in")) {
            List<Path> inputs=new ArrayList<>();
            for(Path input:list) inputs.add(input);
            Collections.sort(inputs);
            for(Path input:inputs){
                total++;
                String id=input.getFileName().toString().replaceFirst("\\.in$","");
                Path tmp=Files.createTempDirectory("java-example-");
                Path actual=tmp.resolve("actual.txt"), errors=tmp.resolve("errors.txt"), written=tmp.resolve("inventory.txt");
                Process p=new ProcessBuilder(java,"-ea","-Xmx96m","-Dfile.encoding=UTF-8","-Dstdout.encoding=UTF-8",
                    "-Dstderr.encoding=UTF-8","-Duser.language=en","-Duser.country=US","-Dlab.dir="+tmp,"-cp",classes.toString()+File.pathSeparator+Paths.get("lib").toAbsolutePath()+File.separator+"*","Main")
                    .directory(tmp.toFile()).redirectInput(input.toFile()).redirectOutput(actual.toFile()).redirectError(errors.toFile()).start();
                boolean done=p.waitFor(8,TimeUnit.SECONDS);
                if(!done) p.destroyForcibly().waitFor();
                Path saved=cases.resolve(id+".saved");
                String expected=read(cases.resolve(id+".out")), got=read(actual);
                boolean dataOK=!Files.exists(saved)||read(saved).equals(read(written));
                Path binary=tmp.resolve("mydata.bin"),picture=tmp.resolve("preview.png");
                if(CHECK_BINARY&&(!Files.isRegularFile(binary)||Files.size(binary)==0)) {
                    dataOK=false;
                    System.out.println("没有写出 mydata.bin");
                }
                if(CHECK_PICTURE&&!inspectPicture(picture,input)){
                    dataOK=false;
                    System.out.println("请检查实际画布 preview.png");
                }
                boolean ok=done&&p.exitValue()==0&&got.equals(expected)&&dataOK;
                if(ok)passed++;
                System.out.println(id+" "+(ok?"PASS":"FAIL"));
                if(!ok){
                    System.out.println("expected: "+expected+"\nactual: "+got);
                    if(Files.exists(saved)&&!read(saved).equals(read(written)))System.out.println("inventory.txt mismatch");
                    if(!done)System.out.println("time limit");
                    if(Files.size(errors)>0)System.out.println(read(errors));
                }
                Files.deleteIfExists(actual);
                Files.deleteIfExists(errors);
                Files.deleteIfExists(written);
                for(String artifact : new String[]{"mydata.txt","mydata.bin","preview.png"}){
                    Path extra=tmp.resolve(artifact);
                    if(Files.isRegularFile(extra,LinkOption.NOFOLLOW_LINKS))Files.deleteIfExists(extra);
                }
                try{Files.delete(tmp);}catch(DirectoryNotEmptyException e){System.out.println("Other files kept in "+tmp);}
            }
        }
        System.out.println(passed+" / "+total+" passed");
        if(total==0||passed<total)System.exit(1);
    }
}
