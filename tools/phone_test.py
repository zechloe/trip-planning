"""Drives the app on a test phone through its own screens. Uses made-up data only."""
import json, re, subprocess, sys, time, urllib.request
import websocket

PKG = 'app.tripplanning'
failed = []


def adb(*a):
    return subprocess.run(['adb', *a], capture_output=True, text=True, errors='replace').stdout


def check(name, ok, extra=''):
    print(('ok   ' if ok else 'FAIL ') + name, extra, flush=True)
    if not ok:
        failed.append(name)


class Page:
    def __init__(self):
        for _ in range(60):
            m = re.search(r'webview_devtools_remote_\d+', adb('shell', 'cat', '/proc/net/unix'))
            if m:
                adb('forward', 'tcp:9222', 'localabstract:' + m[0])
                try:
                    pages = json.load(urllib.request.urlopen('http://127.0.0.1:9222/json', timeout=10))
                    self.ws = websocket.create_connection(pages[0]['webSocketDebuggerUrl'], timeout=30, suppress_origin=True)
                    self.n = 0
                    for _ in range(30):
                        if self('typeof S === "object" && typeof handleBack === "function"'):
                            return
                        time.sleep(1)
                except Exception as e:
                    print('waiting:', e)
            time.sleep(2)
        sys.exit('The app screen never appeared')

    def __call__(self, js):
        self.n += 1
        self.ws.send(json.dumps({'id': self.n, 'method': 'Runtime.evaluate', 'params': {'expression': js, 'returnByValue': True}}))
        while True:
            r = json.loads(self.ws.recv())
            if r.get('id') == self.n:
                if 'exceptionDetails' in r['result']:
                    raise RuntimeError(r['result']['exceptionDetails'].get('exception', {}).get('description'))
                return r['result']['result'].get('value')


def launch():
    adb('shell', 'am', 'start', '-W', '-n', PKG + '/.MainActivity')
    time.sleep(3)
    return Page()


def notes():
    return adb('shell', 'dumpsys', 'notification', '--noredact')


def front():
    return ' '.join(l for l in adb('shell', 'dumpsys', 'activity', 'activities').splitlines() if 'ResumedActivity' in l)


adb('install', '-r', '-g', 'app/build/outputs/apk/debug/app-debug.apk')
adb('logcat', '-c')
p = launch()
check('starts empty', p('S.trips.length === 0 && S.docs.length === 0 && S.links.length === 1'))
check('permissions read', p('JSON.parse(App.perms()).alarm'), p('App.perms()'))
p("A.newTrip('');N.name='Test Trip';N.tags=['Flying'];A.nSave()")
p("A.book('');document.querySelector('#bn').value='Out';A.bSave()")
p("document.querySelector('#fready').value=60;document.querySelector('#ftravel').value=45;A.fSave()")
time.sleep(2)
check('alarms set for the trip', adb('shell', 'dumpsys', 'alarm').count(PKG) > 3)

# two reminders of our own, due in about a minute
due = "(()=>{const d=new Date(Date.now()+70000);return {trip:'',date:ymd(d),time:hm(d),repeat:'once',note:'',snooze:'5',on:true}})()"
p(f"S.rems.push({{...{due},id:'f1',name:'Full Test',style:'full',sound:'default'}},{{...{due},id:'p1',name:'Pop Test',style:'pop',sound:'silent'}});draw()")
time.sleep(2)
adb('shell', 'input', 'keyevent', 'HOME')
adb('shell', 'input', 'keyevent', 'SLEEP')
time.sleep(100)
n = notes()
check('full-screen reminder rang', 'Full Test' in n)
check('pop-up reminder rang', 'Pop Test' in n)
check('alarm screen opened over the lock screen', 'AlarmActivity' in front(), front())
adb('shell', 'input', 'keyevent', 'WAKEUP')
adb('shell', 'wm', 'dismiss-keyguard')
time.sleep(2)

# press Snooze on the alarm screen
def tap(label):
    adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml')
    ui = adb('shell', 'cat', '/sdcard/ui.xml')
    m = re.search(r'text="%s"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' % label, ui)
    if m:
        a = list(map(int, m.groups()))
        adb('shell', 'input', 'tap', str((a[0] + a[2]) // 2), str((a[1] + a[3]) // 2))
    return bool(m)


check('snooze button found', tap('Snooze'))
time.sleep(3)
check('snoozed alarm stopped', 'Full Test' not in notes())
check('snooze kept', 'f1' in adb('shell', 'run-as', PKG, 'cat', 'shared_prefs/alarms.xml').split('name="snoozed"')[-1].split('</string>')[0])

# change of time zone, then a restart: everything is still there
adb('shell', 'cmd', 'alarm', 'set-timezone', 'America/Vancouver')
time.sleep(3)
check('alarms still set after time zone change', adb('shell', 'dumpsys', 'alarm').count(PKG) > 3)
adb('shell', 'am', 'force-stop', PKG)
p = launch()
check('data kept after restart', p('S.trips.length === 1 && S.rems.length === 2'))

# press and hold with a real finger, then the phone's back button
p("nav=[{s:'home'}];draw();go('trips')")
time.sleep(1)
box = p("(()=>{const r=document.querySelector('[data-menu]').getBoundingClientRect();return [(r.x+r.width/2)*devicePixelRatio,(r.y+r.height/2)*devicePixelRatio]})()")
adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml')
top = re.search(r'class="android.webkit.WebView"[^>]*bounds="\[(\d+),(\d+)\]', adb('shell', 'cat', '/sdcard/ui.xml'))
x, y = box[0] + int(top[1]), box[1] + int(top[2])
adb('shell', 'input', 'swipe', str(int(x)), str(int(y)), str(int(x)), str(int(y)), '900')
time.sleep(1)
check('press and hold selects and opens the menu', p('!!SEL && !!document.querySelector("#pop")'))
adb('shell', 'input', 'keyevent', 'BACK')
time.sleep(1)
check('back closes selecting', p('!SEL && !document.querySelector("#pop") && cur().s === "trips"'))
adb('shell', 'input', 'keyevent', 'BACK')
time.sleep(1)
check('back goes home', p('cur().s === "home"'))

# the phone's own pickers and share sheet open
for name, js in [('file picker', 'App.pickFile()'), ('folder picker', 'App.pickFolder()'), ('share sheet', "App.shareText('test')")]:
    p(js)
    time.sleep(4)
    f = front()
    check(name + ' opens', PKG + '/' not in f, f)
    for _ in range(3):
        adb('shell', 'input', 'keyevent', 'BACK')
        time.sleep(1)
        if PKG + '/.MainActivity' in front():
            break
    else:
        adb('shell', 'am', 'start', '-n', PKG + '/.MainActivity')
        time.sleep(2)

check('app still answering', p('S.trips.length === 1'))
log = adb('logcat', '-d')
bad = [l for l in log.splitlines() if 'FATAL EXCEPTION' in l or ('chromium' in l and 'Uncaught' in l) or ('AndroidRuntime' in l and PKG in l)]
check('no crashes or script errors', not bad, '\n'.join(bad[:20]))
if failed:
    print(log[-6000:])
    sys.exit('Failed: ' + ', '.join(failed))
