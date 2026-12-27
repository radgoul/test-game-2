# Serves this folder to the browser, on this PC only, and never lets the browser keep old copies.
import http.server, os, socket, sys, threading, webbrowser
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg'}
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
class S(http.server.ThreadingHTTPServer): allow_reuse_address = False
port = next(p for p in range(8600, 8650) if socket.socket().connect_ex(('127.0.0.1', p)))
page = 'index.html' if os.path.exists('index.html') else 'models.html'
url = f'http://127.0.0.1:{port}/{page}'
print('The game is running at', url); print('Close this window when you are done playing.')
if '--quiet' not in sys.argv: threading.Timer(.6, webbrowser.open, [url]).start()
S(('127.0.0.1', port), H).serve_forever()
