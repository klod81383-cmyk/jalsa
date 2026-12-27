using System;using System.Collections.Generic;using System.IO;using System.Linq;using System.Text;using System.Text.RegularExpressions;
class Gen{
 class E{public string id,l,a,img;public int n,lv;public HashSet<string> vs=new HashSet<string>();}
 class Q{public string cat,q,a,img,id;public int lv;public string[] w;public bool pic;}
 static Random R=new Random(11);static UTF8Encoding U=new UTF8Encoding(false);
 static string J(string s){return "\""+s.Replace("\\","\\\\").Replace("\"","\\\"")+"\"";}
 static List<string[]> Csv(string f){var o=new List<string[]>();var c=new List<string>();var b=new StringBuilder();bool q=false;string t=File.ReadAllText(f,U);
  for(int i=0;i<t.Length;i++){char h=t[i];if(q){if(h=='"'){if(i+1<t.Length&&t[i+1]=='"'){b.Append('"');i++;}else q=false;}else b.Append(h);}
   else if(h=='"')q=true;else if(h==','){c.Add(b.ToString());b.Clear();}else if(h=='\n'){c.Add(b.ToString().TrimEnd('\r'));b.Clear();o.Add(c.ToArray());c.Clear();}else b.Append(h);}
  return o.Skip(1).Where(x=>x.Length>=6).ToList();}
 static string Norm(string s){s=Regex.Replace(s,"[\u064B-\u0652\u0640]","");s=Regex.Replace(s,"[أإآٱ]","ا").Replace('ة','ه').Replace('ى','ي');return Regex.Replace(s,"[^\\w ]"," ").Trim();}
 static string Stem(string w){w=Norm(w);if(w.StartsWith("ال"))w=w.Substring(2);return w.Length>4?w.Substring(0,4):w;}
 // الجواب ظاهر في السؤال؟
 static bool Leak(string l,string a){string n=" "+Norm(l)+" ";foreach(var w in Norm(a).Split(' ')){if(w.Length<3)continue;var s=Stem(w);if(s.Length<3)continue;if(Regex.IsMatch(n," (ال|لل|ب|ل|و|بال|وال)?"+Regex.Escape(s)))return true;}return false;}
 static Dictionary<string,string> CO=new Dictionary<string,string>();
 static readonly Regex Bad=new Regex("جنس|عاهر|دعار|اباح|عاري|عارية|عراة|نازي|هتلر|شاذ|مثلي|اغتصاب|خمر|نبيذ|بيره|ويسكي|كنيست|غينيس|جينيس|هاينكن|هاينيكن|كارلسبرغ|كارلسبيرغ|باكاردي|بودوايزر|بدوايزر|انهايزر|انهاوزر|دياجيو|دياجو|بيرنو|مولسون|ساب ميلر|اساهي|كيرين|سانتوري|توبورغ|توبورج|ستيلا ارتوا|جاك دانيالز|جوني ووكر|سميرنوف|ابسولوت|هينيسي|مويت|فودكا|جعه|بيرة|كونياك|شمبانيا|تقطير|تخمير|بلاي بوي|بلايبوي|كازينو|مراهن|قمار|بوكر|يانصيب|وليام هيل|لادبروكس|بت365|مالبورو|فيليب موريس|سجائر|تبغ|اسرائيل|انسان|حمامه|القران|انجيل|الكتاب المقدس|سفر |توراه|تلمود|صهيون|ارهاب|داعش|محرقه|هولوكوست|معسكر اعتقال|الهيكل|مذبحه|سجن|حب محرم|ايروتي|بورن|قضيب|مهبل|شيطان|الرب|القرم|سيمفروبول|سيفاستوبول|العيون|الداخله|كشمير|الجولان|دونيتسك|لوغانسك|طنب|ابو موسي|حلايب|يسوع|المسيح");
 static readonly Regex BadImg=new Regex("map|locat|logo|flag|coat|karte|mapa|blason|wappen|escudo|carte|position|plan|diagram|stamp|icon|seal|nude|wine|beer|collage",RegexOptions.IgnoreCase);
 static string D,O;static Dictionary<string,List<string>> Gp=new Dictionary<string,List<string>>();
 static string Fix(string l){return Regex.Replace(l,"\\s*\\([^)]*\\)\\s*$","").Replace("\"","").Trim();}
 static List<E> Load(string[] fs,bool country,int cap){var d=new Dictionary<string,E>();
  foreach(var f in fs){var p=D+"\\wd\\"+f+".csv";if(!File.Exists(p)){Console.WriteLine("no file "+f);continue;}
   foreach(var x in Csv(p)){string id=x[0].Substring(x[0].LastIndexOf('/')+1);E e;if(!d.TryGetValue(id,out e)){e=new E{id=id,l=Fix(x[1]),n=int.Parse(x[4]),img=x[5]};d[id]=e;}
    e.vs.Add(x[3]);}}
  var L=new List<E>();foreach(var e in d.Values){if(e.vs.Count!=1)continue;var a=e.vs.First();if(country){if(!CO.TryGetValue(a,out a))continue;}else a=Fix(a);
   if(e.l.Length<2||e.l.Length>46||a.Length>40||Regex.IsMatch(e.l+a,"[A-Za-z0-9]{3,}")&&country||!Regex.IsMatch(e.l,"[\u0621-\u064A]")||!Regex.IsMatch(a,"[\u0621-\u064A]")||Bad.IsMatch(Norm(e.l)+" "+Norm(a)))continue;e.a=a;L.Add(e);}
  var dup=new HashSet<string>(L.GroupBy(e=>Norm(e.l)).Where(g=>g.Count()>1).Select(g=>g.Key));L.RemoveAll(e=>dup.Contains(Norm(e.l)));
  L=L.OrderByDescending(e=>e.n).ToList();
  var cnt=new Dictionary<string,int>();int max=Math.Max(40,L.Count*cap/100);L=L.Where(e=>{int c;cnt.TryGetValue(e.a,out c);cnt[e.a]=c+1;return c<max;}).ToList();
  for(int i=0;i<L.Count;i++)L[i].lv=i<L.Count*.17?1:i<L.Count*.5?2:3;return L;}
 static string Img(E e){if(e.img=="")return null;var f=e.img.Substring(e.img.LastIndexOf('/')+1);if(!Regex.IsMatch(f,"\\.(jpe?g|png)$",RegexOptions.IgnoreCase)||BadImg.IsMatch(f))return null;return "*"+f;}
 static string Pool(string g){var p=Gp[g];return p[R.Next(p.Count)];}
 static string[] Wrong(List<string> same,List<string> all,string a){var o=new List<string>();for(int i=0;i<200&&o.Count<3;i++){var L=i<60?same:all;var x=L[R.Next(L.Count)];if(x!=a&&!o.Contains(x)&&Norm(x)!=Norm(a))o.Add(x);}return o.Count==3?o.ToArray():null;}
 static List<Q> All=new List<Q>();static HashSet<string> seen=new HashSet<string>();static HashSet<string> hand=new HashSet<string>();static string handText;
 // «نهر %» مع «نهر النيل» ما تكرر الكلمة
 static string Say(string t,string l){int i=t.IndexOf('%');string pre=t.Substring(0,i).TrimEnd();string last=pre.Split(' ').Last().Replace(":","");if(last!=""){var f=l.Split(' ')[0];if(Norm(f)==Norm(last)||(last=="نادي"&&Regex.IsMatch(l,"نادي|اف سي|إف سي")))pre=pre.Substring(0,pre.Length-pre.Split(' ').Last().Length).TrimEnd();}return (pre+(pre.EndsWith("«")?"":" ")+l+t.Substring(i+1)).Trim();}
 static void Make(string cat,string tpl,string[] fs,bool country,bool own,string gp,int cap,string picType=null,int picMin=0){
  var L=Load(fs,country,cap);int k=0,pk=0;var by=L.GroupBy(e=>e.lv).ToDictionary(g=>g.Key,g=>g.Select(e=>e.a).ToList());var al=L.Select(e=>e.a).ToList();var nm=L.GroupBy(e=>e.lv).ToDictionary(g=>g.Key,g=>g.ToList());
  foreach(var e in L){var im=own?Img(e):null;
   if(tpl!=null&&!Leak(e.l,e.a)&&!hand.Contains(Norm(e.l))&&!(e.l.Length>5&&handText.Contains(Norm(e.l)))){var q=Say(tpl,e.l);var w=Wrong(by[e.lv],al,e.a);if(w!=null&&(!country||tpl.Contains("إنتاج")||seen.Add("id"+e.id))&&seen.Add(Norm(q))){All.Add(new Q{cat=cat,q=q,a=e.a,w=w,lv=e.lv,img=im??Pool(gp),id=e.id});k++;}}
   if(picType!=null&&im!=null&&e.n>=picMin&&!Regex.IsMatch(e.l,"متنزه|منتزه|حديقة|محمية|وطني")&&!hand.Contains(Norm(e.l))){var same=nm[e.lv].Where(x=>x.n>=picMin&&!Regex.IsMatch(x.l,"متنزه|منتزه|حديقة|محمية|وطني")).ToList();var o=new List<string>();for(int i=0;i<80&&o.Count<3;i++){var x=same[R.Next(same.Count)].l;if(x!=e.l&&!o.Contains(x))o.Add(x);}if(o.Count==3&&seen.Add(picType+Norm(e.l))){All.Add(new Q{cat=picType,q=picType,a=e.l,w=o.ToArray(),lv=e.lv,img=im,id=e.id,pic=true});pk++;}}}
  Console.WriteLine(cat+": rows "+L.Count+" q "+k+" pics "+pk);}
 static void Main(string[] A){D=A[0];O=A[1];int per=int.Parse(A[2]);
  foreach(var l in File.ReadAllLines(D+"\\co.txt",U)){var c=l.Split('|');if(c.Length==2)CO[c[0]]=c[1];}
  foreach(var l in File.ReadAllLines(D+"\\pool.txt",U)){var c=l.Split('\t');if(c.Length==2){if(!Gp.ContainsKey(c[0]))Gp[c[0]]=new List<string>();Gp[c[0]].Add(c[1]);}}
  foreach(var l in File.ReadAllLines(D+"\\countries.txt",U)){var c=l.Split('|');if(c.Length>2)hand.Add(Norm(c[2]));}
  foreach(var l in File.ReadAllLines(D+"\\pics.txt",U)){var c=l.Split('|');if(c.Length==3)hand.Add(Norm(c[1]));}
  handText=Norm(File.ReadAllText(D+"\\bank.txt",U));
  Make("نجوم الكورة","في كورة القدم، % من أي بلد؟",new[]{"footballer"},true,false,"football",7);
  Make("نجوم السلة","في كرة السلة، % من أي بلد؟",new[]{"basketball"},true,false,"basket",12);
  Make("نجوم التنس","في التنس، % من أي بلد؟",new[]{"tennis"},true,false,"tennis",10);
  Make("مشاهير العالم","% من أي بلد؟",new[]{"actor","singer","writer","scientist","painter"},true,false,"fame",16);
  Make("مدن العالم","% تقع في أي دولة؟",new[]{"city","town","townde","townus","townbig","townit","townfr","towntown","towntr"},true,true,"map",10,"وش هالمدينة؟",90);
  Make("طبيعة","% في أي دولة؟",new[]{"mountain","volcano"},true,true,"mount",12);
  Make("طبيعة","نهر % في أي دولة؟",new[]{"river"},true,true,"water",12);
  Make("طبيعة","بحيرة % في أي دولة؟",new[]{"lake"},true,true,"water",12);
  Make("طبيعة","جزيرة % تتبع أي دولة؟",new[]{"island"},true,true,"water",12);
  Make("معالم","في أي دولة نلقى %؟",new[]{"museum","castle","mosque"},true,true,"map",12,"وش هالمعلم؟",22);
  Make("مطارات وجامعات","% في أي دولة؟",new[]{"airport"},true,true,"plane",15);
  Make("مطارات وجامعات","% في أي دولة؟",new[]{"university"},true,true,"uni",15);
  Make("أندية وملاعب","في الكورة، نادي % من أي دولة؟",new[]{"club"},true,false,"football",8);
  Make("أندية وملاعب","ملعب % في أي دولة؟",new[]{"stadium"},true,true,"football",12);
  Make("أندية وملاعب","وش ملعب نادي %؟",new[]{"clubstadium"},false,false,"football",5);
  Make("شركات","شركة % أصلها من أي دولة؟",new[]{"company"},true,false,"biz",20);
  Make("سينما ومسلسلات","مين مخرج فيلم «%»؟",new[]{"filmdir"},false,false,"film",5);
  Make("سينما ومسلسلات","فيلم «%» إنتاج أي دولة؟",new[]{"filmc"},true,false,"film",30);
  Make("سينما ومسلسلات","مسلسل «%» إنتاج أي دولة؟",new[]{"tv"},true,false,"film",30);
  Make("كتب ولوحات","مين مؤلف «%»؟",new[]{"book"},false,false,"book",5);
  Make("كتب ولوحات","مين رسم لوحة «%»؟",new[]{"painting"},false,false,"art",8);
  Make("ألعاب وسيارات","مين طوّر لعبة «%»؟",new[]{"game"},false,false,"game",8);
  Make("ألعاب وسيارات","سيارة % من أي شركة؟",new[]{"car"},false,true,"car",10,"وش هالسيارة؟");
  Make("حيوانات",null,new[]{"mammal","bird"},false,true,"map",100,"وش اسم هالكائن؟");
  int tq=All.Count(x=>!x.pic),tp=All.Count(x=>x.pic);Console.WriteLine("TOTAL questions "+tq+" pics "+tp+" all "+All.Count);
  // توزيع متساوي على الحزم: كل فئة ومستوى يتوزع على كل الحزم
  int N=(int)Math.Ceiling(All.Count/(double)per);var P=new List<Q>[N];for(int i=0;i<N;i++)P[i]=new List<Q>();int at=0;
  foreach(var g in All.GroupBy(x=>x.cat+x.lv)){foreach(var q in g.OrderBy(x=>R.Next()))P[at++%N].Add(q);}
  Directory.CreateDirectory(O);foreach(var f in Directory.GetFiles(O,"*.json"))File.Delete(f);
  var cats=All.Where(x=>!x.pic).Select(x=>x.cat).Distinct().ToList();long tot=0;
  for(int i=0;i<N;i++){Func<Q,string> row=q=>"["+J(q.cat)+","+q.lv+","+(q.pic?"":J(q.q)+",")+J(q.a)+","+(q.pic?J(q.img)+",":"")+string.Join(",",q.w.Select(J))+(q.pic?"":","+J(q.img))+"]";
   var t="{\"b\":["+string.Join(",\n",P[i].Where(x=>!x.pic).Select(row))+"],\"p\":["+string.Join(",\n",P[i].Where(x=>x.pic).Select(row))+"]}";File.WriteAllText(O+"\\"+i+".json",t,U);tot+=U.GetByteCount(t);}
  Console.WriteLine("packs "+N+" MB "+tot/1048576.0+" minPerCatLevel "+P[0].GroupBy(x=>x.cat+x.lv).Min(g=>g.Count()));
  var im2=All.Select(x=>x.img).Where(x=>x[0]=='*').Distinct().OrderBy(x=>x).ToList();int pg=(im2.Count+999)/1000;if(A.Length>3){foreach(var f in Directory.GetFiles(A[3],"credits-*.html"))File.Delete(f);string nav=string.Join(" ",Enumerable.Range(1,pg).Select(i=>"<a href=\"/credits-"+i+"\">"+i+"</a>"));File.WriteAllText(D+"\\nav.txt",nav,U);
   for(int i=0;i<pg;i++)File.WriteAllText(A[3]+"\\credits-"+(i+1)+".html","<!DOCTYPE html><html lang=\"ar\" dir=\"rtl\"><head><meta charset=\"utf-8\"><title>مصادر الصور "+(i+1)+"</title><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><style>body{margin:0 auto;max-width:900px;padding:24px 18px;background:#1b080a;color:#fff4e3;font:16px/1.7 Tahoma,sans-serif}a{color:#5fe0cf}ul{direction:ltr;text-align:left;padding:0;list-style:none;font-size:14px}li{overflow-wrap:anywhere}</style></head><body><p><a href=\"/credits\">كل المصادر</a></p><p>افتح رابط الصورة تشوف صاحبها وترخيصها.</p><ul>"+string.Join("\n",im2.Skip(i*1000).Take(1000).Select(x=>"<li><a href=\"https://commons.wikimedia.org/wiki/File:"+x.Substring(1)+"\">"+System.Net.WebUtility.HtmlEncode(Uri.UnescapeDataString(x.Substring(1)))+"</a></li>"))+"</ul></body></html>",U);}
  Console.WriteLine("images "+im2.Count+" creditPages "+pg);
  using(var w=new StreamWriter(D+"\\sample.txt",false,U))foreach(var g in All.GroupBy(x=>x.cat+" "+x.lv))foreach(var q in g.OrderBy(x=>R.Next()).Take(6))w.WriteLine(g.Key+" | "+q.q+" | "+q.a+" | "+string.Join("، ",q.w)+" | "+(q.img.Length>50?q.img.Substring(0,50):q.img));
 }}
