import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell, CalendarDays, Check, ChevronDown, Chrome, Cloud, FileText, Folder,
  Grid2X2, Globe2, LockKeyhole, Maximize2, Minus, Monitor, Search, Settings,
  ShieldCheck, Sparkles, StickyNote, Wifi, X, BatteryFull, Volume2,
} from 'lucide-react';

const APPS = [
  { id: 'browser', name: 'ウェブ', icon: Globe2, color: 'blue', hint: 'インターネットを開く' },
  { id: 'files', name: 'ファイル', icon: Folder, color: 'yellow', hint: 'ファイルを見る' },
  { id: 'notes', name: 'メモ', icon: StickyNote, color: 'green', hint: 'メモを書く' },
  { id: 'calendar', name: 'カレンダー', icon: CalendarDays, color: 'red', hint: '今日の予定' },
  { id: 'settings', name: '設定', icon: Settings, color: 'gray', hint: 'デスクトップを設定' },
];
const read = (key, fallback = '') => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };

export default function App() {
  const [openApps, setOpenApps] = useState([]);
  const [active, setActive] = useState('');
  const [launcher, setLauncher] = useState(false);
  const [quick, setQuick] = useState(false);
  const [search, setSearch] = useState('');
  const [clock, setClock] = useState(new Date());
  const [note, setNote] = useState(() => read('yuitoos:note'));
  const [wallpaper, setWallpaper] = useState(() => read('yuitoos:wallpaper', 'sky'));
  const [url, setUrl] = useState('https://www.google.com');
  const [brightness, setBrightness] = useState(true);
  const [wifi, setWifi] = useState(true);

  useEffect(() => { const timer = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => { try { localStorage.setItem('yuitoos:note', note); } catch {} }, [note]);
  const filtered = useMemo(() => APPS.filter((app) => app.name.includes(search.trim())), [search]);

  function launch(id) {
    setOpenApps((current) => current.includes(id) ? current : [...current, id]);
    setActive(id); setLauncher(false); setQuick(false); setSearch('');
  }
  function close(id) { setOpenApps((current) => current.filter((item) => item !== id)); setActive((current) => current === id ? '' : current); }
  function toggleWindow(id) { setActive((current) => current === id ? '' : id); setOpenApps((current) => current.includes(id) ? current : [...current, id]); }
  function goToUrl(event) {
    event.preventDefault();
    let target = url.trim();
    if (!/^https?:\/\//i.test(target)) target = `https://${target}`;
    setUrl(target);
    window.open(target, '_blank', 'noopener,noreferrer');
  }
  const currentApp = APPS.find((app) => app.id === active);
  const AppIcon = ({ app, size = 22 }) => <span className={`app-icon ${app.color}`}><app.icon size={size} strokeWidth={1.9} /></span>;

  return <main className={`desktop wallpaper-${wallpaper}`}>
    <header className="topbar">
      <div className="brand"><div className="brand-logo"><Grid2X2 size={18} /></div><strong>YuitoOS</strong><span className="brand-divider"/><span className="workspace-label">デスクトップ</span></div>
      <button className="top-status" onClick={() => setQuick((v) => !v)} aria-label="クイック設定"><Wifi size={16}/><Volume2 size={16}/><BatteryFull size={17}/><span>{clock.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}</span><ChevronDown size={14}/></button>
    </header>

    <section className="desktop-area" onClick={() => { if (launcher) setLauncher(false); if (quick) setQuick(false); }}>
      <div className="desktop-shortcuts">
        {APPS.slice(0, 4).map((app) => <button key={app.id} className="shortcut" onDoubleClick={() => launch(app.id)} onClick={() => launch(app.id)}><AppIcon app={app} size={24}/><span>{app.name}</span></button>)}
      </div>
      <section className="hero-card"><div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> YOUR WEB DESKTOP</span><h1>おかえりなさい。</h1><p>好きなアプリを開いて、今日の作業を始めましょう。</p><button className="primary-button" onClick={() => setLauncher(true)}><Grid2X2 size={17}/> アプリを開く</button></div><div className="hero-art" aria-hidden="true"><div className="sun"/><div className="hill hill-back"/><div className="hill hill-front"/><div className="art-star star-one">✦</div><div className="art-star star-two">✧</div></div></section>
      <div className="desktop-caption"><ShieldCheck size={15}/> データはこのブラウザー内に保存されます</div>

      {openApps.map((id) => {
        const app = APPS.find((item) => item.id === id);
        if (!app) return null;
        return <article key={id} className={`app-window ${active === id ? 'window-active' : ''} window-${id}`} onMouseDown={() => setActive(id)}>
          <header className="window-header"><div className="window-title"><AppIcon app={app} size={17}/><strong>{app.name}</strong></div><div className="window-controls"><button onClick={() => setActive('')} aria-label="最小化"><Minus size={16}/></button><button aria-label="最大化"><Maximize2 size={14}/></button><button onClick={() => close(id)} aria-label="閉じる"><X size={17}/></button></div></header>
          <div className="window-body">
            {id === 'browser' && <><div className="browser-toolbar"><LockKeyhole size={15}/><form onSubmit={goToUrl}><input aria-label="ウェブアドレス" value={url} onChange={(e) => setUrl(e.target.value)}/><button type="submit">開く</button></form></div><div className="browser-welcome"><div className="browser-mark"><Chrome size={35}/></div><h2>ウェブを開く</h2><p>アドレスを入力して、新しいタブで閲覧できます。</p><button className="primary-button" onClick={() => { setUrl('https://www.google.com'); window.open('https://www.google.com', '_blank', 'noopener,noreferrer'); }}>Googleを開く <Globe2 size={16}/></button></div></>}
            {id === 'files' && <div className="file-view"><div className="file-sidebar"><span className="selected"><Folder size={16}/> マイファイル</span><span><Cloud size={16}/> 最近使用したファイル</span></div><div className="file-main"><h2>マイファイル</h2><div className="file-empty"><Folder size={42}/><strong>ここにファイルが表示されます</strong><p>このデスクトップのファイル機能は準備中です。</p></div></div></div>}
            {id === 'notes' && <div className="notes-view"><div className="notes-meta"><StickyNote size={16}/> このブラウザーに自動保存</div><textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="ここにメモを入力…" aria-label="メモ"/></div>}
            {id === 'calendar' && <div className="calendar-view"><CalendarDays size={34}/><h2>{clock.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</h2><p>今日の予定はありません</p><span>予定機能はこの端末内のデモです</span></div>}
            {id === 'settings' && <div className="settings-view"><h2>デスクトップの設定</h2><p>壁紙を選択</p><div className="wallpaper-options">{[['sky','青空'],['dusk','夕暮れ'],['mint','ミント']].map(([value,label]) => <button key={value} className={`wallpaper-choice wallpaper-${value} ${wallpaper === value ? 'chosen' : ''}`} onClick={() => { setWallpaper(value); try { localStorage.setItem('yuitoos:wallpaper', value); } catch {} }}><span>{label}</span></button>)}</div><div className="setting-row"><span><Monitor size={17}/> 画面の明るさ</span><button className={`switch ${brightness ? 'on' : ''}`} onClick={() => setBrightness((v) => !v)} aria-label="画面の明るさを切り替え"><i/></button></div></div>}
          </div>
        </article>;
      })}
    </section>

    {launcher && <><button className="dismiss-layer" onClick={() => setLauncher(false)} aria-label="閉じる"/><section className="launcher-panel" onClick={(e) => e.stopPropagation()}><div className="launcher-search"><Search size={18}/><input autoFocus placeholder="アプリを検索" value={search} onChange={(e) => setSearch(e.target.value)}/></div><h2>アプリ</h2><div className="launcher-grid">{filtered.map((app) => <button key={app.id} onClick={() => launch(app.id)}><AppIcon app={app} size={25}/><span>{app.name}</span></button>)}</div>{filtered.length === 0 && <p className="no-results">アプリが見つかりません</p>}</section></>}
    {quick && <><button className="dismiss-layer" onClick={() => setQuick(false)} aria-label="閉じる"/><section className="quick-panel"><div className="quick-heading"><strong>クイック設定</strong><button onClick={() => { setQuick(false); launch('settings'); }}><Settings size={17}/></button></div><div className="quick-tiles"><button className={wifi ? 'tile-on' : ''} onClick={() => setWifi((v) => !v)}><Wifi size={19}/><span>Wi-Fi</span><small>{wifi ? '接続中' : 'オフ'}</small></button><button className="tile-on"><BluetoothIcon/><span>Bluetooth</span><small>オン</small></button></div><div className="quick-slider"><span>画面の明るさ</span><input type="range" defaultValue="80" aria-label="画面の明るさ"/></div><div className="quick-footer"><span>{clock.toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' })}</span><BatteryFull size={17}/></div></section></>}

    <footer className="shelf"><button className={`launcher-button ${launcher ? 'selected' : ''}`} onClick={() => { setLauncher((v) => !v); setQuick(false); }} aria-label="アプリランチャー"><Grid2X2 size={20}/></button><div className="shelf-apps">{APPS.slice(0,4).map((app) => <button key={app.id} className={`shelf-app ${active === app.id ? 'running' : ''}`} title={app.name} onClick={() => toggleWindow(app.id)}><AppIcon app={app} size={21}/>{openApps.includes(app.id) && <i/>}</button>)}</div><button className="shelf-tray" onClick={() => { setQuick((v) => !v); setLauncher(false); }}><span className="tray-date">{clock.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric', weekday: 'short' })}</span><span className="tray-time">{clock.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}</span><span className="tray-icons"><Wifi size={15}/><Volume2 size={15}/><BatteryFull size={17}/></span></button></footer>
  </main>;
}

function BluetoothIcon() { return <span className="bluetooth-symbol">ᛒ</span>; }
