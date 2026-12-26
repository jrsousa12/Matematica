// Os 7 símbolos centrais do brasão V3, em camadas.

import { AM, K } from './brasao-pecas.js';

// Símbolos centrais V3: múltiplas camadas, contorno escuro, bisel e detalhes gravados.
export function simbolo(id, metalId, i) {
  const m = `url(#${metalId}${i})`;
  const mLt = metalId === 'o' ? '#fff7be' : metalId === 'p' ? '#ffffff' : '#f7cfa5';
  const mDk = metalId === 'o' ? '#8c5300' : metalId === 'p' ? '#495476' : '#5e2e10';
  const ink = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  if (id === 'pi') {
    const p = 'M76 92Q84 82 95 83H125M93 85Q93 108 81 124M112 85V113Q112 124 124 118';
    return `<g transform="translate(0 3)" opacity=".45">${ink(p, 11.5)}</g>
      <path d="${p}" fill="none" stroke="${K}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${p}" fill="none" stroke="${m}" stroke-width="6.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M78 90Q85 83 94 84H123M93 87Q92 106 83 121M112 88V111" fill="none" stroke="${mLt}" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M74 124H87M106 123H119" stroke="${m}" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="124" cy="83" r="2.6" fill="${AM}" stroke="${K}" stroke-width="1.3"/>
      <circle cx="76" cy="92" r="2.2" fill="${AM}" stroke="${K}" stroke-width="1.2"/>`;
  }
  if (id === 'raiz') {
    const p = 'M72 106L81 101L93 126L108 80H129';
    return `<g transform="translate(0 3)" opacity=".45">${ink(p, 11)}</g>
      <line x1="108" y1="88" x2="128" y2="88" stroke="${mLt}" stroke-width="1.4" stroke-dasharray="3 3" opacity=".55"/>
      <path d="${p}" fill="none" stroke="${K}" stroke-width="10.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${p}" fill="none" stroke="${m}" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M73 105L81 101L93 124L108 81H128" fill="none" stroke="${mLt}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="129" cy="80" r="3" fill="${AM}" stroke="${K}" stroke-width="1.4"/>
      <path d="M111 112Q118 100 125 112M114 106H122" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>`;
  }
  if (id === 'triangulo') {
    return `<g transform="translate(0 3)" opacity=".45"><path d="M76 123V81L127 123Z" fill="${K}"/></g>
      <path d="M76 123V81L127 123Z" fill="${mDk}" fill-opacity=".55" stroke="${K}" stroke-width="8.5" stroke-linejoin="round"/>
      <path d="M76 123V81L127 123Z" fill="none" stroke="${m}" stroke-width="4.8" stroke-linejoin="round"/>
      <path d="M76 123V81L127 123Z" fill="none" stroke="${mLt}" stroke-width="1.4" stroke-linejoin="round"/>
      <rect x="76" y="109" width="14" height="14" fill="${AM}" fill-opacity=".3" stroke="${AM}" stroke-width="2.2"/>
      <circle cx="83" cy="116" r="1.8" fill="${AM}"/>
      <path d="M76 123L98 99" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3" opacity=".8"/>
      <path d="M115 113A15 15 0 0 0 112 123" fill="none" stroke="${AM}" stroke-width="1.8"/>
      <path d="M84 95A13 13 0 0 0 76 96" fill="none" stroke="#fff" stroke-width="1.5" opacity=".75"/>
      <circle cx="76" cy="81" r="2.8" fill="${mLt}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="127" cy="123" r="2.8" fill="${mLt}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="76" cy="123" r="2.8" fill="${mLt}" stroke="${K}" stroke-width="1.2"/>`;
  }
  if (id === 'infinito') {
    const p = 'M100 103C92 91 84 87 77 87A15 15 0 0 0 77 119C84 119 92 115 100 103C108 91 116 87 123 87A15 15 0 0 1 123 119C116 119 108 115 100 103Z';
    return `<g transform="translate(0 3)" opacity=".45">${ink(p, 12.5)}</g>
      <path d="${p}" fill="none" stroke="${K}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${p}" fill="none" stroke="${m}" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M93 111C88 116 83 119 77 119A15 15 0 0 1 77 87C83 87 89 90 95 97" fill="none" stroke="${mLt}" stroke-width="2" stroke-linecap="round"/>
      <path d="M107 95C112 90 117 87 123 87A15 15 0 0 1 123 119C117 119 111 116 105 109" fill="none" stroke="${mLt}" stroke-width="2" stroke-linecap="round"/>
      <path d="M94 96L106 110" stroke="${K}" stroke-width="11" stroke-linecap="round"/>
      <path d="M94 96L106 110" stroke="${AM}" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M94 96L106 110" stroke="#fff9d6" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="77" cy="103" r="3" fill="${AM}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="123" cy="103" r="3" fill="${AM}" stroke="${K}" stroke-width="1.2"/>`;
  }
  if (id === 'xis') {
    const a = 'M80 84C89 82 95 93 100 103C105 113 111 124 120 122';
    const b = 'M120 84C111 82 105 93 100 103C95 113 89 124 80 122';
    return `<g transform="translate(0 3)" opacity=".45">${ink(a, 11.5)}${ink(b, 11.5)}</g>
      <path d="${a}" fill="none" stroke="${K}" stroke-width="11" stroke-linecap="round"/>
      <path d="${a}" fill="none" stroke="${mDk}" stroke-width="6.8" stroke-linecap="round"/>
      <path d="${a}" fill="none" stroke="${m}" stroke-width="4.4" stroke-linecap="round"/>
      <path d="${b}" fill="none" stroke="${K}" stroke-width="11.5" stroke-linecap="round"/>
      <path d="${b}" fill="none" stroke="${m}" stroke-width="7" stroke-linecap="round"/>
      <path d="${b}" fill="none" stroke="${mLt}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="80" cy="84" r="2.6" fill="${AM}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="120" cy="122" r="2.6" fill="${AM}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="120" cy="84" r="2.6" fill="${AM}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="80" cy="122" r="2.6" fill="${AM}" stroke="${K}" stroke-width="1.2"/>
      <circle cx="100" cy="103" r="3.2" fill="${AM}" stroke="${K}" stroke-width="1.3"/>`;
  }
  if (id === 'foguete') {
    return `<g transform="translate(0 2.5)" opacity=".4">
        <path d="M100 68C115 80 118 100 112 117H88C82 100 85 80 100 68Z" fill="${K}"/>
      </g>
      <path d="M92 117L100 140L108 117Z" fill="#f97316" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M95 117L100 132L105 117Z" fill="${AM}"/>
      <path d="M98 117L100 125L102 117Z" fill="#fff9d6"/>
      <path d="M88 102L74 123L89 116Z" fill="${mDk}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M112 102L126 123L111 116Z" fill="${mDk}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M87 106L78 119L87 114Z" fill="${m}" opacity=".75"/>
      <path d="M113 106L122 119L113 114Z" fill="${m}" opacity=".75"/>
      <path d="M100 68C115 80 118 100 112 117H88C82 100 85 80 100 68Z" fill="${m}" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M100 68C91 79 88 98 92 116H88C82 100 85 80 100 68Z" fill="${mLt}" opacity=".45"/>
      <path d="M100 68C109 79 112 98 108 116H112C118 100 115 80 100 68Z" fill="${mDk}" opacity=".35"/>
      <path d="M90 84Q100 88 110 84" fill="none" stroke="${K}" stroke-width="1.8"/>
      <path d="M87 109Q100 112 113 109" fill="none" stroke="${K}" stroke-width="1.6"/>
      <path d="M100 105V117" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="100" cy="95" r="7.5" fill="${mDk}" stroke="${K}" stroke-width="2.2"/>
      <circle cx="100" cy="95" r="5" fill="#5ef0ff" stroke="${K}" stroke-width="1.4"/>
      <circle cx="98.2" cy="93.2" r="1.8" fill="#ffffff" opacity=".85"/>
      <circle cx="93" cy="112" r="1.1" fill="${K}"/>
      <circle cx="107" cy="112" r="1.1" fill="${K}"/>`;
  }
  return `<g transform="translate(0 2.5)" opacity=".4"><circle cx="100" cy="103" r="20" fill="${K}"/></g>
    <path d="M68 113A34 10 -18 0 1 132 93" fill="none" stroke="${mDk}" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M68 113A34 10 -18 0 1 132 93" fill="none" stroke="${AM}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="100" cy="103" r="19.5" fill="url(#pl${i})" stroke="${K}" stroke-width="2.8"/>
    <path d="M82 96Q100 101 118 93M81 105Q100 111 119 102M85 114Q100 118 115 112" fill="none" stroke="${K}" stroke-width="1.4" opacity=".28"/>
    <circle cx="92" cy="95" r="3.4" fill="${mDk}" opacity=".35"/>
    <circle cx="108" cy="111" r="2.6" fill="${mDk}" opacity=".35"/>
    <circle cx="93" cy="94" r="7" fill="#fff" opacity=".18"/>
    <path d="M132 93A34 10 -18 0 1 68 113" fill="none" stroke="${K}" stroke-width="8.5" stroke-linecap="round"/>
    <path d="M132 93A34 10 -18 0 1 68 113" fill="none" stroke="${AM}" stroke-width="4.8" stroke-linecap="round"/>
    <path d="M131 94A33 9 -18 0 1 69 112" fill="none" stroke="#fff7c2" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="128" cy="83" r="3.6" fill="#e6eeff" stroke="${K}" stroke-width="1.4"/>
    <circle cx="127" cy="82" r="1.2" fill="#fff"/>`;
}
