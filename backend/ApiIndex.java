import java.lang.reflect.*;
import java.util.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.stream.Collectors;

/** Only indexes public methods on an application-supplied list of JDK types. No user classes. */
final class ApiIndex {
    static Map<String,Object> get() throws IOException {
        Map<String,Object> index=new TreeMap<>();
        try(BufferedReader names=new BufferedReader(new InputStreamReader(ApiIndex.class.getResourceAsStream("/classes.list"),StandardCharsets.UTF_8))){
            for(String name;(name=names.readLine())!=null;){
                if(!name.startsWith("java.")&&!name.startsWith("com.google.gson."))continue;
                try{
                    Class<?> c=Class.forName(name,false,ApiIndex.class.getClassLoader());
                    if(!Modifier.isPublic(c.getModifiers())||c.isAnnotationPresent(Deprecated.class))continue;
                    Map<String,Object> methods=new TreeMap<>();
                    for(Method m:c.getMethods()){
                        if(m.isSynthetic()||m.getDeclaringClass()==Object.class||m.isAnnotationPresent(Deprecated.class))continue;
                        String params=Arrays.stream(m.getParameterTypes()).map(Class::getSimpleName).collect(Collectors.joining(", "));
                        methods.put(m.getName()+"("+params+")",Arrays.asList(m.getName(),params,m.getReturnType().getSimpleName(),Modifier.isStatic(m.getModifiers())?1:0));
                    }
                    for(Field f:c.getFields())if(!f.isAnnotationPresent(Deprecated.class))
                        methods.put(f.getName(),Arrays.asList(f.getName(),"@",f.getType().getSimpleName(),Modifier.isStatic(f.getModifiers())?1:0));
                    index.putIfAbsent(c.getSimpleName(),Arrays.asList(name.substring(0,name.lastIndexOf('.')),methods.values()));
                }catch(ClassNotFoundException | LinkageError | RuntimeException ignored){}
            }
        }
        return index;
    }
}
