param($Root,$Dev)
$h=New-Object Net.HttpListener; $h.Prefixes.Add('http://localhost:8090/'); $h.Start(); Start-Process "http://localhost:8090/dev"; "Jalsa preview: http://localhost:8090/dev  (close this window to stop)"
$u=New-Object Text.UTF8Encoding($false)
while($h.IsListening){ $c=$h.GetContext(); try{
 $p=$c.Request.Url.AbsolutePath; $f=$null; $type='text/html; charset=utf-8'; $inject=$false; $body=$null
 if($p -eq '/new'){ $body='{"code":"123456"}'; $type='application/json' }
 elseif($p -eq '/dev-ws.js'){ $body='if(parent!==window)window.WebSocket=parent.FakeWS;'; $type='text/javascript' }
 elseif($p -eq '/dev'){ $f="$Dev\preview.html" } elseif($p -eq '/credits'){ $f="$Root\public\credits.html" } elseif($p -eq '/'){ $f="$Root\public\index.html" }
 elseif($p -match '^/\d{6}$'){ $f="$Root\public\play.html"; $inject=$true } elseif($p -match '^/tv/\d{6}$'){ $f="$Root\public\tv.html"; $inject=$true }
 elseif($p -match '^/q/(\d+\.json)$'){ $f="$Root\public\q\$($Matches[1])"; $type='application/json' }
 elseif($p -match '^/src/(\w+\.js)$'){ $f="$Root\src\$($Matches[1])"; $type='text/javascript; charset=utf-8' } elseif($p -match '^/(\w+\.js)$'){ $f="$Root\public\$($Matches[1])"; $type='text/javascript; charset=utf-8' }
 if($f -and (Test-Path $f)){ $body=[IO.File]::ReadAllText($f,$u); if($inject){ $body=$body.Replace('<meta charset="utf-8">','<meta charset="utf-8"><script src="/dev-ws.js"></script>') } }
 if($null -eq $body){ $c.Response.StatusCode=404; $body='' }
 $b=$u.GetBytes($body); $c.Response.ContentType=$type; $c.Response.Headers.Add('Cache-Control','no-store'); $c.Response.OutputStream.Write($b,0,$b.Length)
}catch{}finally{ try{$c.Response.Close()}catch{} } }
