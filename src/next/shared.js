import {choose,write,lab,pair,table,topic} from '../guide-model.js'
export {choose as C,write as W,pair as P,table as T}
export const D=(name,...views)=>({name,views})
const indent=(s,n)=>s.split('\n').map(x=>x?' '.repeat(n)+x:'').join('\n')
// A main body, optional members of Main, and optional peer types. Keep students' examples compilable on JDK 8.
export function J(body,members='',peers='',extra=''){
  const hasIn=/\bin\.(?:next|hasNext)/.test(body)&&!/\bScanner\s+in\b/.test(body)
  const scan=hasIn?'Scanner in = new Scanner(System.in);\n':''
  const inside=(members?indent(members.trim(),4)+'\n\n':'')+
    '    public static void main(String[] args)'+(extra.includes('checked')?' throws Exception':extra.includes('throws')?' throws IOException':'')+' {\n'+indent(scan+body.trim(),8)+'\n    }'
  const source='public class Main {\n'+inside+'\n}'+(peers?'\n\n'+peers.trim():'')
  const files=source.split(/^\/\/ file: /m)
  return files.map((s,i)=>{
    let marker=''
    if(i){const split=s.indexOf('\n');marker='// file: '+s.slice(0,split)+'\n';s=s.slice(split+1)}
    const imports=new Set()
    const libs={'java.util':'ArrayDeque Deque Queue PriorityQueue TreeSet Scanner List ArrayList LinkedList Arrays Collections Map Set HashSet TreeSet HashMap LinkedHashMap LinkedHashSet TreeMap Iterator Locale Objects Comparator Collection NoSuchElementException Optional','java.nio.file':'Path Paths Files StandardOpenOption StandardCopyOption NoSuchFileException','java.nio.charset':'StandardCharsets','java.io':'ByteArrayInputStream ByteArrayOutputStream DataInputStream DataOutputStream InputStream OutputStream InputStreamReader OutputStreamWriter BufferedInputStream BufferedOutputStream EOFException IOException BufferedReader BufferedWriter StringReader StringWriter FileNotFoundException PrintWriter UncheckedIOException','java.math':'BigDecimal RoundingMode MathContext','java.util.function':'Function Predicate Consumer Supplier IntPredicate IntUnaryOperator ToIntFunction UnaryOperator BinaryOperator','java.util.stream':'Stream Collectors IntStream LongStream','java.time':'LocalDate LocalDateTime Period Duration YearMonth ZoneId Instant ZonedDateTime DayOfWeek','java.time.format':'DateTimeFormatter DateTimeParseException ResolverStyle','java.time.temporal':'ChronoUnit','java.util.concurrent':'Callable Future ExecutorService Executors TimeUnit CountDownLatch ExecutionException TimeoutException ThreadFactory','java.util.concurrent.atomic':'AtomicInteger AtomicLong','java.util.regex':'Matcher Pattern','java.sql':'Connection DriverManager PreparedStatement Statement ResultSet SQLException SQLIntegrityConstraintViolationException Savepoint Types','java.lang.reflect':'Method InvocationTargetException Field','java.lang.annotation':'Retention RetentionPolicy Target ElementType','java.net':'URI URLDecoder URLEncoder URL HttpURLConnection','com.google.gson':'JsonParser JsonObject JsonElement JsonArray JsonPrimitive JsonNull Gson GsonBuilder Strictness JsonSyntaxException JsonParseException'}
    for(const [pkg,names] of Object.entries(libs))for(const name of names.split(' ')){
      if(new RegExp('(?:^|[^.\\w])'+name+'\\b').test(s))imports.add(pkg+'.'+name)
    }
    if(!i)for(const word of extra.split(' '))if(word&&!['checked','throws'].includes(word))imports.add(word)
    const head=Array.from(imports).sort().map(x=>'import '+x+';').join('\n')
    return marker+(head?head+'\n\n':'')+s.trim()
  }).join('\n\n')
}
// One hand-written template keeps code before/after a change visually comparable.
export function variants(template){
  if(Array.isArray(template))return template
  const variant=b=>template.replace(/⟦([\s\S]*?)¦([\s\S]*?)⟧/g,(_,start,answer)=>b?answer:start)
  return [variant(false),variant(true)]
}
// Inline exercises can be statements, method definitions, a whole class, or one file in a project.
export function L(title,body,template,cases,help,why,frame=null,label='只写 main 里面的语句'){
  const [start,done]=variants(template)
  const item=lab(title,body,start,done,cases,help,why)
  if(frame){item.frame=frame;item.label=label}
  return item
}
export function unit([id,title,short,time,goal],steps,wrap,example,exercise,opts={}){
  const [src,input,output,intro,predict,experiment]=example
  const [brief,format,template,tests,hints,review]=exercise
  const [starter,answer]=variants(template)
  const ch=+id.split('.')[0]
  const points=intro.map(([needle,title,desc])=>{
    const line=src.split('\n').findIndex(x=>x.includes(needle))+1
    if(!line)throw Error(id+' 找不到例程讲解：'+needle)
    return {line,title,desc}
  })
  return {id,title,short,time,goal,ch,points,example:{src,input,output},predict,experiment,brief,format,starter,answer,
    tests,cases:tests.map(([input,out,what,tip,file])=>({input,out,what,tip,file})),hints,review,
    guide:topic(steps,...wrap),...opts}
}
