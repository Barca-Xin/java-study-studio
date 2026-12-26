import {versionPairs as pairs,pair} from '../versions.js'
import {J} from './kit.js'
const mapped=['8.6','1.8','1.17','1.5','2.6','6.6','5.8','10.6','1.1']
const voice=`Animal a = new Dog();
System.out.println(a.speak());
System.out.println(a.breathe());`
const dog=`class Dog implements Animal {
    @Override
    public String voice() { return "Woof"; }
}`
const animal=pair('6.4',9,'在接口内部复用一段准备工作',
'本例列出接口方法。让 speak 和 breathe 的默认实现共享一段前缀处理，分别输出“声音 Woof”和“动作 呼吸”。保留 Dog 只负责 voice 的安排。',
'Java 8 的接口支持 default 与 static 方法，若不希望额外暴露帮助方法，可以把处理提到单独的工具类。Java 9 起，接口内部也可以用 private 实例方法和 private static 方法，相同的准备工作可以关在接口内部。|查看右列时留意私有方法不是给 Dog 调用的公开操作。两个默认方法可以在接口内部请求准备工作，具体的声音依旧通过实现类提供。','不需要输入。两行输出各有一个普通空格。',
J(voice,'',`class VoiceTools {
    static String join(String kind, String text) {
        return kind + ⟦""¦" "⟧ + text;
    }
}
interface Animal {
    String voice();
    default String speak() { return VoiceTools.join("声音", voice()); }
    default String breathe() { return VoiceTools.join("动作", "呼吸"); }
}
`+dog),
J(voice,'',`interface Animal {
    String voice();
    private static String join(String kind, String text) {
        return kind + ⟦""¦" "⟧ + text;
    }
    private String prepareVoice() { return join("声音", voice()); }
    default String speak() { return prepareVoice(); }
    default String breathe() { return join("动作", "呼吸"); }
}
`+dog),
[['','声音 Woof\n动作 呼吸','两条默认方法都按约定分隔']],
'两次输出都通过 join。只需在两份文字之间补一个普通空格。')
const user=`class Person {
    private final int age;
    Person(int age) { this.age = age; }
    public int getAge() { return age; }
}
class Student extends Person {
    Student(int age) {
`
const main='Student s = new Student(in.nextInt());\nSystem.out.println(s.getAge());'
const ctor=pair('4.6',25,'在父类构造之前整理传入的数据',
'把输入年龄限定在 0 到 120。小于零用 0，大于 120 用 120，其余保留。Student 把处理好的结果交给 Person，主程序打印年龄。',
'兼容 Java 8 的写法把 super(...) 放在开头，用一个不依赖当前实例的静态方法预先计算实参。Java 25 支持更灵活的构造方法体，这里可以先用参数计算局部结果，再调用 super。|Java 25 的前置部分仍受初始化规则约束。这里只对参数和局部变量做计算，不调用当前对象的实例方法。比较两段程序怎样让父类一开始就接到合适的值。','输入一个整数，输出限制后的年龄。',
J(main,'',user+`        super(limit(age));
    }
    private static int limit(int value) {
        return ⟦Math.max(0, value)¦Math.min(120, Math.max(0, value))⟧;
    }
}`),
J(main,'',user+`        int bounded = ⟦Math.max(0, age)¦Math.min(120, Math.max(0, age))⟧;
        super(bounded);
    }
}`),
[['130','120','超过上限'],['-5','0','负数'],['22','22','保留常见年龄'],['120','120','端点']],
'先用 Math.max 保住下限，再用 Math.min 将结果限制在 120 以内。')
export const classVersions=[...pairs,animal,ctor].map((p,i)=>{
 const link=mapped[i]||p.link,copy=x=>({...x,link,ch:Number(link.split('.')[0]),oop:true})
 return {...p,link,classic:copy(p.classic),modern:copy(p.modern)}
}).sort((a,b)=>a.level-b.level)
