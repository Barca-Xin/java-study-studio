import {U,C,W,R,B,L,P,T,D,J} from './academy.js'

export default U(
['13.1','排队叫号和撤销操作为什么方向相反','队列与栈',55,'从取出次序理解队列和栈，能用 ArrayDeque 表达两种约定，并独立实现带撤销功能的编辑器。'],
[
 ['队列 Queue','从一端加入，从另一端取出，先到达的元素先得到处理。在这里用 Deque 的队尾添加和队首移除实现。','q.addLast("A");\nString next = q.pollFirst();'],
 ['栈 Stack','新动作留在最上面，需要撤销时从最新的动作开始。可以统一选择双端队列的尾端作为栈顶。','stack.addLast("A");\nString last = stack.pollLast();'],
 ['双端队列 Deque','两端都支持读取、添加和移除。ArrayDeque 会按需要增长，不接受 null 元素，因而可以用 null 表示尝试取出时没有元素。','Deque<String> q = new ArrayDeque<>();']
],
[
C('先写下哪一个人应该离开',
'挂号处有三位来访者，按 A、B、C 的顺序取号。下一次叫号应该取走 A。如果这是文档中刚输入的三个词，按一次撤销，则应该取走最后写入的 C。保存顺序完全相同，区别在取数据的方向。|第 8 章的 ArrayList 也能保存这些名字。不过从最前面不断删除时，它后面的元素需要不断补位。先想清楚我们只需要在两端操作，不要求随机查看第几格，就有机会使用更贴近问题的容器。|为了避免被英文绕住，先规定纸面左边是首端，右边是尾端。接下来所有新元素都放在右侧。取哪一端，决定了程序到底是在公平排队还是执行撤销。',
T(['场景','放入顺序','第一次取出','取出后'],['叫号','A B C','A','B C'],['撤销','A B C','C','A B']),
'如果两种场景都再取一次，哪个说法正确？',
'两种都得到 B，但剩下的元素不同','第一次取走不同的端点以后，新端点恰好都叫 B。叫号最后留下 C，撤销最后留下 A。','第二次都应该取到 A','叫号的 A 在第一步已经离开，不会再次出现。','两种最后都留下 C','撤销时第一步就已经把 C 取走。请分别按方向划掉两个元素。','写两行 A B C，一行从左向右划掉，一行从右向左划掉。'),
R('从方法名看出每次操作动了哪一端',
'~Deque~ 表示允许两端操作的双端队列。~ArrayDeque~ 是 Java 提供的一个实现。尖括号中的 String 仍和 List 一样说明这里保存的元素类型。为了读代码时能直接辨认操作方向，我们先用带 First、Last 的名字。|~addLast~ 在尾部增加一项。~peekFirst~ 只查看首端，不改变队列。~pollFirst~ 一边交回首端元素，一边将它从队列移除。把 First 改成 Last 就换成尾端。不要从“返回了一个名字”推断它一定被移除了。|请在每次操作后把整队写下来。最后一行会打印此刻仍在队伍中的人。想想第三次打印是否还有可能又得到 A。',
`Deque<String> q = new ArrayDeque<>();
q.addLast("A");
q.addLast("B");
q.addLast("C");
System.out.println(q.peekFirst());
System.out.println(q.pollFirst());
System.out.println(q.pollLast());
System.out.println(q);`,
'A\nA\nC\n[B]','先看 A 时没有删除。第二行才真正取出 A，第三行从尾端取出 C，最后只剩中间的 B。','注意前两次调用一个是 peek，一个是 poll。最终集合用方括号显示。','把 peek 想成在名单上读一遍名字，poll 才把名字划掉。'),
B('先实现只叫两次号的窗口',
'输入 n（至少 2，至多 30），再输入 n 个不含空格的代号。按输入先后放到队尾，连续叫两次号，每个代号占一行，最后一行输出还在等候的人数。|这一题保证人数充足，可以专心分清“看见”和“取走”。如果连续两次都叫到同一个人，先检查是不是调用了两次 peek。若第二次先叫到最后来的人，再核对 First 和 Last。',
`int n = in.nextInt();
Deque<String> q = new ArrayDeque<>();
for (int i = 0; i < n; i++) q.addLast(in.next());
System.out.println(q.⟦peekFirst¦pollFirst⟧());
System.out.println(q.⟦pollLast¦pollFirst⟧());
System.out.println(q.size());`,
[['3 A B C','A\nB\n1'],['2 L M','L\nM\n0'],['4 T9 T1 T8 T2','T9\nT1\n2']],
'两次都需要从队首取走一个元素。调用 pollFirst 以后 size 才会减一。','代号没有按字母或数值重排，因此 T9 会比 T1 先得到处理。'),
C('没有人在等的时候，该返回什么',
'窗口不能保证每次叫号时都有人。~removeFirst()~ 在空队列上会抛出 NoSuchElementException，能提醒调用者违反了“队中一定有人”的前提。~pollFirst()~ 则返回 null，让程序自行决定怎样显示。两者成功时都会移走首项。|ArrayDeque 不允许把 null 当作普通队员放进去，所以这里可以把它安全地解释为空。若直接把返回结果赋给 int，遇到 null 时会在自动拆箱的过程中出错。先用 Integer 接收并检查，再决定是否取出数值。|有时为了避免异常，程序员会把 0 当作“没人”。如果 0 正好是合法的取号编号，这个约定又把两个状态混在了一起。看下面的代码，哪一步需要确认是否存在结果？',
P('int id = queue.pollFirst();\nSystem.out.println(id);','Integer id = queue.pollFirst();\nif (id == null) System.out.println("EMPTY");\nelse System.out.println(id);',['空时自动拆箱','先看有没有人']),
'队列里唯一的编号是 0，右边代码连续执行两次会怎样？','先显示 0，随后显示 EMPTY','真实的 Integer 0 与不存在元素时的 null 是分开的。','两次都显示 EMPTY','编号 0 是合法数据，第一次已经取到了它。','第二次一定会抛出异常','pollFirst 允许为空，接收它的是包装类型，判空后才使用。','把“有一个值恰好是 0”和“没有值”分别在纸上写成两格。'),
B('按命令响应到达、查看和叫号',
'先读命令数 n。ADD 后跟一个非负票号，加入队尾。PEEK 查看下一位，CALL 真正叫号。后两种命令每次都输出一行，若队列为空则输出 EMPTY。输入只包含这三类命令，条数为 0 到 40。最后打印还在队列中的人数。|关键是先把两种查询各自得到的结果保存在 Integer 中，再共用一次输出逻辑。数据输入是一串用空白隔开的单词，ADD 需要再取一个整数，另外两个命令不需要。',
`int n = in.nextInt();
Deque<Integer> q = new ArrayDeque<>();
for (int i = 0; i < n; i++) {
    String op = in.next();
    if (op.equals("ADD")) {
        q.addLast(in.nextInt());
    } else {
        Integer next = ⟦q.pollFirst()¦op.equals("PEEK") ? q.peekFirst() : q.pollFirst()⟧;
        ⟦System.out.println(next);¦if (next == null) System.out.println("EMPTY");
        else System.out.println(next);⟧
    }
}
System.out.println(q.size());`,
[['5 ADD 0 PEEK CALL CALL ADD 5','0\n0\nEMPTY\n1'],['3 CALL PEEK CALL','EMPTY\nEMPTY\nEMPTY\n0'],['0','0'],['4 ADD 7 ADD 9 CALL PEEK','7\n9\n1']],
'先用 op.equals("PEEK") 区分查看和取走。不管哪种操作，都先检查 next 是否为 null。','同一个窗口可以复用容器和显示逻辑。两种操作到底有没有改变状态，用连续的 PEEK、CALL 就能查明。'),
W('把右端固定成栈顶，跟踪三次撤销',
'接下来只使用尾端。写入 A、B、C 就把它们依次放到右端。第一次撤销取走 C，第二次撤销取走 B。此时写入 X，最新的内容变成 X，再撤销就应该取走 X。这样最后到达的动作最先被撤销，称为后进先出。|Java 也有 ~push~、~pop~ 这些常见栈操作名。在 Deque 中它们使用首端。全程使用首端当然也可以，但不要把 push 和 pollLast 当成同一套操作。先采用同一端进、同一端出，保证思路统一。|下面要填的是三次被撤销的值，最后一行是仍然保留的内容。请特别观察发生在两次撤销后面的那次新输入。',
T(['动作','从首到尾的内容'],['写 A、B、C','A B C'],['撤销两次','A'],['写 X','A X'],['再撤销一次','A']),
'按顺序写出三次取走的字母，再写最后留下的字母，各一行。','C\nB\nX\nA','按照尾端顺序先取 C，再取 B。新输入的 X 暂时处在尾端，第三次取它后留下 A。','第二次撤销后还有 A。新加入的 X 在 A 的右侧，会先被下一次撤销取走。','给每次写入画一个向右的箭头，撤销时从最右边擦掉一个字母。'),
B('用一个栈核对括号次序',
'一行输入只由 (、)、[、] 组成，长度至多 80。每遇到左括号，把它压入尾端。遇到右括号，要取出最近一个还没配对的左括号检查类型。没有可取的、类型不匹配，或者最后还有未配对左括号，都要输出 false，其他情况 true。|例如 ([)] 的两类括号数量都一样，却不能正确套在一起。看到第一个右圆括号时，最近的左括号是方括号，此时就能决定失败。空字符串没有未配对项，视为合法。',
`String s = in.nextLine();
Deque<Character> opens = new ArrayDeque<>();
boolean ok = true;
for (int i = 0; i < s.length(); i++) {
    char ch = s.charAt(i);
    if (ch == '(' || ch == '[') {
        opens.addLast(ch);
    } else {
        Character top = opens.⟦pollFirst¦pollLast⟧();
        char expected = ch == ')' ? '(' : '[';
        if (top == null || top != expected) {
            ok = false;
            break;
        }
    }
}
System.out.println(⟦ok¦ok && opens.isEmpty()⟧);`,
[['([])','true'],['([)]','false'],['((','false'],[']','false'],['[]()','true'],['\n','true']],
'右括号总要找最近的左括号，所以从尾端取出。最后还要确认 opens.isEmpty()。','在处理过的前缀中，栈里正好是仍然等待配对的左括号，尾部离下一次匹配最近。空栈判断在使用 Character 之前完成。'),
C('一次撤销不够，还要支持重做',
'完整的编辑器既可以 UNDO，也可以 REDO。把目前保留的输入放在 history，把撤销出来的内容放在另一个栈 redo。每次撤销，从 history 尾端取一个值，转放到 redo 尾端。重做方向相反。这样连续撤销 C 和 B 后，第一次重做会取回 B，顺序恰好合适。|真正容易漏掉的是新写入。假如已撤销 C，此时写入 X，文档进入了不同的编辑路线。我们约定写入新内容就清空 redo，避免把旧路线中的 C 塞进新内容。纯粹查看和空撤销不会引发这种清理。|下面从 AB 出发做四步，请判断最后保留的文字。也可以在纸上为两个栈各画一列，看每个字母在哪一步移动。',
T(['动作','history','redo'],['开始','A B','空'],['UNDO','A','B'],['写 X','A X','空'],['REDO','A X','空'],['写 Y','？','？']),
'最后的内容是什么？','AXY','写 X 时清掉了已经撤销的 B，后来的 REDO 不产生改变。','AXBY','这个结果要求 B 仍在 redo 中，和写入后清空的规则冲突。','ABXY','第一次 UNDO 已经把 B 从有效文字中移出。','从写入 X 后的那一行重新开始，观察 redo 已空时 REDO 是否还能拿到数据。'),
C('选容器前先问最频繁的动作',
'分析成本时，不能只看循环有几层。若在一个有 n 项的 ArrayList 上重复删除下标 0，每次都要把后面的项向前移。第一次可能移动 n−1 项，接着是 n−2 项，累计会接近 n 的平方。|ArrayDeque 的两端操作通常具有均摊常数成本。所谓均摊，是把偶尔扩充容量需要移动许多元素的代价，分摊到之前和之后的大量普通操作上。它也有取舍，例如不能像列表一样直接按下标取得第 500 个元素。|如果项目只需要入队、查看下一位、出队，用双端队列能让方法名称直接说明取出的规则。若需要经常点名查看第 k 项，则应该重新考虑列表这样的结构。',
P('while (!list.isEmpty()) {\n    serve(list.remove(0));\n}','while (!queue.isEmpty()) {\n    serve(queue.removeFirst());\n}',['从 ArrayList 前端反复移位','使用 ArrayDeque 首端']),
'新的需求是经常按下标查第 k 个座位，哪种结构更直接？','ArrayList，直接使用 get(k)','列表提供下标读取，适合此时的主要动作。','ArrayDeque，每次从队首取到第 k 个','为了查看中间值反复出队还会破坏队伍顺序，成本也更高。','HashSet，按先后次序定位','HashSet 面向去重和成员查询，没有按下标读取的约定。','列出操作“每小时发生几次”，优先选择能表达最频繁动作的结构。')
],
['为什么只换取出的一端，就能让同一个双端队列表示两套规则？','按顺序加入尾部时，最早到来的在首端，最新进入的在尾端。从首端取出表现为先进先出，从尾端取出表现为后进先出。查看与取走也要区分。',['能选对加入与取出方向','能说明空队列的处理约定','能用两个栈维护撤销与重做'],
[['为什么示例不用旧的 Stack 类？','Deque 已经提供明确的栈操作，同时可以选择首尾端。用一种容器演练两种方向，便于核对行为。'],['ArrayDeque 能让多个线程直接一起叫号吗？','普通 ArrayDeque 没有为并发修改提供这种保证。要重新设计同步范围，或选用适合并发的队列并检查组合动作是否还需要额外同步。']]],
[J(`Deque<String> waiting = new ArrayDeque<>();
int n = in.nextInt();
for (int i = 0; i < n; i++) waiting.addLast(in.next());
String person = waiting.pollFirst();
if (person != null) waiting.addLast(person);
System.out.println(waiting);
System.out.println(waiting.peekFirst());`),'3 A B C','[B, C, A]\nB',
[['addLast(in.next','按序到达','每次加入尾部，等待时间最长的仍在首部。'],['pollFirst','处理一位','先把首项取出来，若无人则得到 null。'],['addLast(person)','重新排队','此次模拟服务未完成，需要重新回到队尾。'],['peekFirst','查看下一位','查询不会让队首离开。']],
['若只有 A 一人，移动后队伍怎样？',['空队列','仍然只有 A','出现两个 A'],1,'先取走再加回，人数不变。'],'把首次取出改成 peekFirst。运行后观察队里为什么多出一位同名人员。'],
['实现只有追加、撤销和重做的文字编辑器。ADD 后跟一个大写字母，追加并清空所有待重做动作。UNDO 撤销最后一个保留的字母，REDO 取回最近撤销的字母，无法执行时忽略。最后输出剩余文字。','输入 n（0 到 80）及 n 个操作，操作以空白分隔。最终文字没有分隔符，空文档输出 EMPTY。使用两个 ArrayDeque，统一以队尾为栈顶。',
J(`int n = in.nextInt();
Deque<String> text = new ArrayDeque<>();
Deque<String> redo = new ArrayDeque<>();
for (int i = 0; i < n; i++) {
    String op = in.next();
    if (op.equals("ADD")) {
        text.addLast(in.next());
        ⟦// 新输入开始另一条编辑路线¦redo.clear();⟧
    } else if (op.equals("UNDO")) {
        ⟦text.pollLast();¦String word = text.pollLast();
        if (word != null) redo.addLast(word);⟧
    } else {
        ⟦// 尝试重做¦String word = redo.pollLast();
        if (word != null) text.addLast(word);⟧
    }
}
System.out.println(text.isEmpty() ? "EMPTY" : String.join("", text));`),
[['5 ADD A ADD B UNDO REDO ADD C','ABC','撤销后重做'],['0','EMPTY','空文档'],['3 UNDO REDO UNDO','EMPTY','空操作'],['5 ADD A ADD B UNDO ADD X REDO','AX','旧路线失效'],['6 ADD A ADD B ADD C UNDO UNDO REDO','AB','连续撤销再恢复'],['4 ADD A UNDO UNDO REDO','A','多余撤销不影响另一栈']],
['为 text 和 redo 各画一列，两个栈顶都在右端。','撤销从 text.pollLast() 获取，非空时才送到 redo.addLast()。重做方向相反。','只有真正 ADD 时清空 redo。不要把通过重做放回的字母误当作新输入。'],
['连续写 A、B、C，撤销两次再重做一次，哪一项还留在待重做栈中？',['A','B','C'],2,'先撤出 C 再撤出 B，重做先取走后撤出的 B。C 仍可以再重做。'] ]

)
