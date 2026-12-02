// Safe Gamer PC Check: a small local app that reads your Windows security settings and tells you,
// in plain English, what's protecting you and what to turn on. It only READS your settings and
// opens Windows' own settings pages for you to change things yourself — it never changes anything.
//
// It serves a page on 127.0.0.1 (your machine only), never the internet, and nothing is sent anywhere.
//
// Build (Windows):  go build -o SafeGamerCheck.exe
// Cross-build:      GOOS=windows GOARCH=amd64 go build -o SafeGamerCheck.exe
package main

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"os/exec"
	"runtime"
	"strings"
	"time"
)

// A single security check result shown as a card.
type Check struct {
	ID     string `json:"id"`
	Title  string `json:"title"`
	Status string `json:"status"` // good | warn | bad | info | unknown
	Detail string `json:"detail"`
	Fix    string `json:"fix"`    // plain-English what to do
	Open   string `json:"open"`   // allow-list key for a Windows settings page, or ""
}

var token string

func main() {
	token = randomToken()

	ln, err := net.Listen("tcp", "127.0.0.1:0") // any free port, localhost only
	if err != nil {
		fmt.Println("Could not start:", err)
		return
	}
	addr := ln.Addr().(*net.TCPAddr)
	url := fmt.Sprintf("http://127.0.0.1:%d/?t=%s", addr.Port, token)

	mux := http.NewServeMux()
	mux.HandleFunc("/", pageHandler)
	mux.HandleFunc("/app.js", jsHandler)
	mux.HandleFunc("/api/checks", checksHandler)
	mux.HandleFunc("/api/open", openHandler)

	fmt.Println("Safe Gamer PC Check is running.")
	fmt.Println("If your browser didn't open, paste this into it:")
	fmt.Println("   " + url)
	fmt.Println("Leave this window open while you use it. Close it when you're done.")

	go func() { time.Sleep(600 * time.Millisecond); openBrowser(url) }()
	_ = http.Serve(ln, secureHeaders(mux))
}

func randomToken() string {
	b := make([]byte, 16)
	_, _ = rand.Read(b)
	return hex.EncodeToString(b)
}

// Apply the same security headers the web app uses. Belt and braces for a local page.
func secureHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; base-uri 'self'; object-src 'none'; frame-ancestors 'none'")
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "DENY")
		h.Set("Referrer-Policy", "no-referrer")
		h.Set("Cache-Control", "no-store")
		next.ServeHTTP(w, r)
	})
}

func checkToken(r *http.Request) bool { return r.URL.Query().Get("t") == token }

func pageHandler(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path != "/" {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	fmt.Fprint(w, pageHTML)
}

func jsHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
	fmt.Fprint(w, appJS)
}

func checksHandler(w http.ResponseWriter, r *http.Request) {
	if !checkToken(r) {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}
	checks := runChecks()
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	_ = json.NewEncoder(w).Encode(map[string]any{"os": runtime.GOOS, "checks": checks})
}

// Open one of a fixed list of Windows settings pages so the user can change a setting themselves.
// Only these exact targets are allowed; nothing else can be launched.
var openTargets = map[string]string{
	"security": "windowsdefender:",
	"firewall": "ms-settings:windowsdefender",
	"updates":  "ms-settings:windowsupdate",
	"uac":      "UserAccountControlSettings.exe",
}

func openHandler(w http.ResponseWriter, r *http.Request) {
	if !checkToken(r) {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}
	target := r.URL.Query().Get("target")
	cmdStr, ok := openTargets[target]
	if !ok {
		http.Error(w, "unknown target", http.StatusBadRequest)
		return
	}
	if runtime.GOOS == "windows" {
		if strings.HasSuffix(cmdStr, ".exe") {
			_ = exec.Command("cmd", "/c", "start", "", cmdStr).Start()
		} else {
			_ = exec.Command("cmd", "/c", "start", "", cmdStr).Start()
		}
	}
	w.WriteHeader(http.StatusNoContent)
}

func openBrowser(url string) {
	switch runtime.GOOS {
	case "windows":
		_ = exec.Command("cmd", "/c", "start", "", url).Start()
	case "darwin":
		_ = exec.Command("open", url).Start()
	default:
		_ = exec.Command("xdg-open", url).Start()
	}
}

// ---- the checks ----

func runChecks() []Check {
	if runtime.GOOS != "windows" {
		return demoChecks()
	}
	return []Check{
		checkDefender(),
		checkFirewall(),
		checkUpdates(),
		checkUAC(),
		checkAdmin(),
	}
}

// Run a short PowerShell command and return its trimmed output.
func ps(script string) (string, error) {
	out, err := exec.Command("powershell", "-NoProfile", "-NonInteractive", "-Command", script).Output()
	return strings.TrimSpace(string(out)), err
}

func checkDefender() Check {
	c := Check{ID: "defender", Title: "Antivirus (Windows Defender)", Open: "security"}
	out, err := ps("$s=Get-MpComputerStatus; \"$($s.RealTimeProtectionEnabled)|$($s.AntivirusEnabled)|$($s.AntivirusSignatureAge)\"")
	if err != nil || out == "" {
		// Maybe a third-party antivirus is in charge; ask the Security Center.
		av, _ := ps("(Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty displayName)")
		if av != "" {
			c.Status, c.Detail = "info", "Your antivirus is: "+av+". Make sure it's up to date and real-time protection is on."
			return c
		}
		c.Status, c.Detail, c.Fix = "unknown", "Couldn't read your antivirus status.", "Open Windows Security and check that Virus & threat protection is on."
		return c
	}
	parts := strings.Split(out, "|")
	rt := len(parts) > 0 && strings.EqualFold(parts[0], "True")
	switch {
	case rt:
		age := ""
		if len(parts) > 2 {
			age = " Signatures last updated about " + parts[2] + " day(s) ago."
		}
		c.Status, c.Detail = "good", "Real-time protection is ON."+age
	default:
		c.Status, c.Detail, c.Fix = "bad", "Real-time protection is OFF. Your PC isn't being actively protected.", "Open Windows Security > Virus & threat protection and turn real-time protection back on. Never leave it off to run a 'cheat' or cracked game."
	}
	return c
}

func checkFirewall() Check {
	c := Check{ID: "firewall", Title: "Firewall", Open: "firewall"}
	out, err := ps("(Get-NetFirewallProfile | Where-Object {$_.Enabled -eq $false} | Measure-Object).Count")
	if err != nil || out == "" {
		c.Status, c.Detail, c.Fix = "unknown", "Couldn't read your firewall status.", "Open Windows Security > Firewall & network protection and make sure it's on for all networks."
		return c
	}
	if out == "0" {
		c.Status, c.Detail = "good", "The firewall is ON for all network types."
	} else {
		c.Status, c.Detail, c.Fix = "bad", "The firewall is OFF for "+out+" network profile(s).", "Open Windows Security > Firewall & network protection and switch it on for every network."
	}
	return c
}

func checkUpdates() Check {
	c := Check{ID: "updates", Title: "Windows updates", Open: "updates"}
	out, err := ps("$d=(Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 1).InstalledOn; if($d){[int]((Get-Date)-$d).TotalDays}else{'?'}")
	if err != nil || out == "" || out == "?" {
		c.Status, c.Detail, c.Fix = "info", "Couldn't tell when you last updated.", "Open Settings > Windows Update and click Check for updates."
		return c
	}
	days := atoiSafe(out)
	switch {
	case days <= 45:
		c.Status, c.Detail = "good", "An update was installed about "+out+" day(s) ago — you're keeping current."
	case days <= 120:
		c.Status, c.Detail, c.Fix = "warn", "Your last update was about "+out+" day(s) ago.", "Open Settings > Windows Update and check for updates. Most updates are security fixes."
	default:
		c.Status, c.Detail, c.Fix = "bad", "It's been about "+out+" day(s) since an update. That can leave known holes open.", "Open Settings > Windows Update, install everything, and turn on automatic updates."
	}
	return c
}

func checkUAC() Check {
	c := Check{ID: "uac", Title: "User Account Control (UAC)", Open: "uac"}
	out, err := ps("(Get-ItemProperty 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System' -Name EnableLUA).EnableLUA")
	if err != nil || out == "" {
		c.Status, c.Detail = "unknown", "Couldn't read your UAC setting."
		return c
	}
	if out == "1" {
		c.Status, c.Detail = "good", "UAC is ON — Windows asks before programs make big changes. This stops a lot of silent installs."
	} else {
		c.Status, c.Detail, c.Fix = "bad", "UAC is OFF — programs can make changes without asking you.", "Open User Account Control settings and move the slider up to at least the default (notify)."
	}
	return c
}

func checkAdmin() Check {
	c := Check{ID: "admin", Title: "Everyday account type"}
	out, err := ps("([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltinRole]::Administrator)")
	if err != nil || out == "" {
		c.Status, c.Detail = "unknown", "Couldn't tell what kind of account you're using."
		return c
	}
	if strings.EqualFold(out, "True") {
		c.Status, c.Detail, c.Fix = "info", "You're running as an administrator right now.", "For everyday use, a Standard account is safer — if malware runs, it can do far less damage. Many people keep one admin account and use a standard one day to day."
	} else {
		c.Status, c.Detail = "good", "You're running as a standard user — a safer setup for everyday use."
	}
	return c
}

func demoChecks() []Check {
	return []Check{
		{ID: "info", Title: "This is a preview", Status: "info",
			Detail: "The real checks read your Windows security settings and only run on Windows. On this system they're shown as a preview so you can see the layout.", Fix: ""},
		{ID: "defender", Title: "Antivirus (Windows Defender)", Status: "good", Detail: "On Windows, this shows whether real-time protection is on.", Open: "security"},
		{ID: "firewall", Title: "Firewall", Status: "good", Detail: "On Windows, this shows whether the firewall is on for all networks.", Open: "firewall"},
		{ID: "updates", Title: "Windows updates", Status: "warn", Detail: "On Windows, this shows how recently you updated.", Open: "updates"},
		{ID: "uac", Title: "User Account Control (UAC)", Status: "good", Detail: "On Windows, this shows whether UAC is on.", Open: "uac"},
	}
}

func atoiSafe(s string) int {
	n := 0
	for _, r := range s {
		if r < '0' || r > '9' {
			return n
		}
		n = n*10 + int(r-'0')
	}
	return n
}
