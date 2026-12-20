"""Desktop test server: serves the app root and stubs the Tizen/webapis globals a TV provides.

    python test/serve.py        then open http://localhost:8765/

Not packaged (excluded in the build-web command). shortcut: stubs only what tizen.js calls; a real TV or emulator is still the final test.
"""
import http.server
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STUB = b"""<script>
// jellyfin-web parses "Tizen x.y" from the user agent once it sees window.tizen
Object.defineProperty(navigator, 'userAgent', { get: function () {
  return 'Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.5) AppleWebKit/537.36 (KHTML, like Gecko) 85.0.4183.93/6.5 TV Safari/537.36'; } });
window.tizen = {
  application: { getCurrentApplication: function () { return { appInfo: { version: '1.0.0' }, exit: function () { console.log('exit'); } }; } },
  systeminfo: { getPropertyValue: function (p, cb) { cb({ resolutionWidth: 1920, resolutionHeight: 1080 }); } },
  tvinputdevice: { registerKey: function () {}, unregisterKey: function () {} }
};
window.webapis = { productinfo: { isUdPanelSupported: function () { return true; } } };
</script>"""


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def do_GET(self):
        page = {"/": "index.html", "/index.html": "index.html", "/www/": "www/index.html", "/www/index.html": "www/index.html"}.get(self.path.split("?")[0])
        if page:
            body = open(os.path.join(ROOT, page), "rb").read().replace(b"<head>", b"<head>" + STUB, 1)
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            super().do_GET()


if __name__ == "__main__":
    http.server.ThreadingHTTPServer(("127.0.0.1", 8765), Handler).serve_forever()
