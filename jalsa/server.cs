// Jalsa local server: serves the pages and relays messages between the TV page and the phones.
// All game logic lives in tv.html. C# 5 only (built with the csc.exe that ships with Windows).
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;

class Client { public BlockingCollection<string> Q = new BlockingCollection<string>(); }

static class Jalsa
{
    static readonly ConcurrentDictionary<string, Client> clients = new ConcurrentDictionary<string, Client>();
    static readonly ConcurrentDictionary<string, string> last = new ConcurrentDictionary<string, string>();
    static readonly string dir = AppDomain.CurrentDomain.BaseDirectory;
    static readonly UTF8Encoding utf8 = new UTF8Encoding(false);
    static int port, open;

    static void Main(string[] args)
    {
        TcpListener srv = null;
        for (port = 8080; port < 8100; port++)
        {
            try { srv = new TcpListener(IPAddress.Any, port); srv.ExclusiveAddressUse = true; srv.Start(); break; }
            catch (SocketException) { srv = null; }
        }
        if (srv == null) { Console.WriteLine("No free port between 8080 and 8099."); return; }
        string tv = "http://localhost:" + port + "/tv";
        Console.WriteLine("Jalsa is running. TV page: " + tv);
        foreach (string a in Addresses()) Console.WriteLine("Phones: " + a);
        Console.WriteLine("Close this window to stop the game.");
        if (!args.Contains("--no-browser")) { try { System.Diagnostics.Process.Start(tv); } catch (Exception) { } }
        while (true)
        {
            TcpClient c = srv.AcceptTcpClient();
            if (Interlocked.Increment(ref open) > 200) { Interlocked.Decrement(ref open); c.Close(); continue; }
            Thread t = new Thread(delegate()
            {
                try { using (c) Handle(c); } catch (Exception) { }
                finally { Interlocked.Decrement(ref open); }
            }, 256 * 1024);
            t.IsBackground = true; t.Start();
        }
    }

    static List<string> Addresses()
    {
        var found = new List<KeyValuePair<int, string>>();
        foreach (NetworkInterface n in NetworkInterface.GetAllNetworkInterfaces())
        {
            if (n.OperationalStatus != OperationalStatus.Up || n.NetworkInterfaceType == NetworkInterfaceType.Loopback) continue;
            IPInterfaceProperties p = n.GetIPProperties();
            bool gate = p.GatewayAddresses.Any(g => g.Address.AddressFamily == AddressFamily.InterNetwork && !g.Address.Equals(IPAddress.Any));
            bool real = n.NetworkInterfaceType == NetworkInterfaceType.Wireless80211 || n.NetworkInterfaceType == NetworkInterfaceType.Ethernet;
            foreach (UnicastIPAddressInformation u in p.UnicastAddresses)
            {
                if (u.Address.AddressFamily != AddressFamily.InterNetwork) continue;
                string ip = u.Address.ToString();
                if (ip.StartsWith("169.254.")) continue;
                found.Add(new KeyValuePair<int, string>((gate ? 0 : 2) + (real ? 0 : 1), "http://" + ip + ":" + port));
            }
        }
        return found.OrderBy(f => f.Key).Select(f => f.Value).ToList();
    }

    static string ReadLine(Stream s)
    {
        var b = new StringBuilder();
        for (int i = 0; i < 8192; i++)
        {
            int c = s.ReadByte();
            if (c < 0 || c == '\n') return b.ToString().TrimEnd('\r');
            b.Append((char)c);
        }
        throw new IOException("line too long");
    }

    static void Handle(TcpClient c)
    {
        c.NoDelay = true; c.ReceiveTimeout = 15000; c.SendTimeout = 15000;
        bool local = IPAddress.IsLoopback(((IPEndPoint)c.Client.RemoteEndPoint).Address);
        Stream s = new BufferedStream(c.GetStream(), 16384);
        string[] req = ReadLine(s).Split(' ');
        if (req.Length < 2) return;
        int len = 0; string host = "", origin = "";
        for (int i = 0; i < 100; i++)
        {
            string h = ReadLine(s);
            if (h.Length == 0) break;
            int k = h.IndexOf(':'); if (k < 0) continue;
            string name = h.Substring(0, k).ToLowerInvariant(), val = h.Substring(k + 1).Trim();
            if (name == "content-length") int.TryParse(val, out len);
            if (name == "host") host = val;
            if (name == "origin") origin = val;
        }
        // Only an address or localhost is a valid host, so another website cannot reach the game through the browser.
        if (!Regex.IsMatch(host, @"^(localhost|\d+\.\d+\.\d+\.\d+)(:\d+)?$")) { Send(s, "403 Forbidden", "text/plain", "bad host"); return; }
        if (origin != "" && origin != "http://" + host) { Send(s, "403 Forbidden", "text/plain", "bad origin"); return; }
        if (len < 0 || len > (local ? 4000000 : 4000)) { Send(s, "413 Too Large", "text/plain", ""); return; }

        string[] parts = req[1].Split(new[] { '?' }, 2);
        string path = parts[0], id = "";
        if (parts.Length > 1) { Match m = Regex.Match(parts[1], @"(?:^|&)id=([a-z0-9]{2,40})(?:&|$)"); if (m.Success) id = m.Groups[1].Value; }

        if (req[0] == "GET")
        {
            if (path == "/") { Page(s, "phone.html", "text/html"); return; }
            if (path == "/sfx.js") { Page(s, "sfx.js", "text/javascript"); return; }
            if (path == "/content.js" || path == "/content2.js" || path == "/games.js") { if (local) Page(s, path.Substring(1), "text/javascript"); else Send(s, "403 Forbidden", "text/plain", ""); return; }
            if (path == "/tv") { if (local) Page(s, "tv.html", "text/html"); else Send(s, "403 Forbidden", "text/plain", ""); return; }
            if (path == "/info" && local) { Send(s, "200 OK", "application/json", "[" + string.Join(",", Addresses().Select(a => "\"" + a + "\"")) + "]"); return; }
            if (path == "/ev" && id != "" && (id != "tv" || local))
            {
                // Pages from an older version of the game: 204 tells the browser to stop reconnecting.
                if (!Regex.IsMatch(parts[1], @"(^|&)v=3(&|$)")) { Send(s, "204 No Content", "text/plain", ""); return; }
                Events(s, id); return;
            }
        }
        if (req[0] == "POST")
        {
            byte[] buf = new byte[len]; int got = 0;
            while (got < len) { int r = s.Read(buf, got, len - got); if (r <= 0) return; got += r; }
            string body = utf8.GetString(buf);
            if (path == "/up" && id != "" && id != "tv" && len < 2000)
            {
                Push("tv", id + " " + body.Replace("\n", " ").Replace("\r", " "));
                Send(s, "204 No Content", "text/plain", ""); return;
            }
            if (path == "/down" && local && parts.Length > 1 && parts[1] == "v=3")
            {
                foreach (string line in body.Split('\n'))
                {
                    int k = line.IndexOf(' '); if (k < 1) continue;
                    string to = line.Substring(0, k), msg = line.Substring(k + 1);
                    if (to == "tv") continue;
                    last[to] = msg; Push(to, msg);
                }
                Send(s, "204 No Content", "text/plain", ""); return;
            }
        }
        Send(s, "404 Not Found", "text/plain", "not found");
    }

    static void Push(string id, string msg) { Client c; if (clients.TryGetValue(id, out c)) c.Q.Add(msg); }

    static void Events(Stream s, string id)
    {
        Client me = new Client();
        Write(s, "HTTP/1.1 200 OK\r\nContent-Type: text/event-stream; charset=utf-8\r\nCache-Control: no-store\r\nConnection: close\r\n\r\nretry: 1000\n\n");
        // The newest page wins. The older one is told to stop, otherwise both keep reconnecting and kick each other out.
        Client old; clients.TryGetValue(id, out old);
        clients[id] = me;
        if (old != null) old.Q.Add(null);
        if (id == "tv") { foreach (string k in clients.Keys) if (k != "tv") me.Q.Add(k + " \"!on\""); }
        else { string l; if (last.TryGetValue(id, out l)) me.Q.Add(l); Push("tv", id + " \"!on\""); }
        try
        {
            while (true)
            {
                string m;
                if (!me.Q.TryTake(out m, 4000)) { Write(s, "event: hb\ndata: 1\n\n"); continue; }
                if (m == null) { Write(s, "data: !bye\n\n"); return; }
                Write(s, "data: " + m + "\n\n");
            }
        }
        finally
        {
            // Remove only our own registration: the phone may already have reconnected.
            if (((ICollection<KeyValuePair<string, Client>>)clients).Remove(new KeyValuePair<string, Client>(id, me)) && id != "tv")
                Push("tv", id + " \"!off\"");
        }
    }

    static void Write(Stream s, string t) { byte[] b = utf8.GetBytes(t); s.Write(b, 0, b.Length); s.Flush(); }
    static void Page(Stream s, string file, string type) { Send(s, "200 OK", type, File.ReadAllText(Path.Combine(dir, file), utf8)); }
    static void Send(Stream s, string status, string type, string body)
    {
        Write(s, "HTTP/1.1 " + status + "\r\nContent-Type: " + type + "; charset=utf-8\r\nContent-Length: " + utf8.GetByteCount(body) +
                 "\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n" + body);
    }
}
