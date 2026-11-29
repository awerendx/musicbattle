'use strict';

const tracks = [
  ['OG Buda', 'Ценю, Люблю, Уважаю', 'ixwK0A8KxAY'],
  ['PHARAOH', 'Добро Пожаловать на Луну', 'n_M0XrHGfU0'],
  ['madk1d', 'Дырки В Штанах', 'pr3f03_XdFg'],
  ['Kristiee', 'Сладких снов', 'BBTSLCAP5rQ'],
  ['Платина', 'Гоблин', 'N1Qmj9Y28Uc', 'https://zvuk.com/track/176044871'],
  ['Gone Fluda', 'Код Гиас', '-YfYLfFNqXs'],
  ['Heronwater', 'Выпей за меня', 'AMBwYORj3CE'],
  ['Пошлая Молли', 'Адская Колыбельная', 'U-xw6e-62fw'],
  ['Babycute', 'Break Up', 'mDZTT7jJJh0'],
  ['Mayot', 'Осень', 'tjymFxHTQTU', 'https://zvuk.com/track/188235821'],
  ['163ONMYNECK', 'Сакура', 'ziFozJyCz0c'],
  ['SQWOZ BAB', 'Купер', 's5Et7q6oK5Y', 'https://zvuk.com/track/172891261'],
  ['ЛСП', 'Бейби', 'L5DH6azSG-Q'],
  ['Серега Пират', 'прости я незнаю', 'dITTNjwrN1U'],
  ['Toxis', 'Hurtz', 'uWajuebX93s'],
  ['Big Baby Tape', 'Turbo', 'a3ed7JB2Ils'],
  ['Morgenshtern', 'Дом Лондон Прага Ницца', 'BQZpUadYHLo'],
  ['Voskresenskiy', 'Стиралка', 'WNbd0_WusII'],
  ['Face', 'Крест', 'k-3hICKQoYY', 'https://www.qobuz.com/us-en/album/-face/evoytz27zdhxc'],
  ['Villian', 'Претендент На Убийство', 'J15j6ghgEHg', null, 'Официальный релиз · Aarne и VILLIAN'],
  ['Lov66', 'Буду Делать', 'V1cTDfV9UgY'],
  ['Yanix', 'Шипы и Розы', 'oxE_rsuUGd4', 'https://zvuk.com/release/51624876'],
  ['Soda Luv', 'На Красный', 'OpSBLZ23y0w'],
  ['T-Fest', 'Иногда', 'thjFOM9QC1s'],
  ['Obladaet', 'Britney', 'u5kqBpZzMK0'],
  ['Мейби Бейби', 'Силиконовый Гном', 'dC6zHEFg0GU'],
  ['Егор Крид', 'Милый Ублюдок', 'w8hSiDyTxhw'],
  ['9Mice', 'IMYA', '87T6Nd9_hWE'],
  ['Kai Angel', 'andy warhol', 'cYIf9_bdx-w'],
  ['Дора', 'Кошки на сердце', '3mKkDPGXkiM'],
  ['Знаю', 'Полка', 'Tf9Ny3gXheo', null, 'В официальном релизе — Полка · Знаю'],
  ['Bushido Zho', 'Алеа Ало!', 'osYebALn-Gw']
];

// Keep the requested pairs first, followed by the seven unaffected pairs.
const seeds = [
  0,24, 29,25, 4,12, 30,26, 31,10, 7,8, 9,6, 1,23, 22,5,
  2,3, 11,13, 14,15, 16,17, 18,19, 20,21, 27,28
];
const sizes = [16,8,4,2,1];
const offsets = [0,16,24,28,30];
const roundNames = ['1/16', '1/8', '1/4', '1/2', 'Финал'];
const storageKey = 'music-battle-32/v2';
const alphabet = '0123456789abcdefghijklmnopqrstuv';

function build(picks = []) {
  const matches = [];
  for (const [round, size] of sizes.entries()) {
    for (let index = 0; index < size; index++) {
      const id = offsets[round] + index;
      const feeder = offsets[round - 1] + index * 2;
      const pair = round === 0 ? seeds.slice(index * 2, index * 2 + 2)
        : [matches[feeder].winner, matches[feeder + 1].winner];
      const ready = pair.every(track => track !== null);
      const winner = ready && pair.includes(picks[id]) ? picks[id] : null;
      matches.push({id, round, index, pair, ready, winner});
    }
  }
  return matches;
}

function choose(matches, id, track) {
  const match = matches[id];
  if (!match?.ready || !match.pair.includes(track) || match.winner === track) return matches;
  const picks = matches.map(item => item.winner);
  picks[id] = track;
  // A changed entrant invalidates each downstream decision on that path.
  for (let round = match.round + 1, index = match.index; round < sizes.length; round++) {
    index = Math.floor(index / 2);
    picks[offsets[round] + index] = null;
  }
  return build(picks);
}

function encode(matches) {
  return 'MB2-' + matches.map(match => alphabet[match.winner] ?? '-').join('');
}

function decode(code) {
  if (typeof code !== 'string' || !/^MB2-[0-9a-v-]{31}$/.test(code)) throw new Error('Неверный код сетки.');
  const matches = build([...code.slice(4)].map(char => char === '-' ? null : alphabet.indexOf(char)));
  if (encode(matches) !== code) throw new Error('В коде есть несовместимые выборы.');
  return matches;
}

function outcome(a, b) {
  if (a.winner === null || b.winner === null) return ['pending', 'Ждём выбор'];
  if (a.winner === b.winner) return ['same', 'Одинаковый победитель'];
  if (a.pair.every(track => b.pair.includes(track))) return ['different', 'Разный выбор в одной паре'];
  return ['split', 'Разные пары и победители'];
}

if (typeof module !== 'undefined') module.exports = {tracks, seeds, build, choose, encode, decode, outcome};

if (typeof document !== 'undefined') start();

function start() {
  const $ = id => document.getElementById(id);
  const saved = {round: 0, matches: build(), rival: null};
  const modal = $('modal');
  const body = $('modal-body');
  const knownCount = matches => matches.filter(match => match.winner !== null).length;
  const label = track => track === null ? '—' : tracks[track][1] + ' · ' + tracks[track][0];

  function notice(message) {
    $('notice').textContent = message;
    $('notice').hidden = !message;
  }

  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (stored) {
      saved.matches = decode(stored.picks);
      saved.round = roundNames[stored.round] ? stored.round : 0;
      if (stored.rival) saved.rival = decode(stored.rival);
    }
  } catch {
    notice('Сохранение не удалось прочитать. Можно выбрать треки заново.');
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        picks: encode(saved.matches), round: saved.round, rival: saved.rival && encode(saved.rival)
      }));
    } catch {
      notice('Хранилище браузера недоступно. Сохрани код результата перед закрытием.');
    }
  }

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function button(content, action, className) {
    const node = element('button', className, content);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function open(title, ...nodes) {
    $('modal-title').textContent = title;
    body.replaceChildren(...nodes);
    if (!modal.open) modal.showModal();
  }

  function link(text, href) {
    const node = element('a', 'link-button', text);
    node.href = href;
    node.target = '_blank';
    node.rel = 'noopener noreferrer';
    return node;
  }

  function listen(track) {
    const [artist, title, video, stream] = tracks[track];
    const query = encodeURIComponent(artist + ' ' + title);
    const apple = stream?.startsWith('https://music.apple.com/');
    if (!video && !apple) {
      open(title, element('p', 'muted', stream ? 'Встроенный плеер недоступен. Слушай релиз в Яндекс Музыке.' :
        'Подтверждённый источник для этого трека недоступен. Можно поискать релиз на музыкальной площадке.'),
        link(stream ? 'Открыть в Яндекс Музыке' : 'Поиск в Яндекс Музыке',
          stream ?? ('https://music.yandex.ru/search?text=' + query)));
      return;
    }
    const player = element('iframe');
    player.src = video ? 'https://www.youtube-nocookie.com/embed/' + video : stream.replace('music.apple.com', 'embed.music.apple.com');
    if (!video) player.className = 'apple-player';
    player.title = title + ' · ' + artist;
    player.allow = 'encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    const links = element('div', 'listen-links');
    if (video) links.append(link('Открыть на YouTube', 'https://www.youtube.com/watch?v=' + video));
    if (stream) {
      const service = apple ? 'Apple Music' : new URL(stream).hostname === 'zvuk.com' ? 'Звук' : 'Qobuz';
      links.append(link(service === 'Qobuz' ? 'Альбом на Qobuz' : 'Открыть в ' + service, stream));
    }
    open(title, element('p', 'muted', tracks[track][4] ?? artist), player, links);
  }

  function render() {
    const count = knownCount(saved.matches);
    $('progress').value = count;
    $('progress-text').textContent = count + ' / 31';
    $('resume').textContent = count === 31 ? 'К финалу' : 'Продолжить';
    $('reset').disabled = count === 0;
    $('share').disabled = count === 0;
    $('rounds').replaceChildren(...roundNames.map((name, round) => {
      const tab = button(name, () => setRound(round));
      tab.setAttribute('aria-pressed', round === saved.round);
      const selected = saved.matches.filter(match => match.round === round && match.winner !== null).length;
      tab.append(element('span', '', selected + ' / ' + sizes[round]));
      return tab;
    }));
    const current = saved.matches.filter(match => match.round === saved.round);
    $('matches').replaceChildren(...current.map(renderMatch));
    const next = $('next');
    next.hidden = !current.every(match => match.winner !== null);
    next.textContent = saved.round === 4 ? 'Поделиться результатом' : 'Следующий раунд';
    renderComparison();
  }

  function renderMatch(match) {
    const card = element('article', 'match');
    card.id = 'match-' + match.id;
    const header = element('div', 'match-head');
    header.append(element('span', '', match.round === 4 ? 'ФИНАЛ' : 'ПАРА ' + (match.index + 1)),
      element('span', '', match.winner !== null ? (match.round === 4 ? 'ЧЕМПИОН ВЫБРАН' : 'РЕШЕНО') : match.ready ? '' : 'ОЖИДАНИЕ'));
    card.append(header);
    for (const [index, track] of match.pair.entries()) {
      const row = element('div', 'track');
      if (track === null) {
        row.append(element('span', 'placeholder', 'Победитель пары ' + (match.index * 2 + index + 1)));
      } else {
        const pick = button(tracks[track][1], () => {
          saved.matches = choose(saved.matches, match.id, track);
          save();
          render();
          $(card.id).querySelectorAll('.pick')[index].focus({preventScroll: true});
        }, 'pick');
        pick.disabled = !match.ready;
        pick.setAttribute('aria-pressed', track === match.winner);
        pick.append(element('span', '', tracks[track][0]));
        const audio = button(tracks[track][2] || tracks[track][3] ? '▶' : '♪', () => listen(track), 'listen');
        audio.setAttribute('aria-label', 'Прослушать ' + label(track));
        audio.title = tracks[track][2] || tracks[track][3] ? 'Слушать' : 'Источник не подтверждён';
        row.append(pick, audio);
      }
      card.append(row);
    }
    return card;
  }

  function setRound(round) {
    saved.round = round;
    save();
    render();
    $('rounds').children[round].focus({preventScroll: true});
  }

  function renderComparison() {
    const section = $('comparison');
    section.hidden = !saved.rival;
    if (!saved.rival) return;
    const opened = [...section.querySelectorAll('details')].map(item => item.open);
    const heading = element('div', 'section-head');
    const hide = button('Убрать сравнение', () => {
      saved.rival = null;
      clearFragment();
      save();
      render();
      $('compare').focus();
    });
    heading.append(element('h2', '', 'Сравнение сеток'), hide);
    const stats = {same: 0, different: 0, split: 0, pending: 0};
    for (const match of saved.matches) stats[outcome(match, saved.rival[match.id])[0]]++;
    const summary = element('p', 'muted',
      'Совпали победители: ' + stats.same + ' · Разошлись: ' + (stats.different + stats.split) +
      ' · Ждём выбор: ' + stats.pending);
    const finals = comparisonCard('Финалисты и чемпионы', saved.matches[30], saved.rival[30], 'finalists');
    const rounds = roundNames.map((name, round) => {
      const details = element('details');
      const group = saved.matches.filter(match => match.round === round);
      const same = group.filter(match => outcome(match, saved.rival[match.id])[0] === 'same').length;
      details.open = opened[round] ?? round === 0;
      details.append(element('summary', '', name + ' · Совпали ' + same + ' из ' + group.length));
      for (const match of group) {
        const other = saved.rival[match.id];
        const [className, verdict] = outcome(match, other);
        const card = comparisonCard('Пара ' + (match.index + 1), match, other, 'compare-card');
        card.querySelector('h3').append(element('span', ' ' + className, ' · ' + verdict));
        details.append(card);
      }
      return details;
    });
    section.replaceChildren(heading, summary, finals, ...rounds);
  }

  function comparisonCard(title, a, b, className) {
    const card = element('article', className);
    const columns = element('div', 'comparison-pair');
    for (const [index, match] of [a,b].entries()) {
      const column = element('div');
      column.append(element('strong', '', index === 0 ? 'Ты' : 'Друг'),
        ...match.pair.map(track => element('p', 'muted', label(track))),
        element('p', '', (match.round === 4 ? 'Чемпион · ' : 'Проходит · ') +
          (match.winner === null ? 'выбор впереди' : label(match.winner))));
      columns.append(column);
    }
    card.append(element('h3', '', title), columns);
    return card;
  }

  function field(name, value = '', readOnly = false) {
    const wrapper = element('label', '', name);
    const input = element('input');
    input.value = value;
    input.readOnly = readOnly;
    input.spellcheck = false;
    wrapper.append(input);
    return [wrapper, input];
  }

  function showShare() {
    const code = encode(saved.matches);
    const url = new URL(location.href);
    url.hash = 'result=' + code;
    const transferable = /^https?:$/.test(url.protocol) && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    const [codeLabel, codeInput] = field('Код результата', code, true);
    const [urlLabel, urlInput] = field('Ссылка на результат', url.href, true);
    function copy(input, text) {
      const control = button(text, async () => {
        input.select();
        try {
          await navigator.clipboard.writeText(input.value);
          control.textContent = 'Скопировано';
        } catch {
          control.textContent = 'Поле выделено для копирования';
        }
      });
      return control;
    }
    open('Поделиться результатом',
      element('p', 'muted', transferable ? 'Друг сможет открыть твои выборы и сравнить их со своей сеткой.' :
        'Передай код другу. Он сможет вставить его через кнопку «Сравнить» в своей копии сайта.'),
      ...(transferable ? [urlLabel, copy(urlInput, 'Копировать ссылку')] : []),
      codeLabel, copy(codeInput, 'Копировать код'));
  }

  function showCompare() {
    const [wrapper, input] = field('Ссылка или код друга');
    const form = element('form');
    const submit = element('button', 'accent', 'Открыть результат');
    const error = element('p', 'different');
    error.setAttribute('role', 'alert');
    form.append(wrapper, submit, error);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const value = input.value.trim();
      try {
        const fragment = /^MB\d+-/.test(value) ? '#result=' + value : new URL(value).hash;
        if (!fragment.startsWith('#result=')) throw new Error('Неверная ссылка.');
        if (fragment.startsWith('#result=MB1-')) {
          error.textContent = 'Этот результат относится к предыдущей жеребьёвке. Для сравнения нужен результат новой сетки.';
          return;
        }
        const rival = decode(fragment.slice('#result='.length));
        clearFragment();
        saved.rival = rival;
        save();
        modal.close();
        render();
        $('comparison').scrollIntoView();
      } catch {
        error.textContent = 'Вставь действительную ссылку или код из «Поделиться».';
      }
    });
    open('Сравнить с другом', form);
    input.focus();
  }

  function clearFragment() {
    if (!location.hash.startsWith('#result=')) return;
    try { history.replaceState(null, '', location.pathname + location.search); }
    catch { location.hash = ''; }
  }

  function importFragment() {
    if (!location.hash.startsWith('#result=')) return;
    try {
      saved.rival = decode(location.hash.slice('#result='.length));
      save();
      render();
      $('comparison').scrollIntoView();
    } catch {
      notice('Результат по ссылке повреждён или относится к другой версии сетки.');
    }
  }

  $('close').onclick = () => modal.close();
  modal.addEventListener('close', () => { if (!modal.open) body.replaceChildren(); });
  $('compare').onclick = showCompare;
  $('share').onclick = showShare;
  $('next').onclick = () => {
    if (saved.round === 4) showShare();
    else {
      setRound(saved.round + 1);
      $('tournament').scrollIntoView();
    }
  };
  $('resume').onclick = () => {
    const match = saved.matches.find(item => item.winner === null) ?? saved.matches[30];
    setRound(match.round);
    const card = $('match-' + match.id);
    card.classList.add('highlight');
    card.querySelector('.pick')?.focus({preventScroll: true});
    card.scrollIntoView({block: 'center'});
  };
  $('reset').onclick = () => open('Начать заново?',
    element('p', 'muted', 'Твои выборы в этом браузере будут удалены.'),
    button('Сбросить мою сетку', () => {
      saved.matches = build();
      saved.round = 0;
      save();
      modal.close();
      render();
      $('resume').focus();
    }, 'accent'));

  render();
  importFragment();
  window.addEventListener('hashchange', importFragment);
  window.addEventListener('storage', event => {
    if (event.key !== storageKey || !event.newValue) return;
    try {
      const stored = JSON.parse(event.newValue);
      saved.matches = decode(stored.picks);
      render();
    } catch {
      notice('Не удалось прочитать изменения из другой вкладки.');
    }
  });
}
