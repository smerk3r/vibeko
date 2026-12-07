import React, { useEffect, useRef, useState } from "react";
import { Search, Compass, Gamepad2, Users, MessageCircle, UserRound, Settings, Plus, Play, ShieldCheck, Crown, Bell, ChevronRight, Sparkles, X, Ban, UserX, BadgeCheck, Coins, Package, Server, LogOut, Mic, Upload, CheckCircle2 } from "lucide-react";

const initialGames = [
  { id: 1, title: "Neon City", creator: "Vibeko", genre: "Приключения", players: 128, emoji: "🌆", color: "violet" },
  { id: 2, title: "Sky Islands", creator: "CloudFox", genre: "Исследование", players: 84, emoji: "☁️", color: "blue" },
  { id: 3, title: "Tiny Racers", creator: "PixelRoad", genre: "Гонки", players: 62, emoji: "🏎️", color: "orange" },
  { id: 4, title: "Mystic Garden", creator: "LunaDev", genre: "Симулятор", players: 45, emoji: "🌿", color: "green" }
];
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

export default function App() {
  const [accounts, setAccounts] = useState(() => load("vibeko.accounts", []));
  const [account, setAccount] = useState(() => load("vibeko.session", null));
  const [games, setGames] = useState(() => load("vibeko.games", initialGames));
  const [mode, setMode] = useState("login");
  const [nick, setNick] = useState("");
  const [password, setPassword] = useState("");
  const [human, setHuman] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("home");
  const [search, setSearch] = useState("");
  const [admin, setAdmin] = useState(false);
  const [adminSearch, setAdminSearch] = useState("");
  const [target, setTarget] = useState("");
  const [notice, setNotice] = useState("");
  const [newGame, setNewGame] = useState(false);
  const [gameName, setGameName] = useState("");
  const [selected, setSelected] = useState(null);
  const lastActivity = useRef(Date.now());
  const afkPaidSteps = useRef(0);
  const [afkStatus, setAfkStatus] = useState("Награда за AFK: через 15 минут бездействия");
  const owner = account?.role === "owner" && account?.nickname === "vibeko";

  useEffect(() => localStorage.setItem("vibeko.accounts", JSON.stringify(accounts)), [accounts]);
  useEffect(() => { if (account) localStorage.setItem("vibeko.session", JSON.stringify(account)); else localStorage.removeItem("vibeko.session"); }, [account]);
  useEffect(() => localStorage.setItem("vibeko.games", JSON.stringify(games)), [games]);

  // AFK-бонус работает только в меню Vibeko: 15 минут тишины, затем +100 каждые 5 минут.
  useEffect(() => {
    if (!account) return;
    const markActivity = () => {
      lastActivity.current = Date.now();
      afkPaidSteps.current = 0;
      setAfkStatus("Награда за AFK: через 15 минут бездействия");
    };
    const events = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "click"];
    events.forEach(event => window.addEventListener(event, markActivity, { passive: true }));
    const timer = window.setInterval(() => {
      const idleMs = Date.now() - lastActivity.current;
      if (idleMs < 15 * 60 * 1000) {
        const left = Math.ceil((15 * 60 * 1000 - idleMs) / 60000);
        setAfkStatus("До AFK-награды: " + left + " мин.");
        return;
      }
      const steps = Math.floor((idleMs - 15 * 60 * 1000) / (5 * 60 * 1000));
      const remaining = Math.max(0, 5 - Math.floor(((idleMs - 15 * 60 * 1000) % (5 * 60 * 1000)) / 60000));
      setAfkStatus("AFK активен · следующая награда через " + remaining + " мин.");
      if (steps > afkPaidSteps.current) {
        const amount = (steps - afkPaidSteps.current) * 100;
        afkPaidSteps.current = steps;
        setAccount(current => {
          if (!current) return current;
          const next = { ...current, currency: (current.currency || 0) + amount };
          return next;
        });
        setAccounts(current => current.map(a =>
          a.nickname.toLowerCase() === account.nickname.toLowerCase()
            ? { ...a, currency: (a.currency || 0) + amount }
            : a
        ));
        setNotice("AFK-награда: +" + amount + " Vibeko!");
      }
    }, 1000);
    return () => {
      window.clearInterval(timer);
      events.forEach(event => window.removeEventListener(event, markActivity));
    };
  }, [account?.nickname]);
  useEffect(() => {
    const keydown = e => { if (e.key.toLowerCase() === "p" && owner) setAdmin(v => !v); if (e.key === "Escape") { setAdmin(false); setNewGame(false); setSelected(null); } };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [owner]);

  function auth(e) {
    e.preventDefault(); setError("");
    const name = nick.trim();
    if (!name || password.length < 6) return setError("Укажи ник и пароль минимум из 6 символов.");
    if (!human) return setError("Подтверди, что ты не робот.");
    if (mode === "register") {
      if (accounts.some(a => a.nickname.toLowerCase() === name.toLowerCase())) return setError("Этот ник уже занят.");
      const role = name.toLowerCase() === "vibeko" ? "owner" : "player";
      const next = [...accounts, { nickname: name, password, role }];
      setAccounts(next); setAccount({ nickname: name, role, currency: 0 });
    } else {
      const found = accounts.find(a => a.nickname.toLowerCase() === name.toLowerCase() && a.password === password);
      if (!found) return setError("Неверный ник или пароль.");
      setAccount({ nickname: found.nickname, role: found.role, currency: found.currency || 0 });
    }
  }
  function logout() { setAccount(null); setAdmin(false); setTab("home"); }
  function createGame(e) {
    e.preventDefault();
    if (!gameName.trim()) return;
    setGames([{ id: Date.now(), title: gameName.trim(), creator: account.nickname, genre: "Новая игра", players: 0, emoji: "🎮", color: "violet" }, ...games]);
    setGameName(""); setNewGame(false); setTab("discover"); setNotice("Игра добавлена в локальный каталог.");
  }

  if (!account) return <div className="auth-wrap"><div className="auth-art"><div className="brand"><b className="mark">V</b> vibeko</div><div className="art-title"><small>ТВОЯ ИГРОВАЯ ВСЕЛЕННАЯ</small><h1>Миры без<br/><i>границ.</i></h1><p>Открывай игры, создавай свои миры и встречай друзей.</p></div><div className="art-emoji">🌌　🎮</div><footer>Играй. Создавай. Общайся.</footer></div><div className="auth-side"><form className="auth-form" onSubmit={auth}><small className="eyebrow">{mode === "login" ? "С ВОЗВРАЩЕНИЕМ" : "СОЗДАЙ СВОЙ АККАУНТ"}</small><h2>{mode === "login" ? "Снова в игре?" : "Добро пожаловать!"}</h2><p>{mode === "login" ? "Войди, чтобы продолжить приключение." : "Придумай ник и пароль для Vibeko."}</p><label>Никнейм<input value={nick} onChange={e => setNick(e.target.value)} placeholder="Твой никнейм"/></label><label>Пароль<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Минимум 6 символов"/></label><button type="button" className={human ? "captcha checked" : "captcha"} onClick={() => setHuman(!human)}><span>{human ? "✓" : ""}</span> Я не робот <small>VIBEKO CHECK</small></button>{error && <div className="error">{error}</div>}<button className="primary full">{mode === "login" ? "Войти" : "Создать аккаунт"} <ChevronRight size={17}/></button><div className="switch">{mode === "login" ? "Впервые в Vibeko?" : "Уже есть аккаунт?"} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setHuman(false); }}>{mode === "login" ? "Создать аккаунт" : "Войти"}</button></div><small className="hint">ⓘ Демо-версия: данные хранятся локально на этом ПК.</small></form></div></div>;

  const filtered = games.filter(g => (g.title + " " + g.genre).toLowerCase().includes(search.toLowerCase()));
  const people = [...accounts.map(a => ({ nickname: a.nickname, role: a.role, status: "В сети" })), { nickname: "CloudFox", role: "player", status: "В сети" }, { nickname: "LunaDev", role: "creator", status: "Не в сети" }];
  const nav = [{ id: "home", label: "Главная", icon: Compass }, { id: "discover", label: "Игры", icon: Gamepad2 }, { id: "avatar", label: "Аватар", icon: UserRound }, { id: "friends", label: "Друзья", icon: Users }, { id: "messages", label: "Чат", icon: MessageCircle }, { id: "create", label: "Создать", icon: Plus }];
  return <div className="shell"><aside className="sidebar"><div className="brand"><b className="mark">V</b> vibeko</div><small className="side-label">МЕНЮ</small>{nav.map(n => <button key={n.id} className={"nav " + (tab === n.id ? "active" : "")} onClick={() => setTab(n.id)}><n.icon size={18}/>{n.label}</button>)}<div className="side-bottom"><small className="side-label">АККАУНТ</small><div className="afk-info"><Coins size={15}/><span><b>{(account.currency || 0).toLocaleString("ru-RU")} Vibeko</b><small>{afkStatus}</small></span></div>{owner && <button className="nav admin-nav" onClick={() => setAdmin(true)}><ShieldCheck size={18}/> Админ-панель</button>}<button className="nav" onClick={() => setTab("profile")}><UserRound size={18}/> Мой профиль</button><button className="nav" onClick={() => setTab("settings")}><Settings size={18}/> Настройки</button><div className="user"><span className="avatar">{account.nickname[0].toUpperCase()}</span><div><b>{account.nickname} {owner && <Crown size={13} className="gold"/>}</b><small>{owner ? "Владелец" : "Участник"}</small></div><button className="logout" onClick={logout}><LogOut size={15}/></button></div></div></aside>
  <main className="main"><header className="topbar"><div className="search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Найти игры и впечатления"/></div><div className="top-right"><span className="currency-pill"><Coins size={16}/> {(account.currency || 0).toLocaleString("ru-RU")} Vibeko</span><button className="icon-btn"><Bell size={18}/></button><button className="primary compact" onClick={() => setNewGame(true)}><Plus size={16}/> Создать</button></div></header>
  {tab === "home" && <section className="page"><div className="hero"><div className="hero-text"><small>✦　ТВОЯ ИГРОВАЯ ВСЕЛЕННАЯ</small><h1>Твой мир.<br/><i>Твои правила.</i></h1><p>Исследуй удивительные миры и создавай собственные приключения вместе с Vibeko.</p><div className="hero-buttons"><button className="primary" onClick={() => setTab("discover")}><Compass size={16}/> Исследовать</button><button className="secondary" onClick={() => setNewGame(true)}><Plus size={16}/> Создать игру</button></div></div><div className="hero-logo">V</div><div className="stats"><b>{games.length}<small>игр в каталоге</small></b><b>∞<small>идей для миров</small></b></div></div><div className="section-title"><div><small className="eyebrow">ВЫБОР СООБЩЕСТВА</small><h2>Популярные игры</h2></div><button className="link" onClick={() => setTab("discover")}>Все игры　›</button></div><GameGrid games={filtered.slice(0, 4)} onSelect={setSelected}/><div className="banner"><Sparkles/><div><b>У тебя есть идея для игры?</b><small>Создай собственный мир и поделись им с сообществом.</small></div><button className="secondary" onClick={() => setNewGame(true)}>Начать　›</button></div></section>}
  {tab === "discover" && <section className="page"><small className="eyebrow">КАТАЛОГ</small><h1>Открой что-то новое</h1><p className="sub">Миры и игры от сообщества Vibeko.</p><GameGrid games={filtered} onSelect={setSelected}/></section>}
  {tab === "friends" && <Empty icon={<Users/>} title="Друзья появятся здесь" text="Поиск и добавление друзей будут доступны после подключения серверной части."/>}
  {tab === "messages" && <Empty icon={<MessageCircle/>} title="Твои диалоги появятся здесь" text="Кроссплатформенный текстовый и голосовой чат — следующий этап разработки."/>}
  {tab === "create" && <section className="page"><small className="eyebrow">ТВОРЧЕСТВО</small><h1>Создавай в Vibeko</h1><div className="creator-grid"><button onClick={() => setNewGame(true)}><Sparkles/><b>Новая игра</b><small>Создай страницу игры в каталоге.</small></button><button onClick={() => setNotice("Загрузка проектов появится после создания безопасного хранилища.")}><Upload/><b>Загрузить проект</b><small>Публикация игровых файлов.</small></button><button onClick={() => setNotice("Vibeko Studio — следующий этап разработки.")}><Gamepad2/><b>Vibeko Studio</b><small>Редактор миров и механик.</small></button></div></section>}
  {tab === "avatar" && <section className="page"><small className="eyebrow">ПЕРСОНАЛИЗАЦИЯ</small><h1>Мой аватар</h1><p className="sub">Настрой внешний вид своего персонажа Vibeko.</p><div className="profile"><span className="profile-avatar" style={{width:110,height:110,fontSize:48}}>{account.nickname[0].toUpperCase()}</span><div><h2>{account.nickname}</h2><p>Твой персонаж Vibeko</p><small><BadgeCheck size={14}/> Аватар аккаунта</small></div></div><div className="creator-grid"><button onClick={() => setNotice("Редактор внешности появится в следующем обновлении.")}><UserRound/><b>Изменить внешний вид</b><small>Одежда, аксессуары и стиль персонажа.</small></button><button onClick={() => setNotice("Магазин предметов появится после подключения каталога.")}><Package/><b>Магазин предметов</b><small>Предметы и аксессуары для аватара.</small></button></div></section>}
  {tab === "profile" && <section className="page"><small className="eyebrow">АККАУНТ</small><h1>Профиль</h1><div className="profile"><span className="profile-avatar">{account.nickname[0].toUpperCase()}</span><div><h2>{account.nickname} {owner && <Crown className="gold" size={17}/>}</h2><p>{owner ? "Владелец Vibeko" : "Участник Vibeko"}</p><small><BadgeCheck size={14}/> Аккаунт Vibeko</small></div></div></section>}
  {tab === "settings" && <section className="page"><small className="eyebrow">ПРИЛОЖЕНИЕ</small><h1>Настройки</h1><div className="setting"><div><b>Горячая клавиша админ-панели</b><small>Нажми P, чтобы открыть панель владельца.</small></div><kbd>P</kbd></div><div className="setting"><div><b>AFK-награды</b><small>Если не трогать меню 15 минут, затем начисляется 100 Vibeko каждые 5 минут. Действует, пока приложение открыто.</small></div><Coins color="#e7bd65"/></div><div className="setting"><div><b>Сохранение</b><small>Данные прототипа хранятся на этом компьютере.</small></div><CheckCircle2 color="#72d5a0"/></div></section>}
  <footer className="footer">Vibeko　•　Играй. Создавай. Общайся.</footer></main>
  {admin && owner && <div className="admin-shade"><aside className="admin-panel"><div className="admin-head"><div><small>♛ VIBEKO CONTROL</small><h2>Админ-панель</h2></div><button className="icon-btn" onClick={() => setAdmin(false)}><X/></button></div><div className="admin-search"><Search size={16}/><input value={adminSearch} onChange={e => setAdminSearch(e.target.value)} placeholder="Введи ник игрока..."/></div><div className="player-list">{people.filter(p => p.nickname.toLowerCase().includes(adminSearch.toLowerCase())).map(p => <button key={p.nickname} className={target === p.nickname ? "person chosen" : "person"} onClick={() => setTarget(p.nickname)}><span className="avatar">{p.nickname[0].toUpperCase()}</span><span><b>{p.nickname}</b><small>{p.role === "owner" ? "Владелец" : "Игрок"} · {p.status}</small></span><ChevronRight size={15}/></button>)}</div><small className="eyebrow action-label">ДЕЙСТВИЯ {target ? "· " + target : ""}</small><div className="action-grid">{[{label:"Кикнуть",icon:UserX},{label:"Забанить",icon:Ban},{label:"Выдать админку",icon:ShieldCheck},{label:"Выдать галочку",icon:BadgeCheck},{label:"Выдать валюту",icon:Coins},{label:"Выдать предмет",icon:Package},{label:"Игровые серверы",icon:Server},{label:"Голосовой чат",icon:Mic}].map(a => <button key={a.label} onClick={() => setNotice(target ? "Демо-действие: " + a.label + " → " + target + ". Серверная защита ещё не подключена." : "Сначала выбери игрока.")}><a.icon size={16}/>{a.label}</button>)}</div><div className="admin-foot">Демо-панель · серверные права ещё не подключены <kbd>ESC</kbd></div></aside></div>}
  {newGame && <div className="overlay"><form className="dialog" onSubmit={createGame}><button type="button" className="close" onClick={() => setNewGame(false)}><X/></button><small className="eyebrow">ТВОРЧЕСТВО</small><h2>Создать игру</h2><p>Добавь страницу своей игры в каталог Vibeko.</p><label>Название игры<input autoFocus value={gameName} onChange={e => setGameName(e.target.value)} placeholder="Например, Star Valley"/></label><button className="primary full">Создать игру</button></form></div>}
  {selected && <div className="overlay" onClick={() => setSelected(null)}><div className="dialog game-dialog" onClick={e => e.stopPropagation()}><button className="close" onClick={() => setSelected(null)}><X/></button><div className={"game-art " + selected.color}>{selected.emoji}</div><small className="eyebrow">ИГРА VIBEKO</small><h2>{selected.title}</h2><p>{selected.genre} · Создатель: {selected.creator}</p><button className="primary full" onClick={() => setNotice("Подключение к игровым серверам будет добавлено позже.")}><Play size={16}/> Играть</button></div></div>}
  {notice && <button className="toast" onClick={() => setNotice("")}>{notice}　×</button>}
  </div>;
}

function GameGrid({ games, onSelect }) {
  if (!games.length) return <div className="empty">Ничего не найдено.</div>;
  return <div className="game-grid">{games.map(g => <button className="game-card" key={g.id} onClick={() => onSelect(g)}><div className={"game-art " + g.color}><span>{g.emoji}</span><small><Users size={12}/> {g.players}</small></div><b>{g.title}</b><small>{g.genre} · {g.creator}</small></button>)}</div>;
}
function Empty({ icon, title, text }) { return <section className="page"><div className="empty-state">{icon}<h2>{title}</h2><p>{text}</p></div></section>; }