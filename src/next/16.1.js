import {U,C,W,R,B,L,P,T,D,J} from './academy.js'

export default U(
['16.1','请求地址里哪些字符属于数据','URI、路径与查询参数',62,'能分解地址中的路径和原始查询串，按约定解析多个参数、中文、空格、加号与重复参数名，区分编码和解码的时机。'],
[
 ['URI','用于标识资源的一段结构化文本。本章关注层次式 HTTP 地址中的协议、主机、路径和查询部分。构造 URI 对象本身不发起网络连接。','URI u = URI.create("https://example.org/books?id=7");\nString path = u.getPath();'],
 ['百分号编码','用百分号和两个十六进制数字表示一个字节。一个 UTF-8 汉字往往需要多个这样的编码单元。先分清结构边界，再按正确规则解码数据。','%26 表示 &，%3D 表示 =，%2B 表示 +。'],
 ['表单编码','本文约定查询参数使用 application/x-www-form-urlencoded 风格。空格可写成加号，真正的加号需写成 %2B。不能把这种规则不加区分地用于整个 URI。','URLEncoder.encode("A+B C", "UTF-8") 得到 A%2BB+C。']
],
[
C('从一条找书请求读出四个部分',
'图书查询工具准备向一个地址询问 Java 书籍。先看这串文字 ~https://example.org/books?topic=java&page=2~。最前面的 https 说明访问使用的协议方案，example.org 是主机，/books 指向图书资源，问号后面是附加的查询条件。|写一个 URI 对象相当于先把门牌信息分开阅读。它不会自动联系主机，也不会验证对方是否真的有图书。还需要另外的 HTTP 客户端才会把请求送出去。这样我们就能在不接入网络的课堂内先核对全部地址处理逻辑。|下面最后面还有 ~#chapter~，叫片段标识。它常由浏览器或客户端用于定位同一资源内的位置，在普通 HTTP 请求中不会作为请求目标的一部分发给服务器。',
T(['文本','常用名称','这次表示'],['https','scheme','协议方案'],['example.org','host','主机'],['/books','path','图书资源'],['topic=java&page=2','query','查询参数'],['chapter','fragment','客户端位置']),
'只把搜索页从第 2 页改成第 3 页，应该改变哪里？','查询参数 page 的值','资源位置仍为 /books，本次换的是查询条件。','把路径改成主机名','这会改变地址结构，无法表达原来的资源位置。','只改 # 后面的片段','片段主要用于客户端内部定位，这个参数不会因此变成第 3 页。','把问题分成“向谁请求”“哪个资源”“用什么条件”三个层次。'),
R('用 URI 分解地址，保留原始编码',
'Java 的 URI 提供 ~getRawQuery()~ 和 ~getQuery()~。前一个保留原始百分号编码，后一个返回解码以后的查询部分。如果参数内部本身包含字符 &，提前将 %26 还原成 &，就容易把一个完整的数据值错误拆为两个字段。|比如用户要找 A&B 这个名称，查询中写成 q=A%26B。后面还要附一项 page=2。只有两个字段中间那个真正写在原始地址里的 & 是分隔符。先保留原始查询部分，就能先看清结构，再对每个字段处理编码。|下面地址中还出现了 #top，最后一行单独取得它。请核对 getPath 和 getRawQuery 是否包含问号或 # 本身。',
`URI u = URI.create("https://example.org/books?q=A%26B&page=2#top");
System.out.println(u.getHost());
System.out.println(u.getPath());
System.out.println(u.getRawQuery());
System.out.println(u.getQuery());
System.out.println(u.getFragment());`,
'example.org\n/books\nq=A%26B&page=2\nq=A&B&page=2\ntop','getRawQuery 保留了 %26，而 getQuery 中已经出现两个外观相同的 &。路径和片段各自单独返回，分界符不包含在对应结果里。','第一行只有主机名，不含协议。第三行和第四行仅在 %26 如何显示上不同。','一段一段遮住，只把需要的部分留下。问号和井号是边界，两个方法都没有把边界本身放进字段。'),
B('只根据路径选择查询入口',
'输入一条语法正确的相对 URI，路径是明确的普通 ASCII 路径，可能附加查询与片段。路径恰好为 /books 时第一行输出 BOOKS，其他路径输出 OTHER。第二行输出原始查询串，不包括问号。没有查询串时输出 NONE。输入不含裸问号结尾。|模板中直接把整条原文与 /books 比较，附带参数后就会漏掉本应进入的路径。请用 URI 的访问方法分离这两件事，原始参数在下一题再处理。',
`String text = in.nextLine();
URI u = URI.create(text);
System.out.println("/books".equals(⟦text¦u.getPath()⟧) ? "BOOKS" : "OTHER");
String query = u.⟦getQuery¦getRawQuery⟧();
System.out.println(query == null ? "NONE" : query);`,
[['/books?q=A%26B','BOOKS\nq=A%26B'],['/books','BOOKS\nNONE'],['/bookshop?q=Z','OTHER\nq=Z'],['/books?p=2#more','BOOKS\np=2']],
'路由判断先取 getPath。保留编码时用 getRawQuery，在结果为 null 时给出 NONE。','有无查询串不影响这里的资源路线。原始数据中的 %26 此时还没有被改成分隔符。'),
W('从中文字节到百分号序列',
'第 14 章把文字按 UTF-8 转成字节。地址里要保留某个特殊字节时，可以写一个百分号，再用两个十六进制数字表示这个字节。十六进制用 0 到 9 和 A 到 F 表示 16 个可选数位。例如英文加号的字节值为 43，除以 16 得 2 余 11，11 写作 B，因此表示为 ~%2B~。|这里约定参数按照表单风格编码。普通空格写为 +，原本的加号则要写成 %2B。中文“茶”在 UTF-8 中由三个字节 E8、8C、B6 表示，于是用三个百分号序列保留它。|请按照这条约定解开下方的参数值。它同时出现了真正的加法符号和一个空格。保留英文大小写，不要再把已经解出的加号重复解释成第二个空格。',
T(['原始片段','本次按表单规则解码'],['A','A'],['%2B','+'],['B','B'],['+','空格'],['%E8%8C%B6','茶']),
'参数值 A%2BB+%E8%8C%B6 解码后是什么？','A+B 茶','%2B 解出普通加号，原本单独写下的 + 表示一个空格，最后三个字节组成茶。','两个加号的来源不同。A 与 B 中间保留加号，B 与茶之间只有一个普通空格。','先用下划线代替原文单独出现的 +，再解开 %2B，最后把下划线换回空格。'),
R('把编码器只用在参数值上',
'~URLEncoder~ 与 ~URLDecoder~ 处理的是表单风格编码。为了兼容 Java 8，示例把字符集名称明确写作 "UTF-8"。接口声明可能抛出不支持编码的受检异常，本练习采用带 throws 的入口。|先准备搜索值，再只对值做编码，最后将它接到固定的 /search?q= 后。若把整条地址都交给 URLEncoder，路径里的斜杠、问号和等号也可能被当成值的一部分改写，破坏程序想要的层次结构。|下面特意在文字中放入一个空格、一个加号和一个 &。先逐个核对编码后的形式，再做一次反向解码。最后的 equals 相当于验证一次原样往返。示例全程只处理文本。',
J(`String value = "A+B & C";
String encoded = URLEncoder.encode(value, "UTF-8");
String path = "/search?q=" + encoded;
System.out.println(path);
System.out.println(URLDecoder.decode(encoded, "UTF-8").equals(value));`,'','','checked'),
'/search?q=A%2BB+%26+C\ntrue','保留结构中的 /、? 和 =，只有 q 的值需要编码。原来的加号变成 %2B，两个空格各自变成 +，数据中的 & 写成 %26。','B 后面有一个空格，& 后面还有一个。编码以后两处空格都成了 +。','将已知的 /search?q= 单独写好，接下来的字符才逐个参与编码。'),
B('生成带两个参数的查书地址',
'输入第一行关键词，第二行为 1 到 99 的页码。生成 ~/books?q=关键词&page=页码~，结果最前面没有空格，关键词需要采用 UTF-8 的表单风格编码。关键词可能有普通空格、中文、& 或真正的加号。|请先把输入中的完整一行取到字符串，不要用 next 截掉内部空格。路径、问号、参数名和两个参数之间的 & 已经由程序固定。只替换中间的数据值。',
`String keyword = in.nextLine();
int page = in.nextInt();
String value = ⟦keyword¦URLEncoder.encode(keyword, "UTF-8")⟧;
System.out.println("/books?q=" + value + "&page=" + page);`,
[['Java 入门\n2','/books?q=Java+%E5%85%A5%E9%97%A8&page=2'],['C++\n1','/books?q=C%2B%2B&page=1'],['A&B\n9','/books?q=A%26B&page=9'],['plain\n3','/books?q=plain&page=3']],
'在得到 keyword 之后调用 URLEncoder.encode(keyword, "UTF-8")。让固定拼接部分保持不变。','数据里的 & 和分隔参数的 & 在地址中应当长得不同。这样才能在另一端恢复用户输入的完整文字。','checked'),
C('只在第一个等号处分开，空值也要保留',
'接收方拿到原始查询串后，第一步用 & 识别一对一对的参数。第二步对每一对用 ~split("=", 2)~。正数 2 表示结果最多两项，第一次分隔后，剩下的内容都保留在第二项。它也会保留这里的末尾空值。|~q=~ 明确提交了一个空字符串，只有 ~q~ 的情况则没有提供等号。协议可以按需要把后者认作格式错误，或也视为空值。本课会在题面说明。若同一个键出现多次，Map.put 会直接覆盖，更合适的结果可能是一个列表。|最后再对每个键和值按 UTF-8 表单规则解码一次。不要反复解码，原始值若恰好是文字 %26，编码成 %2526 后，只应恢复到文字 %26。',
T(['原始参数','第一次 = 左侧','第一次 = 右侧'],['q=','q','空串'],['q=A%26B','q','A%26B'],['q=x=y','q','x=y']),
'要保留同名的多项标签，哪项最贴合需求？','按顺序读入并将每一个对应值追加到列表','List 能同时保留多次出现和输入次序。','每次都用 Map.put 覆盖同名值','同名时前面的值就没有保留下来。','先对整串解码，再按 & 切开','数据内部的 %26 会先变成一个额外的分隔符。','把 tag=a&tag=b 手动拆开，想想应该怎样同时保留 a 和 b。'),
L('读取所有 tag，不丢掉编码后的分隔符',
'输入一条带或不带查询的相对 URI。只保留参数名解码后恰为 tag 的值，按原顺序输出为列表。同名出现多次时全部保留。没有等号的字段忽略。输入保证 URI 语法和 UTF-8 编码合法，目标值为非空文字。|请从原始查询串出发，先分隔结构，再对键和值各解码一次。路径不存在查询部分时 getRawQuery 为 null，直接返回空列表即可。',
`static List<String> tags(URI u) throws Exception {
    List<String> values = new ArrayList<>();
    String raw = u.⟦getQuery¦getRawQuery⟧();
    if (raw == null) return values;
    for (String field : raw.split("&", -1)) {
        String[] pair = field.split("=", 2);
        if (pair.length != 2) continue;
        String key = URLDecoder.decode(pair[0], "UTF-8");
        if (key.equals("tag")) {
            values.add(⟦pair[1]¦URLDecoder.decode(pair[1], "UTF-8")⟧);
        }
    }
    return values;
}`,
[['/b?tag=A%26B&n=2&tag=C%2B%2B','[A&B, C++]'],['/b','[]'],['/p?tag=x=y&tag=two+words','[x=y, two words]'],['/p?%74ag=%2526&tag','[%26]']],
'getRawQuery 保持 %26 仍是一段数据。先 split("&", -1) 和 split("=", 2)，拿到单个值后再 URLDecoder.decode。','第四组将键里的 %74 解成 t，并且只把 %2526 还原一次。重复解码会把本来要保留的百分号文字再变成其他字符。',
J('System.out.println(tags(URI.create(in.nextLine())));','__EDIT__','','checked java.util.List java.util.ArrayList java.net.URLDecoder'),'只写 tags 方法'),
C('明确拒绝哪些输入，避免临时猜测参数',
'现在一个分页接口要求 page 必须是 1 到 99 的整数，最多只能出现一次。若收到两个 page 值，应该用第一个、最后一个，还是拒绝请求？这些行为都需要事先定义，不能依赖 Map.put 的覆盖结果悄悄替你决定。|分解地址时还要注意 URI.create 在非法语法时可能抛 IllegalArgumentException。表单解码也可能遇到无效百分号序列。练习把它们识别为不符合约定的地址，同时把页码不合格归为另一类业务错误。若要严格拒绝损坏的 UTF-8 字节，还需要明确字符解码器的错误处理策略。|把问题拆成地址语法、参数结构、字段值范围、最终资源查询四步。后面处理 HTTP 请求时可以把前几步失败转成清楚的客户端错误，避免程序执行到一半才发现数据根本不适用。',
T(['请求目标','在本题中的判断'],['/books?page=3','有效'],['/books?page=','缺少数值'],['/books?page=2&page=4','重复参数'],['/books?page=0','低于范围']),
'如果协议规定 page 只能出现一次，单纯放入 Map 以后再读取，最容易丢掉什么？','这个参数原来出现了几次','后一个值可能已经把原来的值覆盖，无法再判断是否重复。','字符串中的普通英文字母一定丢失','普通字符本身不受同名覆盖机制影响。','一定无法读取 page 的最终值','读得到一个最终值，但未必保留了它的来源与出现次数。','先读 page=2，再放 page=4，观察最后只剩一对键值时还能否知道曾经有两个 page。')
],
['为什么解析时要先分开字段再解码，构造时却先编码值再拼接？','地址结构和数据可能包含相同的符号。构造时先将数据里的特殊符号编码，解析时先找真正的分隔位置，再对各个值还原一次。使用加号表示空格还要以表单风格的约定为前提。',['能分离路径、查询与片段','能保留数据中的加号和分隔符','会处理同名、空值和无查询'],
[['所有 URI 的加号都自动表示空格吗？','不是。这里明确选择了表单风格的参数约定。路径或其他 URI 组件中的加号可能就是普通字符。'],['getRawPath 与 getPath 什么时候不同？','路径中存在百分号编码时，前者保留原写法，后者提供解码后的路径。路由协议应明确在哪一层接受何种格式。']]],
[J(`URI u = URI.create(in.nextLine());
System.out.println(u.getPath());
String raw = u.getRawQuery();
if (raw != null) {
    for (String item : raw.split("&", -1)) {
        String[] pair = item.split("=", 2);
        if (pair.length == 2) {
            String key = URLDecoder.decode(pair[0], "UTF-8");
            String value = URLDecoder.decode(pair[1], "UTF-8");
            System.out.println(key + " -> " + value);
        }
    }
}`,'','','checked'),'/books?q=A%26B&tag=Java+8&tag=C%2B%2B','/books\nq -> A&B\ntag -> Java 8\ntag -> C++',
[['getRawQuery','先保留结构','只有真正的 & 才能在下一步拆开字段。'],['split("=", 2)','分离名称和值','限制只在第一个等号切开。'],['String value','恢复数据','对已经单独分出来的值做一次 UTF-8 表单解码。']],
['若先将整段查询解码，q=A%26B 中最容易发生什么？',['A 与 B 之间的字符被误认为参数边界','A 自动变成小写','路径变成 B'],0,'数据中的 & 会和字段之间的 & 长得一样。'],'在地址末尾追加 #results，确认它没有成为最后一个 tag 的一部分。'],
['实现搜索参数读取。只处理 /books 路径。q 必须恰好出现一次且解码后非空，page 可以省略，省略用 1。若出现则只能一次，必须是 1 到 99 的一至两位普通数字。其他参数和没有等号的字段忽略。符合要求时先输出解码后的 q，再输出规范化页码。其他情况只输出 BAD。','输入一行语法正确的相对 URI，查询使用 UTF-8 表单编码，q 中不含换行。按原始分隔符切开后对键和值各解码一次。题目用 02 表示合法的第 2 页。',
J(`URI u = URI.create(in.nextLine());
String raw = u.getRawQuery();
String q = null, page = null;
boolean ok = "/books".equals(u.getPath());
if (raw != null) {
    for (String field : raw.split("&", -1)) {
        String[] pair = field.split("=", 2);
        if (pair.length != 2) continue;
        String key = URLDecoder.decode(pair[0], "UTF-8");
        String value = ⟦pair[1]¦URLDecoder.decode(pair[1], "UTF-8")⟧;
        if (key.equals("q")) {
            ⟦// 拒绝重复 q¦if (q != null) ok = false;⟧
            q = value;
        } else if (key.equals("page")) {
            ⟦// 拒绝重复 page¦if (page != null) ok = false;⟧
            page = value;
        }
    }
}
if (page == null) page = "1";
if (⟦!ok || q == null¦!ok || q == null || q.isEmpty() || !page.matches("[0-9]{1,2}") || Integer.parseInt(page) < 1⟧) {
    System.out.println("BAD");
} else {
    System.out.println(q);
    System.out.println(Integer.parseInt(page));
}`,'','','checked'),
[['/books?q=Java+8&page=02','Java 8\n2','空格与前导零'],['/books?q=A%26B','A&B\n1','编码的分隔符'],['/books?page=1&q=C%2B%2B&page=2','BAD','重复页码'],['/books?q=A&q=B','BAD','重复关键词'],['/books?q=abc&page=0','BAD','页码无效'],['/books','BAD','缺少查询'],['/books?q=','BAD','空关键词'],['/other?q=a','BAD','路径不符']],
['从 getRawQuery 获得字段，按第一个等号分开后再解码。','q 或 page 还不是 null 时再次遇到这个名字就判为重复。先判断是否省略，再为页码设置默认值。','先核对 page.matches("[0-9]{1,2}")，再由短路条件保护 parseInt。两位数字最大为 99，还需要排除 0。'],
['查询 q=C%2B%2B+Guide 的有效值是什么？',['C  Guide','C++ Guide','C%2B%2B+Guide'],1,'两个编码的加号保留为 +，表单里的单独加号表示空格。'] ]

)
