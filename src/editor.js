import {basicSetup} from 'codemirror'
import {EditorView,Decoration,keymap} from '@codemirror/view'
import {EditorState,StateEffect,StateField,Prec,Compartment} from '@codemirror/state'
import {indentUnit,syntaxHighlighting,HighlightStyle,syntaxTree} from '@codemirror/language'
import {java} from '@codemirror/lang-java'
import {tags as t} from '@lezer/highlight'
import {setDiagnostics} from '@codemirror/lint'
import {openSearchPanel,gotoLine} from '@codemirror/search'
import {undo,redo,indentWithTab} from '@codemirror/commands'
import {snippetCompletion,acceptCompletion,startCompletion} from '@codemirror/autocomplete'
import defaults from './api.json'
let api=defaults
export function updateAPI(types){api=types?.String&&types.Scanner?types:defaults}

const palette=HighlightStyle.define([
  {tag:[t.keyword,t.modifier,t.controlKeyword,t.definitionKeyword],color:'#c2a5ff'},
  {tag:[t.typeName,t.className,t.standard(t.name),t.namespace],color:'#72d9d0'},
  {tag:[t.function(t.variableName),t.function(t.propertyName),t.definition(t.function(t.variableName))],color:'#88bfff'},
  {tag:[t.variableName,t.propertyName,t.definition(t.variableName)],color:'#e3ebf9'},
  {tag:[t.number,t.bool,t.null,t.atom],color:'#ffbf88'},
  {tag:[t.operator,t.compareOperator,t.logicOperator,t.arithmeticOperator],color:'#ff98ae'},
  {tag:[t.string,t.character],color:'#aedc95'},
  {tag:[t.lineComment,t.blockComment],color:'#8e9bb0',fontStyle:'italic'},
  {tag:[t.paren,t.brace,t.squareBracket],color:'#bdcce0'}
])
const lineEffect=StateEffect.define()
const movingLine=StateField.define({
  create:()=>Decoration.none,
  update(v,tr){
    if(tr.docChanged)v=Decoration.none
    for(const e of tr.effects)if(e.is(lineEffect)){
      const {line,kind}=e.value
      v=line>0&&line<=tr.state.doc.lines?Decoration.set([Decoration.line({class:'cue-'+kind}).range(tr.state.doc.line(line).from)]):Decoration.none
    }
    return v
  },provide:f=>EditorView.decorations.from(f)
})
const keywords='abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new null package private protected public record return short static strictfp super switch synchronized this throw throws transient try var void volatile while true false yield'.split(' ').map(label=>({label,type:'keyword'}))
const snippets=[
 ['sout','System.out.println(#{value});','打印一行'],['psvm','public static void main(String[] args) {\n\t#{}\n}','程序入口'],
 ['fori','for (int i = 0; i < #{n}; i++) {\n\t#{}\n}','计数循环'],['foreach','for (#{type} #{item} : #{items}) {\n\t#{}\n}','遍历'],
 ['ifelse','if (#{condition}) {\n\t#{yes}\n} else {\n\t#{no}\n}','条件分支'],['wh','while (#{condition}) {\n\t#{}\n}','条件循环'],
 ['scan','Scanner in = new Scanner(System.in);','创建输入读取器']
].map(([label,s,detail])=>snippetCompletion(s,{label,detail,type:'snippet',boost:12}))
function suggest(ctx){
  const small=ctx.matchBefore(/[\p{L}\d_$]*/u)
  if(!small)return null
  const text=ctx.state.doc.toString(),before=text.slice(0,small.from)
  const member=before.match(/([\w$]+(?:\.[\w$]+)?)\.$/)
  if(!ctx.explicit&&!small.text&&!member)return null
  if(/StringLiteral|LineComment|BlockComment|CharacterLiteral/.test(syntaxTree(ctx.state).resolveInner(ctx.pos,-1).name))return null
  const vars=Object.create(null)
  for(const m of text.matchAll(/\b([A-Za-z]\w*)(?:<[^;=\n]+>)?(\s*\[\s*\])?\s+([\p{L}_$][\w$]*)\s*(?=[=,;:)])/gu)){
    if(!['return','throw','case','new'].includes(m[1]))vars[m[3]]=m[2]?'Array':m[1]
  }
  let options=[]
  if(member){
    const key=member[1],known={'System.out':'PrintStream','System.err':'PrintStream','System.in':'InputStream'}
    const name=known[key]||vars[key]||key
    if(name==='Array')options=[{label:'length',type:'property',detail:'int'}]
    if(Object.hasOwn(api,name)){
      let methods=new Map()
      for(const [label,params,ret,stat] of api[name][1]){
        if(!stat&&key===name)continue
        let prop=params==='@'
        if(!methods.has(label))methods.set(label,{label,type:prop?'property':'method',detail:prop?ret:'('+params+')  '+ret,
          boost:['println','print','nextInt','length','equals'].includes(label)?8:0,
          info:prop?name+'.'+label:ret+' '+name+'.'+label+'('+params+')',
          apply(view,c,from,to){
            const parens=!prop&&view.state.sliceDoc(to,to+1)!=='('
            view.dispatch({changes:{from,to,insert:label+(parens?'()':'')},selection:{anchor:from+label.length+(parens?(params||c.info.includes('\n')?1:2):0)}})
          }})
        else methods.get(label).info+='\n'+ret+' '+name+'.'+label+'('+params+')'
      }
      options=[...methods.values()]
    }
    if(!options.length&&!ctx.explicit)return null
  }else{
    options.push(...snippets,...Object.entries(vars).map(([label,detail])=>({label,detail,type:'variable',boost:6})),...keywords)
    for(const cls of Object.keys(api)){
      const pkg=api[cls][0]
      options.push({label:cls,detail:pkg,type:'class',boost:pkg==='java.lang'?1:-2,
        apply(view,c,from,to){
          const changes=[{from,to,insert:cls}]
          if(pkg!=='java.lang'&&!text.includes('import '+pkg+'.*;')&&!text.includes('import '+pkg+'.'+cls+';')&&!before.trimEnd().endsWith('.')&&!before.trimEnd().endsWith('import')&&from>0&&!text.includes('package ')){
            changes.unshift({from:0,insert:'import '+pkg+'.'+cls+';\n'})
          }
          view.dispatch({changes})
        }})
    }
    for(const m of text.matchAll(/(?:static|public|private|protected)\s+(?:static\s+)?[\w<>\[\]]+\s+(\w+)\(/g))options.push({label:m[1],type:'function',detail:'当前文件'})
  }
  return {from:small.from,options,validFor:/^[\w$]*$/}
}
const phrases={
  'next':'下一处','previous':'上一处','replace':'替换','replace all':'全部替换','Replace':'替换为','Find':'查找','Search':'查找','Go to line':'跳转到行','go':'跳转','match case':'区分大小写','regexp':'正则','by word':'全词','all':'全选','close':'关闭','No diagnostics':'没有问题','Fold line':'折叠','Unfold line':'展开','Selection deleted':'已删除所选内容','current match':'当前匹配','on line':'所在行'
}
export function editor(parent,initial,changed,commands){
  const wrapping=new Compartment()
  const ext=[basicSetup,java(),java().language.data.of({autocomplete:suggest}),syntaxHighlighting(palette),
    movingLine,EditorState.phrases.of(phrases),indentUnit.of('    '),EditorState.tabSize.of(4),wrapping.of(EditorView.lineWrapping),
    EditorView.contentAttributes.of({'aria-label':'Java 代码编辑区',spellcheck:'false',autocorrect:'off'}),
    EditorView.theme({ '&':{height:'100%',color:'#e2ebf8',backgroundColor:'#192331'},
      '.cm-content':{caretColor:'#8affd9'},'.cm-cursor,.cm-dropCursor':{borderLeftColor:'#a5ecdc'},
      '&.cm-focused .cm-selectionBackground,.cm-selectionBackground,::selection':{backgroundColor:'#385479 !important'},
      '.cm-gutters':{backgroundColor:'transparent',border:'none',color:'#72859f'},
      '.cm-activeLine':{background:'#ffffff05'},'.cm-activeLineGutter':{background:'transparent',color:'#c9d6e5'},
      '.cm-matchingBracket':{backgroundColor:'#4b6865 !important',color:'#b7ffe0'},
      '.cm-tooltip':{border:'1px solid #405067',backgroundColor:'#243146',color:'#edf4fa'},
      '.cm-tooltip-autocomplete > ul > li[aria-selected]':{backgroundColor:'#21615c',color:'#fff'}
    },{dark:true}),
    Prec.highest(keymap.of([{key:'Tab',run:acceptCompletion},{key:'Alt-/',run:startCompletion},
      {key:'Mod-Enter',run:()=>{commands('run');return true}},{key:'Mod-Shift-Enter',run:()=>{commands('test');return true}},
      {key:'Mod-s',run:()=>{commands('save');return true}},{key:'Alt-Shift-f',run:()=>{commands('format');return true}},
      {key:'Mod-h',run:openSearchPanel},{key:'F8',run:()=>{commands('forward');return true}},{key:'Shift-F8',run:()=>{commands('back');return true}}])),
    keymap.of([indentWithTab]),EditorView.updateListener.of(u=>{if(u.docChanged)changed(u.state.doc.toString())})
  ]
  const state=doc=>EditorState.create({doc,extensions:ext})
  const view=new EditorView({state:state(initial),parent})
  function jump(line,kind='step',focus=false){
    const d=view.state.doc
    if(line<1||line>d.lines)line=0
    const changes={effects:[lineEffect.of({line,kind})]}
    if(line){
      const p=d.line(line).from
      changes.effects.push(EditorView.scrollIntoView(p,{y:'nearest',yMargin:28}))
      if(focus)changes.selection={anchor:p+d.line(line).text.search(/\S|$/)}
    }
    view.dispatch(changes);if(focus)view.focus()
  }
  return {view,jump,text:()=>view.state.doc.toString(),load:s=>view.setState(typeof s==='string'?state(s):s),
    replace:s=>view.dispatch({changes:{from:0,to:view.state.doc.length,insert:s},selection:{anchor:0}}),
    diagnostics(list){
      const d=view.state.doc
      view.dispatch(setDiagnostics(view.state,list.filter(x=>x.line>0&&x.line<=d.lines).map(x=>{
        const l=d.line(x.line),from=Math.max(l.from,Math.min(l.to-1,x.start>=0?x.start:l.from+x.col-1))
        return {from,to:Math.max(from,Math.min(d.length,Math.max(x.end,from+1))),severity:x.kind==='ERROR'?'error':'warning',message:x.help+'\n'+x.msg}
      })))
    },
    action(k){if(k==='wrap')return view.dispatch({effects:wrapping.reconfigure(view.lineWrapping?[]:EditorView.lineWrapping)})
      view.focus();return ({search:openSearchPanel,goto:gotoLine,undo,redo,complete:startCompletion})[k]?.(view)}
  }
}
