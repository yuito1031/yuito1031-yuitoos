import { useEffect, useMemo, useState } from 'react';
import { AppWindow, Bell, CalendarDays, Check, ChevronDown, Cloud, FileText, Folder, Globe, Grid2X2, LogOut, Maximize2, Minus, Monitor, Search, Settings, Shield, Sparkles, StickyNote, X } from 'lucide-react';

const APP_LIST = [
  { id: 'welcome', name: 'ようこそ', icon: Sparkles, tint: 'violet', description: 'YuitoOSのデスクトップへようこそ。', kind: 'welcome' },
  { id: 'browser', name: 'ブラウザー', icon: Globe, tint: 'blue', description: 'ウェブを開くためのアプリです。', kind: 'browser' },
  { id: 'notes', name: 'メモ帳', icon: StickyNote, tint: 'yellow', description: '自分用のメモを書けます��', kind: 'notes' },
  { id: 'files', name: 'ファイル', icon: Folder, tint: 'amber', description: 'ファイルアプリの準備中です。', kind: 'files' },
  { id: 'calendar', name: 'カレンダー', icon: CalendarDays, tint: 'rose', description: '予定を管理するアプリの土台です。', kind: 'calendar' },
  { id: 'settings', name: '設定', icon: Settings, tint: 'slate', description: 'デスクトップを自分好みに設定できます。', kind: 'settings' },
];
const WALLPAPERS = [
  { id: 'aurora', label: 'オーロラ', className: 'wallpaper-aurora' },
  { id: 'ocean', label: '深海', className: 'wallpaper-ocean' },
  { id: 'sunset', label: '夕焼け', className: 'wallpaper-sunset' },
];
const userKey = (name) => `yuitoos:user:${name.trim().toLowerCase()}`;

function loadProfile(name) {
  try { return JSON.parse(localStorage.getItem(userKey(name))) || {}; } catch { return {}; }
}
function IconButton({ title, onClick, children, className = '' }) {
  return <button className={`icon-button ${className}`} title={title} aria-label={title} onClick={onClick}>{children}</button>;
}

export default function App() {
  const [user, setUser] = useState(() => localStorage.getItem('yuitoos:active-user') || '');
  const [loginName, setLoginName] = useState('');
  const [windows, setWindows] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [startOpen, setStartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [clock, setClock] = useState(new Date());
  const [profile, setProfile] = useState(() => user ? loadProfile(user) : {});

  useEffect(() => { const timer = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => {
    if (!user) return;
    localStorage.setItem('yuitoos:active-user', user);
    localStorage.setItem(userKey(user), JSON.stringify(profile));
  }, [user, profile]);

  const wallpaper = WALLPAPERS.find((item) => item.id === profile.wallpaper) || WALLPAPERS[0];
  const filteredApps = useMemo(() => APP_LIST.filter((app) => app.name.toLowerCase().includes(query.toLowerCase())), [query]);

  function enterDesktop(event) {
    event?.preventDefault();
    const clean = loginName.trim().replace(/[<>]/g, '').slice(0, 30);
    if (!clean) return;
    setUser(clean); setProfile(loadProfile(clean)); setLoginName('');
  }
  function openApp(appId) {
    const app = APP_LIST.find((item) => item.id === appId);
    if (!app) return;
    setWindows((current) => {
      const existing = current.find((window) => window.id === appId);
      if (existing) return current.map((window) => window.id === appId ? { ...window, minimized: false } : window);
      return [...current, { id: appId, title: app.name, minimized: false, z: Date.now() }];
    });
    setActiveId(appId); setStartOpen(false); setSearchOpen(false); setQuery('');
  }
  function closeWindow(id) {
    setWindows((current) => current.filter((window) => window.id !== id));
    if (activeId === id) setActiveId(windows.filter((window) => window.id !== id && !window.minimized).at(-1)?.id || null);
  }
  function toggleMinimize(id) {
    setWindows((current) => current.map((window) => window.id === id ? { ...window, minimized: !window.minimized } : window));
    setActiveId((current) => current === id ? null : id);
  }
  function switchUser() {
    localStorage.removeItem('yuitoos:active-user'); setUser(''); setWindows([]); setActiveId(null);
  }
  if (!user) return <LoginScreen name={loginName} setName={setLoginName} onSubmit={enterDesktop} />;

  const activeWindow = windows.find((window) => window.id === activeId && !window.minimized);
  return <main className={`desktop ${wallpaper.className}`} onClick={() => { if (startOpen) setStartOpen(false); }}>
    <header className="topbar"><div className="brand"><div className="brand-mark"><Grid2X2 size={17} /></div><span>YuitoOS</span><span className="preview-tag">PREVIEW</span></div><div className="topbar-center"><Cloud size={16} /><span>ブラウザーの中で動作中</span></div><div className="topbar-right"><IconButton title="通知"><Bell size={17} /></IconButton><span className="top-user"><span className="avatar">{user.slice(0, 1).toUpperCase()}</span>{user}</span><IconButton title="ユーザーを切り替える" onClick={switchUser}><LogOut size={16} /></IconButton></div></header>
    <section className="desktop-content">
      <div className="desktop-icons">{APP_LIST.filter((app) => ['welcome', 'browser', 'notes', 'files', 'calendar'].includes(app.id)).map((app) => <DesktopIcon key={app.id} app={app} onDoubleClick={() => openApp(app.id)} />)}</div>
      <div className="welcome-card"><div className="welcome-orb"><Sparkles size={24} /></div><p className="eyebrow">YOUR WEB DESKTOP</p><h1>おかえりなさい、{user}さん</h1><p>ここはあなたのブラウザ上のデスクトップです。アプリを開いて、自分好みにカスタマイズしましょう。</p><button className="primary-button" onClick={() => openApp('welcome')}>使い方を見る <span>→</span></button></div>
      <div className="desktop-note"><Shield size={14} /> 設定はこのブラウザーに保存されます</div>
    </section>

    {windows.filter((window) => !window.minimized).map((window) => <Window key={window.id} window={window} active={activeId === window.id} onFocus={() => setActiveId(window.id)} onClose={() => closeWindow(window.id)} onMinimize={() => toggleMinimize(window.id)}><AppContent appId={window.id} user={user} profile={profile} setProfile={setProfile} /></Window>)}

    {startOpen && <div className="start-menu" onClick={(event) => event.stopPropagation()}><div className="start-search"><Search size={16} /><input placeholder="アプリを検索" value={query} onChange={(event) => setQuery(event.target.value)} autoFocus /></div><div className="menu-heading">ピン留め済み</div><div className="app-grid">{filteredApps.map((app) => <button key={app.id} className="menu-app" onClick={() => openApp(app.id)}><AppIcon app={app} /><span>{app.name}</span></button>)}</div><div className="start-footer"><span className="avatar">{user.slice(0, 1).toUpperCase()}</span><strong>{user}</strong><button onClick={switchUser} aria-label="ログアウト"><LogOut size={16} /></button></div></div>}
    {searchOpen && <div className="search-panel"><Search size={19} /><input placeholder="検索するアプリ名を入力…" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && filteredApps[0] && openApp(filteredApps[0].id)} autoFocus /><button onClick={() => { setSearchOpen(false); setQuery(''); }}><X size={17} /></button>{query && <div className="search-results">{filteredApps.map((app) => <button key={app.id} onClick={() => openApp(app.id)}><AppIcon app={app} /><span>{app.name}</span></button>)}</div>}</div>}

    <footer className="taskbar" onClick={(event) => event.stopPropagation()}><div className="taskbar-left"><button className={`start-button ${startOpen ? 'selected' : ''}`} onClick={() => { setStartOpen(!startOpen); setSearchOpen(false); }} aria-label="スタート"><Grid2X2 size={20} /></button><button className="task-search" onClick={() => { setSearchOpen(!searchOpen); setStartOpen(false); }}><Search size={16} /><span>検索</span></button></div><div className="task-apps">{windows.map((window) => { const app = APP_LIST.find((item) => item.id === window.id); return <button key={window.id} className={`task-app ${activeId === window.id ? 'running active' : 'running'}`} title={window.title} onClick={() => toggleMinimize(window.id)}><AppIcon app={app} compact /></button>; })}</div><div className="system-tray"><span className="weather"><span>☀</span> 18°</span><div className="tray-clock">{clock.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}<small>{clock.toLocaleDateString('ja-JP', { month: '2-digit', day: '2-digit' })}</small></div><button className="tray-user" onClick={switchUser} title="ログアウト"><span className="avatar">{user.slice(0, 1).toUpperCase()}</span></button><ChevronDown size={14} /></div></footer>
  </main>;
}

function LoginScreen({ name, setName, onSubmit }) {
  return <main className="login-screen"><div className="login-glow glow-one" /><div className="login-glow glow-two" /><section className="login-card"><div className="login-logo"><Grid2X2 size={25} /></div><div className="eyebrow">A DESKTOP FOR EVERYONE</div><h1>YuitoOSへようこそ</h1><p>名前を入力して、あなた専用のデスクトップを始めましょう。</p><form onSubmit={onSubmit}><label htmlFor="username">表示名</label><input id="username" value={name} onChange={(event) => setName(event.target.value)} placeholder="例：Yuito" maxLength={30} autoFocus /><button className="primary-button" type="submit" disabled={!name.trim()}>デスクトップを開く <span>→</span></button></form><div className="login-foot"><Shield size={14} /> この試作版は入力した名前をこの端末に保存します</div></section><span className="login-version">YUITOOS WEB PREVIEW · 0.1.0</span></main>;
}

function AppIcon({ app, compact = false }) {
  const Icon = app?.icon || AppWindow;
  return <span className={`app-icon ${app?.tint || 'slate'} ${compact ? 'compact' : ''}`}><Icon size={compact ? 17 : 20} strokeWidth={1.8} /></span>;
}
function DesktopIcon({ app, onDoubleClick }) { return <button className="desktop-icon" onDoubleClick={onDoubleClick} onClick={(event) => { if (event.detail === 2) onDoubleClick(); }}><AppIcon app={app} /><span>{app.name}</span></button>; }
function Window({ window, active, onFocus, onClose, onMinimize, children }) {
  return <article className={`app-window ${active ? 'focused' : ''} window-${window.id}`} onMouseDown={onFocus} style={{ zIndex: active ? 20 : 10 }}><header className="window-titlebar"><div className="window-title"><AppIcon app={APP_LIST.find((item) => item.id === window.id)} compact /><span>{window.title}</span></div><div className="window-controls"><IconButton title="最小化" onClick={onMinimize}><Minus size={15} /></IconButton><IconButton title="最大化（準備中）"><Maximize2 size={14} /></IconButton><IconButton title="閉じる" className="close-control" onClick={onClose}><X size={16} /></IconButton></div></header><div className="window-body">{children}</div></article>;
}
function AppContent({ appId, user, profile, setProfile }) {
  const [note, setNote] = useState(() => profile.note || '');
  useEffect(() => { setProfile((current) => current.note === note ? current : { ...current, note }); }, [note, setProfile]);
  if (appId === 'welcome') return <div className="app-page welcome-page"><div className="large-app-icon"><Sparkles size={28} /></div><h2>YuitoOSへようこそ</h2><p>YuitoOSは、ブラウザーの中に広がるOS風デスクトップです。</p><div className="feature-list"><div><Check size={16} /> スタートメニューからアプリを起動</div><div><Check size={16} /> タスクバーからウィンドウを切り替え</div><div><Check size={16} /> 設定はユーザーごとに保存</div></div><p className="muted">アプリは共通の一覧に登録され、ここから追加していけます。</p></div>;
  if (appId === 'browser') return <div className="browser-app"><div className="browser-address"><span>🔒</span><input defaultValue="https://example.com" aria-label="URL" /><button>移動</button></div><div className="browser-page"><div className="browser-mark"><Globe size={32} /></div><h2>Webへようこそ</h2><p>ここに安全なウェブ表示機能を追加していきます。</p><p className="muted">このプレビューでは外部サイトを埋め込みませ���。</p></div></div>;
  if (appId === 'notes') return <div className="notes-app"><div className="notes-toolbar"><StickyNote size={16} /> <span>この端末に自動保存</span></div><textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder={`${user}さんのメモ…`} /></div>;
  if (appId === 'settings') return <div className="app-page settings-page"><h2>個人設定</h2><p className="muted">この設定は「{user}」のブラウザー内プロフィールに保存されます。</p><h3>デスクトップの背景</h3><div className="wallpaper-options">{WALLPAPERS.map((item) => <button key={item.id} className={`wallpaper-choice ${item.className} ${profile.wallpaper === item.id ? 'chosen' : ''}`} onClick={() => setProfile((current) => ({ ...current, wallpaper: item.id }))}>{profile.wallpaper === item.id && <Check size={17} />}<span>{item.label}</span></button>)}</div><div className="settings-info"><Shield size={17} /><span>ユーザーごとに分けて保存しています。現在は同じ端末・同じブラウザー内のみ有効です。</span></div></div>;
  if (appId === 'files') return <div className="app-page empty-app"><Folder size={32} /><h2>ファイル</h2><p>クラウドファイル機能は、共有ストレージを接続した後に利用できます。</p></div>;
  if (appId === 'calendar') return <div className="app-page empty-app"><CalendarDays size={32} /><h2>カレンダー</h2><p>予定を管理する共通アプリの基盤です。</p></div>;
  return <div className="app-page"><FileText /><h2>アプリ</h2></div>;
}
