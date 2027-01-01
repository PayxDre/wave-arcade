// Wave Arcade link: serves the game on the home network and passes body
// positions from the phone to the TV. Video never leaves the phone.
package main

import (
	"bytes"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/tls"
	"crypto/x509"
	"crypto/x509/pkix"
	"embed"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"io"
	"log"
	"math/big"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

//go:embed web/*.gz web/awake.mp4
var web embed.FS

type client struct {
	c    *websocket.Conn
	send chan []byte
}

func (c *client) push(b []byte) { // drop old positions rather than fall behind
	select {
	case c.send <- b:
	default:
		select {
		case <-c.send:
		default:
		}
		select {
		case c.send <- b:
		default:
		}
	}
}

func (c *client) writer() {
	ping := time.NewTicker(5 * time.Second)
	defer ping.Stop()
	defer c.c.Close()
	for {
		select {
		case b, ok := <-c.send:
			if !ok {
				return
			}
			c.c.SetWriteDeadline(time.Now().Add(4 * time.Second))
			if c.c.WriteMessage(websocket.TextMessage, b) != nil {
				return
			}
		case <-ping.C:
			if c.c.WriteControl(websocket.PingMessage, nil, time.Now().Add(4*time.Second)) != nil {
				return
			}
		}
	}
}

type hub struct {
	sync.Mutex
	tvs      map[*client]bool
	phone    *client
	want     int
	lastPost time.Time
	posting  bool
}

var h = &hub{tvs: map[*client]bool{}, want: 1}

func (h *hub) phones() int {
	if h.phone != nil || h.posting {
		return 1
	}
	return 0
}
func (h *hub) tell() { // call while locked
	m := []byte(fmt.Sprintf(`{"phones":%d}`, h.phones()))
	for t := range h.tvs {
		t.push(m)
	}
	h.tellPhone()
}
func (h *hub) state() []byte { return []byte(fmt.Sprintf(`{"n":%d,"tvs":%d}`, h.want, len(h.tvs))) }
func (h *hub) tellPhone() {
	if h.phone != nil {
		h.phone.push(h.state())
	}
}
func (h *hub) pose(b []byte) {
	if !json.Valid(b) {
		return
	}
	for t := range h.tvs {
		t.push(b)
	}
}

// Only pages served by this program may connect
var up = websocket.Upgrader{CheckOrigin: func(r *http.Request) bool {
	o := r.Header.Get("Origin")
	return strings.TrimPrefix(strings.TrimPrefix(o, "https://"), "http://") == r.Host
}}

func open(w http.ResponseWriter, r *http.Request, buf int) *client {
	c, err := up.Upgrade(w, r, nil)
	if err != nil {
		return nil
	}
	c.SetReadLimit(16384)
	c.SetReadDeadline(time.Now().Add(15 * time.Second))
	c.SetPongHandler(func(string) error { return c.SetReadDeadline(time.Now().Add(15 * time.Second)) })
	k := &client{c, make(chan []byte, buf)}
	go k.writer()
	return k
}

func tvSocket(w http.ResponseWriter, r *http.Request) {
	k := open(w, r, 4)
	if k == nil {
		return
	}
	h.Lock()
	h.tvs[k] = true
	h.tell()
	h.Unlock()
	fmt.Println("TV screen connected")
	for {
		_, b, err := k.c.ReadMessage()
		if err != nil {
			break
		}
		var m struct{ N int }
		if json.Unmarshal(b, &m) == nil && m.N >= 1 && m.N <= 6 {
			h.Lock()
			h.want = m.N
			if h.phone != nil && len(b) < 1000 { // clock checks and TV health go straight through
				h.phone.push(b)
			}
			h.Unlock()
		}
	}
	h.Lock()
	delete(h.tvs, k)
	close(k.send)
	h.tell()
	h.Unlock()
	fmt.Println("TV screen disconnected")
}

func phoneSocket(w http.ResponseWriter, r *http.Request) {
	k := open(w, r, 4)
	if k == nil {
		return
	}
	h.Lock()
	if old := h.phone; old != nil { // newest phone wins
		old.c.WriteControl(websocket.CloseMessage, websocket.FormatCloseMessage(4001, "replaced"), time.Now().Add(time.Second))
	}
	h.phone = k
	h.tell()
	h.Unlock()
	fmt.Println("Phone connected")
	for {
		_, b, err := k.c.ReadMessage()
		if err != nil {
			break
		}
		k.c.SetReadDeadline(time.Now().Add(15 * time.Second))
		h.Lock()
		if h.phone == k {
			h.pose(b)
		}
		h.Unlock()
	}
	h.Lock()
	if h.phone == k {
		h.phone = nil
		h.tell()
	}
	close(k.send)
	h.Unlock()
	fmt.Println("Phone disconnected")
}

func posePost(w http.ResponseWriter, r *http.Request) { // for phones that refuse the socket
	o := strings.TrimPrefix(r.Header.Get("Origin"), "https://")
	if r.Method != "POST" || o != r.Host {
		http.Error(w, "no", 403)
		return
	}
	b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 16384))
	if err != nil {
		return
	}
	h.Lock()
	defer h.Unlock()
	h.lastPost = time.Now()
	if !h.posting {
		h.posting = true
		h.tell()
	}
	h.pose(b)
	w.Header().Set("Content-Type", "application/json")
	w.Write(h.state())
}

func addresses() (string, []string) {
	main, others := "", []string{}
	if c, err := net.Dial("udp", "192.0.2.1:9"); err == nil { // picks the active network; sends nothing
		main = c.LocalAddr().(*net.UDPAddr).IP.String()
		c.Close()
	}
	as, _ := net.InterfaceAddrs()
	for _, a := range as {
		if n, ok := a.(*net.IPNet); ok && n.IP.To4() != nil && n.IP.IsPrivate() {
			s := n.IP.String()
			if main == "" || !net.ParseIP(main).IsPrivate() {
				main = s
			}
			if s != main {
				others = append(others, s)
			}
		}
	}
	if main == "" {
		main = "127.0.0.1"
	}
	return main, others
}

// The phone only shares its camera on an https page, so make a certificate for this computer.
func certificate(ips []string) (tls.Certificate, error) {
	dir, _ := os.UserConfigDir()
	file := filepath.Join(dir, "WaveArcade", "certificate.pem")
	if b, err := os.ReadFile(file); err == nil {
		if c, err := tls.X509KeyPair(b, b); err == nil {
			if x, err := x509.ParseCertificate(c.Certificate[0]); err == nil && time.Until(x.NotAfter) > 48*time.Hour && x.VerifyHostname(ips[0]) == nil {
				return c, nil
			}
		}
	}
	key, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		return tls.Certificate{}, err
	}
	n, _ := rand.Int(rand.Reader, new(big.Int).Lsh(big.NewInt(1), 120))
	t := &x509.Certificate{SerialNumber: n, Subject: pkix.Name{CommonName: "Wave Arcade"}, NotBefore: time.Now().Add(-24 * time.Hour), NotAfter: time.Now().Add(390 * 24 * time.Hour),
		KeyUsage: x509.KeyUsageDigitalSignature, ExtKeyUsage: []x509.ExtKeyUsage{x509.ExtKeyUsageServerAuth}, DNSNames: []string{"localhost"}}
	for _, s := range append(ips, "127.0.0.1") {
		t.IPAddresses = append(t.IPAddresses, net.ParseIP(s))
	}
	der, err := x509.CreateCertificate(rand.Reader, t, t, &key.PublicKey, key)
	if err != nil {
		return tls.Certificate{}, err
	}
	kb, err := x509.MarshalECPrivateKey(key)
	if err != nil {
		return tls.Certificate{}, err
	}
	b := append(pem.EncodeToMemory(&pem.Block{Type: "CERTIFICATE", Bytes: der}), pem.EncodeToMemory(&pem.Block{Type: "EC PRIVATE KEY", Bytes: kb})...)
	os.MkdirAll(filepath.Dir(file), 0o700)
	os.WriteFile(file, b, 0o600)
	return tls.X509KeyPair(b, b)
}

func page(name string) http.HandlerFunc { // every browser that can run the game accepts gzip
	z, err := web.ReadFile("web/" + name + ".gz")
	if err != nil {
		log.Fatal(err)
	}
	return func(w http.ResponseWriter, r *http.Request) {
		kind := "text/html; charset=utf-8"
		if strings.HasSuffix(name, ".bin") {
			kind = "application/octet-stream"
		}
		w.Header().Set("Content-Type", kind)
		w.Header().Set("Cache-Control", "no-cache")
		w.Header().Set("Content-Encoding", "gzip")
		w.Write(z)
	}
}

// A quiet video that keeps the TV from starting its screen saver. TVs ask for it in pieces
func awake(w http.ResponseWriter, r *http.Request) {
	b, err := web.ReadFile("web/awake.mp4")
	if err != nil {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", "video/mp4")
	http.ServeContent(w, r, "awake.mp4", time.Time{}, bytes.NewReader(b))
}

func listen(ports ...int) (net.Listener, int) {
	for _, p := range ports {
		if l, err := net.Listen("tcp", fmt.Sprintf(":%d", p)); err == nil {
			return l, p
		}
	}
	return nil, 0
}

func fail(s string) {
	fmt.Println("\n" + s + "\nPress Enter to close.")
	fmt.Scanln()
	os.Exit(1)
}

func main() {
	fmt.Println("Starting Wave Arcade...")
	ip, others := addresses()
	cert, err := certificate(append([]string{ip}, others...))
	if err != nil {
		fail("Could not prepare the secure page: " + err.Error())
	}
	// High ports avoid clashing with other programs and need no administrator rights
	tvL, tvP := listen(8080, 8090, 8888, 18080)
	phL, phP := listen(8443, 9443, 18443)
	if tvL == nil || phL == nil {
		fail("The network ports are busy. Is Wave Arcade already running?")
	}
	info := func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]any{"tv": fmt.Sprintf("http://%s:%d/", ip, tvP), "phone": fmt.Sprintf("https://%s:%d/", ip, phP), "others": others})
	}
	only := func(path string, f http.HandlerFunc) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			if r.URL.Path != path {
				http.NotFound(w, r)
				return
			}
			f(w, r)
		}
	}
	tv, ph := http.NewServeMux(), http.NewServeMux()
	tv.HandleFunc("/", only("/", page("tv.html")))
	tv.HandleFunc("/setup", page("setup.html"))
	tv.HandleFunc("/people.bin", page("people.bin"))
	tv.HandleFunc("/art.bin", page("art.bin"))
	tv.HandleFunc("/info", info)
	tv.HandleFunc("/awake.mp4", awake)
	tv.HandleFunc("/tv", tvSocket)
	ph.HandleFunc("/", only("/", page("phone.html")))
	ph.HandleFunc("/play", page("play.html"))
	ph.HandleFunc("/phone", phoneSocket)
	ph.HandleFunc("/pose", posePost)
	go func() { // notice when a phone using plain requests goes quiet
		for range time.Tick(time.Second) {
			h.Lock()
			if h.posting && time.Since(h.lastPost) > 4*time.Second {
				h.posting = false
				h.tell()
			}
			h.Unlock()
		}
	}()
	quiet := log.New(io.Discard, "", 0)
	go (&http.Server{Handler: tv, ReadHeaderTimeout: 10 * time.Second, ErrorLog: quiet}).Serve(tvL)
	fmt.Printf("\n  On the TV's web browser, open:   http://%s:%d\n  On the phone, open:              https://%s:%d\n\n  Keep this window open while you play. Close it to stop.\n\n", ip, tvP, ip, phP)
	if len(os.Args) < 2 || os.Args[1] != "--no-browser" {
		u := fmt.Sprintf("http://localhost:%d/setup", tvP)
		switch runtime.GOOS {
		case "windows":
			exec.Command("rundll32", "url.dll,FileProtocolHandler", u).Start()
		case "darwin":
			exec.Command("open", u).Start()
		default:
			exec.Command("xdg-open", u).Start()
		}
	}
	s := &http.Server{Handler: ph, ReadHeaderTimeout: 10 * time.Second, ErrorLog: quiet, TLSConfig: &tls.Config{Certificates: []tls.Certificate{cert}, NextProtos: []string{"http/1.1"}}}
	if err := s.ServeTLS(phL, "", ""); err != nil {
		fail(err.Error())
	}
}
