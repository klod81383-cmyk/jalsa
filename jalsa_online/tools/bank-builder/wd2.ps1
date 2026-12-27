param($Only)
$ErrorActionPreference='Stop'; [Net.ServicePointManager]::SecurityProtocol='Tls12'
$s=$PSScriptRoot; $d="$s\wd"; [void][IO.Directory]::CreateDirectory($d); $u=New-Object Text.UTF8Encoding($false)
# name | subject pattern | value property | min sitelinks
$Q=@'
footballer|?e wdt:P106 wd:Q937857.|P27|22
basketball|?e wdt:P106 wd:Q3665646.|P27|12
tennis|?e wdt:P106 wd:Q10833314.|P27|15
actor|?e wdt:P106 wd:Q33999.|P27|40
singer|?e wdt:P106 wd:Q177220.|P27|40
writer|?e wdt:P106 wd:Q36180.|P27|45
politician|?e wdt:P106 wd:Q82955.|P27|55
scientist|VALUES ?o {wd:Q169470 wd:Q593644 wd:Q170790 wd:Q864503 wd:Q11063} ?e wdt:P106 ?o.|P27|35
painter|?e wdt:P106 wd:Q1028181.|P27|35
city|VALUES ?o {wd:Q515 wd:Q1549591 wd:Q1637706 wd:Q200250} ?e wdt:P31 ?o.|P17|25
town|VALUES ?o {wd:Q3957 wd:Q7930989 wd:Q15284 wd:Q747074 wd:Q484170 wd:Q262166 wd:Q2074737} ?e wdt:P31 ?o.|P17|35
mountain|?e wdt:P31 wd:Q8502.|P17|15
river|?e wdt:P31 wd:Q4022.|P17|18
lake|?e wdt:P31 wd:Q23397.|P17|15
island|?e wdt:P31 wd:Q23442.|P17|18
airport|VALUES ?o {wd:Q1248784 wd:Q644371 wd:Q94993988} ?e wdt:P31 ?o.|P17|12
club|?e wdt:P31 wd:Q476028.|P17|15
stadium|VALUES ?o {wd:Q483110 wd:Q1154710} ?e wdt:P31 ?o.|P17|12
university|VALUES ?o {wd:Q3918 wd:Q875538 wd:Q902104} ?e wdt:P31 ?o.|P17|15
company|VALUES ?o {wd:Q4830453 wd:Q891723 wd:Q6881511 wd:Q783794} ?e wdt:P31 ?o.|P17|15
museum|VALUES ?o {wd:Q33506 wd:Q207694 wd:Q23413 wd:Q16560 wd:Q12280 wd:Q11303 wd:Q12518} ?e wdt:P31 ?o.|P17|12
filmdir|?e wdt:P31 wd:Q11424.|P57|15
book|VALUES ?o {wd:Q7725634 wd:Q571 wd:Q8261 wd:Q47461344} ?e wdt:P31 ?o.|P50|10
painting|?e wdt:P31 wd:Q3305213.|P170|8
game|?e wdt:P31 wd:Q7889.|P178|12
car|VALUES ?o {wd:Q3231690 wd:Q59773381} ?e wdt:P31 ?o.|P176|8
clubstadium|?e wdt:P31 wd:Q476028.|P115|18
townde|?e wdt:P31 wd:Q262166.|P17|30
townus|?e wdt:P31 wd:Q1093829.|P17|25
townbig|?e wdt:P31 wd:Q1549591.|P17|20
townit|?e wdt:P31 wd:Q747074.|P17|45
townfr|?e wdt:P31 wd:Q484170.|P17|45
towntown|?e wdt:P31 wd:Q3957.|P17|22
towntr|?e wdt:P31 wd:Q7930989.|P17|20
mammal|?e wdt:P171+ wd:Q7377; wdt:P105 wd:Q7432. BIND(wd:Q7377 AS ?zz)|P105|35
bird|?e wdt:P171+ wd:Q5113; wdt:P105 wd:Q7432. BIND(wd:Q5113 AS ?zz)|P105|38
castle|VALUES ?o {wd:Q23413 wd:Q16560 wd:Q12280 wd:Q2977 wd:Q44539 wd:Q839954 wd:Q4989906 wd:Q12323 wd:Q57831} ?e wdt:P31 ?o.|P17|12
mosque|VALUES ?o {wd:Q32815 wd:Q11303 wd:Q39715 wd:Q33506 wd:Q22698 wd:Q46169} ?e wdt:P31 ?o.|P17|12
volcano|VALUES ?o {wd:Q8072 wd:Q34038 wd:Q46831 wd:Q8514 wd:Q35509 wd:Q39816} ?e wdt:P31 ?o.|P17|12
tv|VALUES ?o {wd:Q5398426 wd:Q63952888 wd:Q581714} ?e wdt:P31 ?o.|P495|18
filmc|?e wdt:P31 wd:Q11424.|P495|18
band|VALUES ?o {wd:Q215380 wd:Q5741069} ?e wdt:P31 ?o.|P495|22
element|?e wdt:P31 wd:Q11344.|P246|10
'@
foreach($l in $Q.Trim() -split "`r?`n"){ $n,$p,$v,$k=$l.Split('|'); if($Only -and $Only -notcontains $n){continue}; $f="$d\$n.csv"; if(Test-Path $f){continue}
 if($v -eq 'P246'){ $val='?e wdt:P246 ?v. BIND(?v AS ?vl)' } else { $val="?e wdt:$v ?v. ?v rdfs:label ?vl. FILTER(LANG(?vl)='ar')" }
 $sp="SELECT ?e ?l ?v ?vl ?n (SAMPLE(?i) AS ?img) WHERE { hint:Query hint:optimizer `"None`". { SELECT DISTINCT ?e ?n WHERE { hint:SubQuery hint:optimizer `"None`". $p ?e wikibase:sitelinks ?n. FILTER(?n>=$k) } } ?e rdfs:label ?l. FILTER(LANG(?l)='ar') $val OPTIONAL{?e wdt:P18 ?i} } GROUP BY ?e ?l ?v ?vl ?n"
 for($t=1;$t -le 3;$t++){ try{ $sw=[Diagnostics.Stopwatch]::StartNew(); $r=Invoke-WebRequest 'https://query.wikidata.org/sparql' -Method Post -Body @{query=$sp} -Headers @{Accept='text/csv'} -UserAgent 'party-quiz-builder/1.0' -UseBasicParsing -TimeoutSec 75
   $m=New-Object IO.MemoryStream; $r.RawContentStream.Position=0; $r.RawContentStream.CopyTo($m); $x=$u.GetString($m.ToArray()); if($x -match 'TimeoutException|java\.util'){ throw 'server timeout' }
   [IO.File]::WriteAllText($f,$x,$u); "$n rows $(($x -split "`n").Count-2) in $([int]$sw.Elapsed.TotalSeconds)s"; break }
  catch{ $w=8; try{ $h=$_.Exception.Response.Headers['Retry-After']; if($h){$w=[int]$h+1} }catch{}; "$n try $t failed: $("$($_.Exception.Message)".Substring(0,[Math]::Min(90,"$($_.Exception.Message)".Length)))"; if($w -gt 180){ throw "blocked $w" }; Start-Sleep $w } }
 Start-Sleep 2 }
'finished'
